"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import axios from "axios";
import toast from "react-hot-toast";
import { useAppcontext } from "@/context/Appcontext";
import ChatInterface from "@/components/ChatInterface";
import ChatSkeleton from "@/components/ChatSkeleton";
import ChatNotFound from "@/components/ChatNotFound";

const ChatPage = () => {


    const {chatId} =  useParams()
    const router = useRouter();
    const { getToken } = useAuth();

    const { selectedChat, setSelectedChat } = useAppcontext();

    const [loading, setLoading] = useState(true);
    const [chatNotFound, setChatNotFound] = useState(false)

    console.log("Chat rendered")


    useEffect(() => {
        let isMounted = true;

        const fetchChatById = async () => {
            try {

                setChatNotFound(false);

                if (selectedChat?._id === chatId) {
                 setLoading(false);
                return;
               }

                setLoading(true);
                
                

                const token = await getToken();

                const { data } = await axios.get(
                    `/api/chat/${chatId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!data.success) {
                    throw new Error(data.message || "Failed to fetch chat");
                }

                if (isMounted) {
                    setSelectedChat(data.data);
                }
            } catch (error) {
                if (isMounted) {

                    setChatNotFound(true)
                    toast.error(
                        error.response?.data?.message ||
                        error.message ||
                        "Failed to load chat"
                    );

                   
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        if (chatId) {
            fetchChatById();
        }

        return () => {
            isMounted = false;
        };
    }, [chatId, getToken, selectedChat, setSelectedChat, router]);

     
     if (loading) {
         return <ChatSkeleton />;
    }

    if (chatNotFound) {
        return <ChatNotFound/>
    }

    if (!selectedChat || selectedChat._id !== chatId) {
    return <ChatSkeleton />;
    }

    

    return <ChatInterface />;
}

export default ChatPage;
