import connectDB from "@/config/db";
import Chat from "@/models/Chat";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import mongoose from 'mongoose'

export async function GET(req,{params}){
    
 try{
    const {userId} = getAuth(req)
    if(!userId){
        return NextResponse.json({success:false, message:"User not authenticated 1"})
    }

    const { chatId } = await params;

        if (!mongoose.Types.ObjectId.isValid(chatId)) {
            return NextResponse.json(
                { success: false, message: "Invalid chat ID" },
                { status: 400 }
            );
        }

    //connect to databse and fetch all chats

     await connectDB()

     const chat = await Chat.findOne({
            _id: chatId,
            userId
        });

        if (!chat) {
            return NextResponse.json(
                { success: false, message: "Chat not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: chat
        });

    } catch (error) {
        return NextResponse.json(
            { success: false, message: error.message },
            { status: 500 }
        );
    }

}