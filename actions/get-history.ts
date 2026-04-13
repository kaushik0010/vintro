"use server";

import { connectToDatabase } from "@/lib/db";
import Briefing from "@/models/Briefing";
import { getServerSession } from "@/lib/auth-server";

export async function getRecentBriefings() {
  try {
    // 1. Authenticate the user securely on the server
    const session = await getServerSession();
    if (!session?.user) {
      throw new Error("Unauthorized");
    }

    const userId = session.user.id;
    await connectToDatabase();

    // 2. Fetch the 10 most recent briefings for this user
    const briefings = await Briefing.find({ userId })
      .sort({ createdAt: -1 }) // Newest first
      .limit(10)
      .lean(); // .lean() strips heavy Mongoose methods, returning plain JSON

    // 3. Serialize the data for the Next.js Client Component
    // (Mongoose ObjectIds and Dates must be converted to strings)
    const serializedBriefings = briefings.map((briefing) => ({
      id: briefing._id.toString(),
      targetDomain: briefing.targetDomain,
      generatedContent: briefing.generatedContent,
      pdfUrl: briefing.pdfUrl || null,
      status: briefing.status,
      createdAt: briefing.createdAt.toISOString(),
    }));

    return { success: true, data: serializedBriefings };

  } catch (error) {
    console.error("Failed to fetch history:", error);
    return { success: false, error: "Could not load briefing history." };
  }
}