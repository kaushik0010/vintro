import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth-server";
import { getCompanyInsights } from "@/lib/services/tinyfish";
import { generateSalesInsights } from "@/lib/services/gemini";
import { generateBriefingPdf } from "@/lib/services/pdf";
import { uploadPdfToCloudinary } from "@/lib/services/cloudinary";
import { connectToDatabase } from "@/lib/db";
import Briefing from "@/models/Briefing";
import User from "@/models/User";
import CompanyCache from "@/models/CompanyCache";

// 1. Initialize the In-Memory Store outside the handler
const rateLimitMap = new Map<string, number>();
const RATE_LIMIT_WINDOW_MS = 15000; // 15 seconds cooldown

const GenerateSchema = z.object({
  domain: z.string()
    .url()
    .refine((val) => val.startsWith("http://") || val.startsWith("https://"), {
      message: "Only http and https protocols are allowed",
    }),
  generatePdf: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  console.log(`\n🚀 [API] /api/generate triggered at ${new Date().toLocaleTimeString()}`);

  try {
    const session = await getServerSession();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userId = session.user.id;

    // --- 2. RATE LIMIT CHECK ---
    const now = Date.now();
    const lastRequestTime = rateLimitMap.get(userId);
    if (lastRequestTime && now - lastRequestTime < RATE_LIMIT_WINDOW_MS) {
      return NextResponse.json(
        { error: "Please wait 15 seconds before generating another briefing." }, 
        { status: 429 }
      );
    }
    // Update their last request time
    rateLimitMap.set(userId, now);

    const body = await req.json();
    const { domain, generatePdf } = GenerateSchema.parse(body);

    const cleanDomain = new URL(domain).hostname.replace("www.", "").toLowerCase();

    console.log(`🎯 [API] Starting research pipeline for: ${cleanDomain}`);

    await connectToDatabase();

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // --- TIER 1: PERSONAL HISTORY CHECK ---
    const existingBriefing = await Briefing.findOne({
      userId,
      targetDomain: cleanDomain,
      createdAt: { $gte: sevenDaysAgo },
    }).sort({ createdAt: -1 });

    if (existingBriefing && (!generatePdf || existingBriefing.pdfUrl)) {
      return NextResponse.json(existingBriefing);
    }

    // --- CREDIT CHECK ---
    const user = await User.findById(userId);
    if (!user || user.credits < 1) {
      // Optional: Clear their rate limit map entry if they failed the credit check so they aren't unfairly penalized
      rateLimitMap.delete(userId); 
      return NextResponse.json({ error: "Insufficient credits" }, { status: 402 });
    }

    // --- TIER 2: GLOBAL SCRAPE CACHE CHECK ---
    let companyDataText = "";
    const cachedScrape = await CompanyCache.findOne({
      domain: cleanDomain,
      lastScraped: { $gte: sevenDaysAgo },
    });

    if (cachedScrape) {
      companyDataText = cachedScrape.rawScrapedText;
    } else {
      // --- TIER 3: FRESH SCRAPE ---
      const { content, success } = await getCompanyInsights(cleanDomain);
      
      if (!success || !content) {
        rateLimitMap.delete(userId); // Free them up to try again immediately
        throw new Error("Scraping failed");
      }
      
      // THE FIX: Safely convert the Tinyfish payload to a string if it is an object
      companyDataText = typeof content === "string" ? content : JSON.stringify(content);

      // Guardrail: Ensure it didn't just return an empty object like "{}" or a tiny error string
      if (companyDataText.trim().length < 50) {
        rateLimitMap.delete(userId);
        throw new Error(`Scraper returned insufficient data for ${cleanDomain}.`);
      }
      
      await CompanyCache.findOneAndUpdate(
        { domain: cleanDomain },
        { rawScrapedText: companyDataText, lastScraped: new Date() },
        { upsert: true }
      );
    }

    // --- GENERATION PIPELINE ---
    const insights = await generateSalesInsights(companyDataText);

    let pdfUrl = "";
    if (generatePdf) {
      const pdfBuffer = await generateBriefingPdf(insights, cleanDomain);
      pdfUrl = await uploadPdfToCloudinary(pdfBuffer, `${cleanDomain}-${Date.now()}`);
    }

    // --- SAVE & DEDUCT ---
    const newBriefing = await Briefing.create({
      userId,
      targetDomain: cleanDomain,
      generatedContent: insights,
      pdfUrl,
      status: "completed",
    });

    await User.findByIdAndUpdate(userId, { $inc: { credits: -1 } });

    return NextResponse.json(newBriefing);

  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}