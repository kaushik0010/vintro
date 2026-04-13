import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth-server";
import { connectToDatabase } from "@/lib/db";
import Briefing from "@/models/Briefing";

export async function GET(
  req: NextRequest,
  // Next.js 15 requires awaiting params
  context: { params: Promise<{ id: string }> } 
) {
  try {
    const session = await getServerSession();
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const params = await context.params;
    const { id } = params;

    await connectToDatabase();

    // Verify the briefing belongs to the logged-in user!
    const briefing = await Briefing.findOne({ _id: id, userId: session.user.id });

    if (!briefing) {
      return NextResponse.json({ error: "Briefing not found" }, { status: 404 });
    }

    return NextResponse.json(briefing);
  } catch (error) {
    console.error("Error fetching briefing:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}