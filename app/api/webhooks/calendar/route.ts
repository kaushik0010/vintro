import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import mongoose from "mongoose";
import { GoogleGenAI } from "@google/genai";
import { getCompanyInsights } from "@/lib/services/tinyfish";
import { generateSalesInsights } from "@/lib/services/gemini";
import { generateBriefingPdf } from "@/lib/services/pdf";
import { uploadPdfToCloudinary } from "@/lib/services/cloudinary";
import User from "@/models/User";
import Briefing from "@/models/Briefing";
import CompanyCache from "@/models/CompanyCache";

import webpush from "web-push";

// Configure Web Push with your VAPID keys
webpush.setVapidDetails(
  process.env.VAPID_SUBJECT || "mailto:admin@vintro.com",
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "",
  process.env.VAPID_PRIVATE_KEY || ""
);


// Helper function to silently get a fresh Access Token from Google
async function refreshGoogleToken(accountId: any, refreshToken: string, db: any) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) throw new Error("Missing Google OAuth credentials in .env");

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error_description || "Failed to refresh token");

  // Save the shiny new access token to MongoDB so we don't have to refresh again for another hour!
  await db.collection("account").updateOne(
    { _id: accountId },
    { $set: { accessToken: data.access_token } }
  );

  return data.access_token;
}


