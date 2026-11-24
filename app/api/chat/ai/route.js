// export const maxDuration = 100;

// import OpenAI from "openai";
// import connectDB from "@/config/db";
// import Chat from "@/models/Chat";
// import { getAuth } from "@clerk/nextjs/server";
// import { NextResponse } from "next/server";

// //initialise openai client with deepseek api key and base url
// // const openai = new OpenAI({
// //         baseURL: 'https://api.deepseek.com',
// //         apiKey: process.env.DEEPSEEK_API_KEY
// // });

// // export async function POST(req){
// // try{

// // const {userId} = getAuth(req)
// // const {chatId, prompt}= await req.json()

// //  if(!userId){
// //         return NextResponse.json({success:false, message:"User not authenticated"})
// //     }

// // //connect to database and find chat
// //  await connectDB()
// //  const data = await Chat.findOne({_id:chatId, userId})  
// //  if (!data) {
// //       return NextResponse.json({ success: false, message: "Chat not found" });
// //     }

// //  //create a user message object
// //  const userPrompt = {
// //     role:"user",
// //     content:prompt,
// //     timestamp:Date.now()
// //  }

// //   data.messages.push(userPrompt)

// //  const completion = await openai.chat.completions.create({
// //     messages: [{ role: "user", content: prompt }],
// //     model: "deepseek-chat",
// //     store:true
// //   });

// //   const deepresponse={
// //     ...completion.choices[0].message,
// //     timestamp:Date.now()
// //   }

// //    data.messages.push(deepresponse)
// //    await data.save()

// //    return NextResponse.json({success:true, data:deepresponse})





// // }catch(error){
// //     return NextResponse.json({success:false, message:error.message})
// // }
// // }

// // const openai = new OpenAI({
// //   baseURL: 'https://openrouter.ai/api/v1',
// //   apiKey: process.env.GPT_OSS_API_KEY
// // });

// const openai = new OpenAI({
//   baseURL: 'https://openrouter.ai/api/v1',
//   apiKey: process.env.GOOGLE_GEMMA_API_KEY
// });

// export async function POST(req) {

//   const startTime = Date.now()
  
//   try {
//     const { userId } = getAuth(req);
//     const { chatId, prompt } = await req.json();

//     if (!userId) {
//       return NextResponse.json({ message: "User not authenticated" },{ status: 401});
//     }

//     await connectDB();
//     const data = await Chat.findOne({ _id: chatId, userId });
//     if (!data) {
//       return NextResponse.json({ message: "Chat not found" },{ status:401});
//     }

//     // Create user message
//     const userPrompt = {
//       role: "user",
//       content: prompt,
//       timestamp: Date.now()
//     };
//     data.messages.push(userPrompt);

//     // Prepare messages array (only role and content) excluding timestamps
//     const apiMessages = data.messages.map(({ role, content }) => ({
//       role,
//       content
//     }));

   

//     // Get completion from DeepSeek
//    const stream = await openai.chat.completions.create({
//       messages: apiMessages,  // Send full conversation history
//       model: "google/gemma-4-26b-a4b-it:free", // Updated model name
//       stream:true
//     });

//     //Now chunks from LLM response have to be sent one by one
//       const encoder = new TextEncoder()

//       let fullResponse = '';
//       let firstchunkreceived = false

//       const readableStream = new ReadableStream({
//         async start(controller){
//            for await (const chunk of stream){
//              const content = chunk?.choices[0]?.delta?.content

//              if(content){
               
//               if(!firstchunkreceived){
//               const firstChunktime = Date.now()
//               let timeTaken = firstChunktime - startTime
//               console.log(timeTaken)
//               firstchunkreceived = true
//               }

//                 fullResponse += content; // Collect for saving
//                controller.enqueue(encoder.encode(content))
//              }
//            }
//            controller.close()

//            const endTime = Date.now()
//            let totalTime = endTime - startTime
//            console.log(totalTime)

//            const assistantFullResponse = {
//             role:"assistant",
//             content:fullResponse,
//             timestamp:Date.now()
//            }

//            data.messages.push(assistantFullResponse)

           


//            await data.save()
//         }
//       })

