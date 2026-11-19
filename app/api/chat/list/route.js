
import connectDB from "@/config/db";
import Chat from "@/models/Chat";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "User not authenticated" },
        { status: 401 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(req.url);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit")) || 10)
    );

    const skip = (page - 1) * limit;

    const chats = await Chat.find(
      { userId },
      "_id name createdAt updatedAt"
    )
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit + 1)
      .lean();

    const hasMore = chats.length > limit;

    if (hasMore) {
      chats.pop();
    }

    return NextResponse.json({
      success: true,
      data: chats,
      pagination: {
        page,
        limit,
        hasMore
      }
    });

  } catch (error) {
    console.log(error)
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
