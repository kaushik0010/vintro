import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth-server";
import { connectToDatabase } from "@/lib/db";
import mongoose from "mongoose";

export async function GET() {
  try {
    // 1. Authenticate user
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    // Add this safety check for TypeScript
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error("Database connection not established.");
    }

    // Now TypeScript knows 'db' is safely defined
    // Note: Better Auth stores the userId as a string in the account collection
    // Convert the string ID to a MongoDB ObjectId!
    const userObjectId = new mongoose.Types.ObjectId(session.user.id);

    const account = await db.collection("account").findOne({ 
      userId: userObjectId 
    });

    if (!account || !account.accessToken || !account.scope?.includes("calendar.readonly")) {
      return NextResponse.json({ error: "No Google Calendar access token found" }, { status: 403 });
    }

    // 3. Define the time range (Now to 7 days from now)
    const timeMin = new Date().toISOString();
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const timeMax = nextWeek.toISOString();

    // 4. Fetch events from Google Calendar API
    const googleRes = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${timeMin}&timeMax=${timeMax}&singleEvents=true&orderBy=startTime`,
      {
        headers: {
          Authorization: `Bearer ${account.accessToken}`,
        },
      }
    );

    if (!googleRes.ok) {
      // If Google explicitly rejects our token, tell the frontend to ask for permission again
      if (googleRes.status === 401 || googleRes.status === 403) {
        return NextResponse.json({ error: "Google Calendar permission required" }, { status: 403 });
      }
      // For any other Google errors, log the actual error text for debugging
      const errorText = await googleRes.text();
      throw new Error(`Google API Error: ${googleRes.status} - ${errorText}`);
    }

    const data = await googleRes.json();
    const events = data.items || [];

    // 5. Extract unique company domains from the attendees
    const ignoredDomains = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com"];
    const targetDomains = new Set<string>();

    events.forEach((event: any) => {
      if (event.attendees) {
        event.attendees.forEach((attendee: any) => {
          if (attendee.email) {
            const domain = attendee.email.split("@")[1];
            if (domain && !ignoredDomains.includes(domain)) {
              targetDomains.add(domain);
            }
          }
        });
      }
    });

    return NextResponse.json({
      success: true,
      domains: Array.from(targetDomains),
      eventCount: events.length
    });

  } catch (error) {
    console.error("Calendar fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch calendar events" }, { status: 500 });
  }
}