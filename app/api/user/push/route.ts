import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth-server";
import { connectToDatabase } from "@/lib/db";
import User from "@/models/User";

export async function POST(req: Request) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const subscription = await req.json();

    await connectToDatabase();
    
    // 1. First, remove this exact device's endpoint if it already exists (to prevent duplicates)
    await User.updateOne(
      { _id: session.user.id },
      { $pull: { pushSubscription: { endpoint: subscription.endpoint } } }
    );

    // 2. Then, push the fresh subscription object into the array
    await User.updateOne(
      { _id: session.user.id },
      { $push: { pushSubscription: subscription } }
    );

    console.log(`💾 Saved Push Subscription for User: ${session.user.id}`);
    
    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("API Error saving push subscription:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}


// Add this right below your existing POST function
export async function DELETE(req: Request) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // When the frontend asks to unsubscribe, it will send the specific endpoint URL it wants removed
    const { endpoint } = await req.json();
    if (!endpoint) return new NextResponse("Missing endpoint", { status: 400 });

    await connectToDatabase();
    
    // Pull (remove) this specific device's token from the user's array
    await User.updateOne(
      { _id: session.user.id },
      { $pull: { pushSubscription: { endpoint: endpoint } } }
    );

    console.log(`🗑️ Removed Push Subscription for User: ${session.user.id}`);
    
    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("API Error removing push subscription:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}