export async function POST(req: Request) {
  try {
    // 1. IMMEDIATE TERMINAL FEEDBACK
    console.log("\n🚨 ====================================");
    console.log("🔔 [WEBHOOK] Google Calendar Ping Received!");
    console.log("🚨 ====================================");

    const channelId = req.headers.get("x-goog-channel-id");
    const resourceState = req.headers.get("x-goog-resource-state");

    if (resourceState === "sync") {
      return new NextResponse("Sync acknowledged", { status: 200 });
    }

    if (!channelId) {
      return new NextResponse("Missing Channel ID", { status: 400 });
    }

    // 1. Connect to DB and find the user who owns this Channel ID
    await connectToDatabase();
    const db = mongoose.connection.db;
    if (!db) throw new Error("Database connection not established.");

    const account = await db.collection("account").findOne({ calendarWebhookChannelId: channelId });

    if (!account || !account.accessToken) {
      console.error(`No account found for Channel ID: ${channelId}`);
      return new NextResponse("Account not found", { status: 404 });
    }

    // 2. Construct the Sync URL
    // If we have a syncToken saved, we use it to get ONLY the changes.
    // If not, we just ask for everything from today onward so Google will give us our very first syncToken.
    let googleApiUrl = "https://www.googleapis.com/calendar/v3/calendars/primary/events";
    
    if (account.calendarSyncToken) {
      googleApiUrl += `?syncToken=${account.calendarSyncToken}`;
    } else {
      const now = new Date().toISOString();
      googleApiUrl += `?timeMin=${now}`;
    }

    // 3. Fetch the actual event data from Google
    let accessToken = account.accessToken;
    let googleRes = await fetch(googleApiUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    // --- THE AUTO-REFRESH INTERCEPTOR ---
    // If Google says our token is dead (401), we use the Refresh Token to get a new one!
    if (googleRes.status === 401) {
      const refreshToken = account.refreshToken || account.refresh_token; // Checking both naming conventions just in case
      
      if (refreshToken) {
        console.log("   🔄 Access token expired. Silently refreshing behind the scenes...");
        try {
          accessToken = await refreshGoogleToken(account._id, refreshToken, db);
          
          // Retry the exact same request with the new token
          googleRes = await fetch(googleApiUrl, {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
        } catch (refreshErr) {
          console.error("   ❌ Failed to refresh token:", refreshErr);
          return new NextResponse("Unauthorized", { status: 401 });
        }
      } else {
        console.error("   ❌ Token expired and no Refresh Token found in database.");
        return new NextResponse("Unauthorized", { status: 401 });
      }
    }

    // If it STILL fails after the retry, throw the error
    if (!googleRes.ok) {
      const errorText = await googleRes.text();
      console.error("Failed to fetch changed events from Google:", errorText);
      return new NextResponse("Failed to fetch events", { status: 500 });
    }

    const data = await googleRes.json();

    // 4. Save the NEW syncToken for the next time the webhook fires
    if (data.nextSyncToken) {
      await db.collection("account").updateOne(
        { _id: account._id },
        { $set: { calendarSyncToken: data.nextSyncToken } }
      );
    }

    // 5. Look at what actually changed!
    const changedEvents = data.items || [];
    console.log("====================================");
    console.log(`🔍 Found ${changedEvents.length} changed events!`);
    
    // We use a standard for...of loop so we can use 'await' inside it
    for (const event of changedEvents) {
      if (event.status === "cancelled") {
        console.log(`❌ Event Deleted: ${event.id}`);
        continue; // Skip cancelled events
      }

      console.log(`✅ Event Added/Updated: ${event.summary}`);
      
      let targetDomain = null;
      const ignoredDomains = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com"];

      // STEP 1: The "Surefire" Check (Attendees)
      if (event.attendees) {
        for (const attendee of event.attendees) {
          if (attendee.email && !attendee.self) {
            const domain = attendee.email.split("@")[1];
            if (domain && !ignoredDomains.includes(domain)) {
              targetDomain = domain;
              console.log(`   🎯 Domain extracted from email: ${targetDomain}`);
              break; // Stop looking once we find a valid corporate domain
            }
          }
        }
      }

      // STEP 2: The "Lazy Sales Rep" AI Fallback (Gemini 2.5 Flash)
      if (!targetDomain && event.summary) {
        console.log("   🤖 No emails found. Asking Gemini 2.5 Flash to extract company name...");
        try {
          // Initialize Gemini (ensure GEMINI_API_KEY is in your .env)
          const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
          const prompt = `You are a data extraction bot. Look at this calendar event title and description. Identify the target company the user is meeting with. Return ONLY their primary website domain (e.g., if the title says 'Meeting with Vercel', you return 'vercel.com'). If there is no clear company mentioned (e.g., 'Dentist Appointment' or 'Lunch with Mom'), return 'NONE'.\n\nTitle: ${event.summary}\nDescription: ${event.description || "None"}`;
          
          const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
          });
          
          const aiGuess = response.text?.trim().toLowerCase();
          
          if (aiGuess && aiGuess !== "none" && aiGuess.includes(".")) {
            targetDomain = aiGuess;
            console.log(`   🎯 AI extracted domain: ${targetDomain}`);
          } else {
            console.log(`   ⏭️ AI determined this is a personal/internal event. Skipping.`);
          }
        } catch (aiError) {
          console.error("   ⚠️ Gemini extraction failed:", aiError);
        }
      }

      // STEP 3: The 10-Day Cache Check
      if (targetDomain) {
        const tenDaysAgo = new Date();
        tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);

        // Check the 'briefings' collection to see if we recently researched them
        const existingBriefing = await db.collection("briefings").findOne(
          {
            userId: account.userId,
            targetDomain: targetDomain,
            createdAt: { $gte: tenDaysAgo } // Must be newer than 10 days ago
          },
          { sort: { createdAt: -1 } }
        );

        if (existingBriefing) {
          console.log(`   🛑 Cache Hit: We already generated a brief for ${targetDomain} within the last 10 days. Skipping.`);
        } else {
          console.log(`   🚀 SUCCESS: Triggering background PDF generation for ${targetDomain}!`);
          // TODO: Call the TinyFish background job here!
          
          console.log(`   ⏳ Starting generation pipeline (Scraping -> AI -> PDF)... Please wait.`);
          // --- THE AUTONOMOUS GENERATION PIPELINE ---

          try {
            // 1. Credit Check (Using the userId we got from the webhook channel!)
            const user = await User.findById(account.userId);
            if (!user || user.credits < 1) {
              console.log(`   ❌ User ${account.userId} has insufficient credits. Aborting.`);
              continue; // Skip this generation, they are out of money!
            }

            // 2. Global Scrape Cache Check
            let companyDataText = "";
            const cachedScrape = await CompanyCache.findOne({
              domain: targetDomain,
              lastScraped: { $gte: tenDaysAgo }, // We use your 10-day variable from above
            });

            if (cachedScrape) {
              console.log(`   ♻️ Using cached scrape data for ${targetDomain}`);
              companyDataText = cachedScrape.rawScrapedText;
            } else {
              console.log(`   🕷️ Scraping fresh data for ${targetDomain}...`);
              const { content, success } = await getCompanyInsights(`https://${targetDomain}`);
              if (!success) throw new Error("Scraping failed");
              
              companyDataText = content;
              
              await CompanyCache.findOneAndUpdate(
                { domain: targetDomain },
                { rawScrapedText: content, lastScraped: new Date() },
                { upsert: true }
              );
            }

            // 3. Generate AI Insights
            console.log(`   🧠 Generating Gemini Sales Insights...`);
            const insights = await generateSalesInsights(companyDataText);

            // 4. Generate & Upload PDF (Defaulting to true for calendar events as requested)
            console.log(`   📄 Generating PDF...`);
            const pdfBuffer = await generateBriefingPdf(insights, targetDomain);
            const pdfUrl = await uploadPdfToCloudinary(pdfBuffer, `${targetDomain}-${Date.now()}`);

            // 5. Save to Database & Deduct Credit
            const newBriefing = await Briefing.create({
              userId: account.userId,
              targetDomain: targetDomain,
              generatedContent: insights,
              pdfUrl,
              status: "completed",
            });

            await User.findByIdAndUpdate(account.userId, { $inc: { credits: -1 } });
            console.log(`   🎉 FULLY AUTOMATED BRIEFING CREATED FOR ${targetDomain}!`);

            // TODO: Here is where we will trigger the PWA Push Notification!
            // --- FIRE THE PUSH NOTIFICATIONS (MULTI-DEVICE) ---
            if (user.pushSubscription && user.pushSubscription.length > 0) {
              console.log(`   📱 Dispatching push notifications to ${user.pushSubscription.length} connected device(s)...`);
              
              const pushPayload = JSON.stringify({
                title: "Vintro Briefing Ready 📄",
                body: `Your AI sales brief for ${targetDomain} has been generated and is ready to read.`,
                url: `/chat?id=${newBriefing._id.toString()}` 
              });

              // Fire notifications to all devices concurrently
              const sendPromises = user.pushSubscription.map(async (sub) => {
                try {
                  await webpush.sendNotification(sub as any, pushPayload);
                } catch (pushErr: any) {
                  // 410 or 404 means the user revoked permission or the device is completely dead
                  if (pushErr.statusCode === 410 || pushErr.statusCode === 404) {
                    console.log(`   🧹 Device unsubscribed. Removing dead token: ${sub.endpoint.substring(0, 30)}...`);
                    await User.findByIdAndUpdate(user._id, {
                      $pull: { pushSubscription: { endpoint: sub.endpoint } }
                    });
                  } else {
                    console.error(`   ⚠️ Failed to send to a device:`, pushErr.message);
                  }
                }
              });

              await Promise.all(sendPromises);
              console.log(`   ✅ Multi-device push delivery complete!`);
            } else {
              console.log(`   🔕 User has no registered devices for push notifications. Skipping.`);
            }

          } catch (genError) {
            console.error(`   🛑 Background generation failed for ${targetDomain}:`, genError);
          }
        }
      }
    }
    console.log("====================================");

    // ALWAYS return 200 OK so Google knows we processed it successfully
    return new NextResponse("Webhook processed", { status: 200 });

  } catch (error) {
    console.error("Webhook processing error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}