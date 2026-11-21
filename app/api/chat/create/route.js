import connectDB from "@/config/db";
import Chat from "@/models/Chat";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(req){
    
 try{
    const {userId} = getAuth(req)
    if(!userId){
        return NextResponse.json({success:false, message:"User not authenticated"})
    }

    //Prepare for chat to be saved in database

    
      const chatData = {
        userId,
        messages:[],
        name:"New Chat"
      }


      //connect to dataabse and create a chat
      await connectDB()
      const chat = await Chat.create(chatData)

      return NextResponse.json({
            success: true,
            chatId: chat._id.toString(),
            chat,
            message:"Chat Created"
        });


    }catch(error){
        return NextResponse.json({success:false, message:error.message})
    }

}