import { assets } from '@/assets/assets'
import React ,{useRef, useState} from 'react'
import Image from 'next/image'
import { useAppcontext } from '@/context/Appcontext'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

const PromptBox = ({isLoading,setIsLoading }) => {

   const[prompt, setPrompt] = useState('')
   const {user, selectedChat, setSelectedChat, setChatList} = useAppcontext()


    const assistantRef = useRef("")

    const router = useRouter()


    

    


    const sendPrompt = async(e)=>{
      e.preventDefault();

       const promptcopy = prompt;

       if (!user) return toast.error('Login to start messaging');
       if (isLoading) return toast.error('Previous prompt is still in progress');
       if (!promptcopy.trim()) return;

       setIsLoading(true);

      try{

        setPrompt('');

        // STEP 1: Get existing chat or create a new one

        let chatId = selectedChat?._id;
        console.log(chatId)
        let currentChat = selectedChat;

       if(!chatId){

        console.log("chat creation api begins")
        
         const {data} = await axios.post("/api/chat/create")
         if(!data.success){
          throw new Error(data.message || "Failed to create chat!")
         }

           chatId = data.chatId;

            currentChat = {
                ...data.chat,
                _id: chatId,
                messages: []
            };
            

          // Initialize selectedChat
            setSelectedChat(currentChat);

          // Add only metadata to sidebar chatList
           const { messages, ...chatListItem } = currentChat;

           //add chatlistitem at top of chatlist along with copied previous chatlist items 
           setChatList(prev => [
                chatListItem,
                ...prev.filter(chat => chat._id !== chatId)
            ]);

            // Navigate to the newly created chat
            router.push(`/chat/${chatId}`);
       
        }

       // STEP 2: Initialize messages

          const userPrompt = {
           role:'user',
           content:prompt,
           timestamp: Date.now()
          }

         //initialising empty assistant message 
          const assistantMessage = {
           role:'assistant',
            content:'',
            timestamp: Date.now()
          }

          const updatedMessages = [
            ...currentChat.messages,
            userPrompt,
            assistantMessage
          ]

          //old messages get replaced with updated messages which contains old and new as well 
          // plus current chat existing properties like id and timestamps
           currentChat = {
            ...currentChat,
            messages: updatedMessages
          };

         setSelectedChat(currentChat);


          // STEP 3: Reset previous assistant content

        assistantRef.current = "";

       
       
       // STEP 4: Start streaming
       //API CALL via FETCH since axios does not support streaming
       const res = await fetch('/api/chat/ai',{
        method:"POST",
        headers: {
        'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chatId,
           prompt
        })
       })

       // if(!res.ok || !res.body){
       //   throw new Error(" Failed to stream response")
       // }

       //handling errors
       if(!res.ok){
         const error = await res.json()
         toast.error(error.message ||"AI Streaming response failed")
         return
        
       }

       //decoding and adding chunks 
        const reader = res.body.getReader()
         const decoder = new TextDecoder()
         
         let animationFrameId = null
         let finalmessage = ""

         //flag to  schedule ui update
          let isUpdateScheduled = false

          const updateUI = ()=>{
            if(isUpdateScheduled) return;

             isUpdateScheduled = true 

             animationFrameId = requestAnimationFrame(()=>{

                const newAssistant = {...assistantMessage, content:assistantRef.current}

                setSelectedChat(prev=>{
                  return{
                    ...prev,
                    messages: [
                            ...prev.messages.slice(0, -1),
                            newAssistant
                        ]
                  }
                 })

                 isUpdateScheduled = false

             })
          }

         while(true){
           const {value, done} = await reader.read()
           if(done) break;
           
           const chunk = decoder.decode(value)
           finalmessage+= chunk
           assistantRef.current = finalmessage

           updateUI()  //ui update on next animation frame

          }

          if(animationFrameId) cancelAnimationFrame(animationFrameId) //to prevent next animation when last chunk received

          //One final update to ensure all chunks are in the UI.Just a single state change.

          const fullAssistantMessage = {
            ...assistantMessage,
            content:finalmessage
          }

          

          setSelectedChat(prev=>{
                    return {
                ...prev,
                messages: [
                    ...prev.messages.slice(0, -1),
                    fullAssistantMessage
                ]
            };
          })



       

      }catch(error){
          toast.error(error.message)
          console.log(error)
          setPrompt(promptcopy)
      }finally{
        setIsLoading(false)
      }
    }




    const handlePromptChange = (e) => {
    setPrompt(e.target.value);

    const textarea = e.target;
    textarea.style.height = "auto";

    const maxHeight = 200;
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
    textarea.style.overflowY = textarea.scrollHeight > maxHeight ? "auto" : "hidden";
    };




  
  return (
    <form onSubmit={sendPrompt}
    className={`w-full text-white ${selectedChat?.messages.length>0 ? 'max-w-3xl':'max-w-2xl'}
             bg-[#404045] p-4 rounded-3xl mt-4 transition-all max-md:mb-6`}>

          <textarea
            className='outline-none w-full resize-none overflow-hidden break-words bg-transparent'
            rows={2}
            placeholder="Message Deepseek" required
            onChange={handlePromptChange}
            value={prompt}/>

         <div className='flex items-center justify-between text-sm '>
           <div className='flex items-center gap-2'>
            <p className='flex items-center gap-2 text-xs border border-gray-300/40 px-2 py-1 rounded-full cursor-pointer
                          hover:bg-gray-500/20 transition'>
                <Image src={assets.deepthink_icon} alt=''/>
                Deepthink(R1)
            </p>
            <p className='flex items-center gap-2 text-xs border border-gray-300/40 px-2 py-1 rounded-full cursor-pointer
                          hover:bg-gray-500/20 transition'>
                <Image src={assets.search_icon} alt=''/>
                Search
            </p>
           </div>


             <div className='flex items-center gap-2'>
               <Image className='w-4 cursor-pointer' src={assets.pin_icon} alt=''/>
               <button type='submit'
               className={`${prompt ? 'bg-primary' :'bg-[#71717a]'} rounded-full p-2 cursor-pointer`}>
                  <Image className='w-3.5 aspect-square' src={prompt? assets.arrow_icon: assets.arrow_icon_dull} alt=''/> 
               </button>
             </div>

            
        </div>   
             

    </form>
  )
}

export default PromptBox
