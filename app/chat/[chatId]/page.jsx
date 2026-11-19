"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import axios from "axios";
import toast from "react-hot-toast";
import { useAppcontext } from "@/context/Appcontext";
import ChatInterface from "@/components/ChatInterface";

const ChatPage = () => {


    const {chatId} =  useParams()
    const router = useRouter();
    const { getToken } = useAuth();

    const { selectedChat, setSelectedChat } = useAppcontext();

    const [loading, setLoading] = useState(true);


    useEffect(() => {
        let isMounted = true;

        const fetchChatById = async () => {
            try {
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
                    toast.error(
                        error.response?.data?.message ||
                        error.message ||
                        "Failed to load chat"
                    );

                    router.replace("/");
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
    }, [chatId, getToken, setSelectedChat, router]);

     
     if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#292a2d] text-white">
                Loading chat...
            </div>
        );
    }

    if (!selectedChat || selectedChat._id !== chatId) {
        return null;
    }

    return <ChatInterface />;
}

export default ChatPage;
