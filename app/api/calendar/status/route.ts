import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth-server";
import { connectToDatabase } from "@/lib/db";
import mongoose from "mongoose";

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ isConnected: false });
    }

    await connectToDatabase();

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error("Database connection not established.");
    }

    const userObjectId = new mongoose.Types.ObjectId(session.user.id);
    const account = await db.collection("account").findOne({ userId: userObjectId });

    // Returns true ONLY if they have a token AND the specific calendar permission
    const isConnected = !!(
      account && 
      account.accessToken && 
      account.scope?.includes("calendar.readonly")
    );

    return NextResponse.json({ isConnected });

  } catch (error) {
    console.error("Calendar status check failed:", error);
    return NextResponse.json({ isConnected: false });
  }
}