//       // Generate title using both prompt and response
//           // const titleCompletion = await openai.chat.completions.create({
//           //   messages: [
//           //     { role: "system", content: "Create a short title phrase for this conversation in text only upto 5 words." },
//           //     { role: "user", content: prompt },
//           //     { role: "assistant", content: fullResponse }
//           //   ],
//           //   model: "openai/gpt-oss-20b:free",
//           //   stream: false
//           // });

//           // const aiGeneratedTitle = titleCompletion.choices?.[0]?.message?.content?.trim();
//           // if ((!data.name || data.name === "New Chat") && aiGeneratedTitle) {
//           //   data.name = aiGeneratedTitle;
//           // }


//       //Returning the stream response

//       return new Response(readableStream,{
//         status:200,
//           headers: {
//       "Content-Type": "text/plain",
//       "Transfer-Encoding": "chunked",
//       "Cache-Control": "no-cache",
//       "Connection": "keep-alive",
//       }
//       })

   
   
//   } catch (error) {
//    console.error("OpenRouter API Error:", {
//   status: error.status,
//   message: error.message,
//   code: error.code,
//   type: error.type,
//   details: error.error,
//   metadata: error.error?.metadata
// });
//     return NextResponse.json(
    
//       {message: error.message ||"Internal Server Error"
//     },  { status:500} );
//   }
// }



export const maxDuration = 100;

import { GoogleGenAI } from "@google/genai";
import connectDB from "@/config/db";
import Chat from "@/models/Chat";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Initialize Gemini client 
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

    const ERROR_MESSAGES = {
     400: "Invalid request. Please try rephrasing your message.",
     401: "AI service authentication failed.",
     403: "Access to the AI service is restricted.",
     404: "The AI model is currently unavailable.",
     429: "Too many requests. Please wait a moment and try again.",
     503: "AI is currently busy. Please try again in a few seconds.",
    };

export async function POST(req) {
  const startTime = Date.now();

  try {
    const { userId } = getAuth(req);
    const { chatId, prompt } = await req.json();

    if (!userId) {
      return NextResponse.json(
        { message: "User not authenticated" },
        { status: 401 }
      );
    }

    await connectDB();
    const data = await Chat.findOne({ _id: chatId, userId });
    if (!data) {
      return NextResponse.json({ message: "Chat not found" }, { status: 404 });
    }

    // 1. Save user message to DB object
    const userPrompt = {
      role: "user",
      content: prompt,
      timestamp: Date.now(),
    };
    data.messages.push(userPrompt);

    // 2. Map DB messages to Gemini's expected format
    // Gemini uses "model" instead of "assistant" and requires a `parts` array
    const geminiContents = data.messages.map(({ role, content }) => ({
      role: role === "assistant" ? "model" : "user",
      parts: [{ text: content }],
    }));

    // 3. Call Gemini with streaming enabled
    const stream = await ai.models.generateContentStream({
      model: "gemini-3.5-flash-lite",
      contents: geminiContents,
    });

    

    const encoder = new TextEncoder();
    let fullResponse = "";
    let firstChunkReceived = false;

    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const content = chunk.text;

            if (content) {
              if (!firstChunkReceived) {
                console.log("TTFT (ms):", Date.now() - startTime);
                firstChunkReceived = true;
              }

              fullResponse += content;
              controller.enqueue(encoder.encode(content));
            }
          }

          controller.close();
          console.log("Total time (ms):", Date.now() - startTime);

          // 4. Save as "assistant" so your existing DB schema & frontend stay consistent
          data.messages.push({
            role: "assistant",
            content: fullResponse,
            timestamp: Date.now(),
          });

          await data.save();
        } catch (streamError) {
          console.error("Stream error:", streamError);
          controller.error(streamError);
        }
      },
    });

    return new Response(readableStream, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Gemini API Error:", {
      status: error.status,
      message: error.message,
      details: error,
    });

    const statusCode = typeof error.status === "number" ? error.status : 500;
    const clientMessage  = ERROR_MESSAGES[statusCode] || "Something went wrong. Please try again."

    return NextResponse.json(
      { message: clientMessage },
      { status: statusCode }
    );
  }
}