import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth-server";
import { connectToDatabase } from "@/lib/db";
import mongoose from "mongoose";
import crypto from "crypto"; // Native Node.js library for generating UUIDs

export async function POST() {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const db = mongoose.connection.db;
    if (!db) throw new Error("Database connection not established.");

    const userObjectId = new mongoose.Types.ObjectId(session.user.id);
    const account = await db.collection("account").findOne({ userId: userObjectId });

    if (!account || !account.accessToken || !account.scope?.includes("calendar.readonly")) {
      return NextResponse.json({ error: "Calendar not connected" }, { status: 403 });
    }

    // This will pull your ngrok URL from your environment variables
    // Pull the dedicated ngrok webhook URL
    const WEBHOOK_URL = process.env.NGROK_WEBHOOK_URL; 
    if (!WEBHOOK_URL) {
      throw new Error("NGROK_WEBHOOK_URL is not defined in .env");
    }

    // 1. Generate a unique Channel ID for Google
    const channelId = crypto.randomUUID();

    // 2. Tell Google to start watching this user's calendar
    const watchRes = await fetch(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events/watch",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${account.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: channelId,
          type: "web_hook",
          address: `${WEBHOOK_URL}/api/webhooks/calendar`, // Where Google will send the ping
        }),
      }
    );

    if (!watchRes.ok) {
      const errorText = await watchRes.text();
      console.error("Google Watch Error:", errorText);
      throw new Error("Failed to set up Google Calendar webhook");
    }

    const watchData = await watchRes.json();

    // 3. Save the Channel ID and Expiration to our database!
    // Google returns 'expiration' as a Unix timestamp string in milliseconds
    const expiresAt = new Date(parseInt(watchData.expiration));

    await db.collection("account").updateOne(
      { _id: account._id },
      { 
        $set: { 
          calendarWebhookChannelId: channelId,
          calendarWebhookExpiresAt: expiresAt 
        } 
      }
    );

    return NextResponse.json({ success: true, channelId, expiresAt });

  } catch (error) {
    console.error("Webhook Setup Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}