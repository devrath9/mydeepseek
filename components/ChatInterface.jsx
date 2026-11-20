
"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";

import { assets } from "@/assets/assets";
import Sidebar from "@/components/Sidebar";
import PromptBox from "@/components/PromptBox";
import Message from "@/components/Message";
import SearchModal from "@/components/SearchModal";
import { useAppcontext } from "@/context/Appcontext";
import { useMainLayout } from "@/context/MainLayoutContext";

export default function ChatInterface() {

    const { openSignIn } = useClerk();
    const router = useRouter();

    const { selectedChat, user, startNewChat } = useAppcontext();

    const { expand, setExpand } = useMainLayout();
    const [loading, setLoading] = useState(false);
   

    const containerRef = useRef(null);

    useEffect(() => {
        if (containerRef.current) {
            containerRef.current.scrollTo({
                top: containerRef.current.scrollHeight,
                behavior: "smooth"
            });
        }
    }, [selectedChat?.messages]);

    const handleNewChat = () => {
        
        router.push("/");
    };

    // Chat not found / not loaded
    if (!selectedChat) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#292a2d] text-white">
                Chat not found.
            </div>
        );
    }

    return (
        <div className="flex h-screen">

            {/* <Sidebar
                expand={expand}
                setExpand={setExpand}
                openSearchModal={() => setOpenSearch(true)}
            /> */}

            <div className="flex-1 flex flex-col justify-center items-center px-4 pb-8 bg-[#292a2d] text-white relative">

                {/* Mobile Header */}
                <div className="md:hidden absolute flex justify-between items-center w-full top-6 px-4">

                    <Image
                        onClick={() => setExpand(!expand)}
                        src={assets.menu_icon}
                        alt=""
                    />

                    {user ? (
                        <Image
                            onClick={handleNewChat}
                            className="opacity-70"
                            src={assets.chat_icon}
                            alt=""
                        />
                    ) : (
                        <button
                            onClick={openSignIn}
                            className="bg-white rounded-xl px-4 py-1.5 font-semibold text-sm cursor-pointer text-black"
                        >
                            Login
                        </button>
                    )}

                </div>

                {/* Existing Conversation */}
                <div
                    ref={containerRef}
                    className="relative flex flex-col items-center justify-start w-full mt-20 h-screen overflow-y-auto"
                >

                    <p className="fixed top-8 border border-transparent py-1 px-2 rounded-lg font-semibold mb-6">
                        {selectedChat.name}
                    </p>

                    {selectedChat.messages.map((msg, index) => (
                        <Message
                            key={index}
                            role={msg.role}
                            content={msg.content}
                        />
                    ))}

                    {loading && (
                        <div className="flex flex-col gap-4 w-full max-w-3xl py-3">
                            <div className="loader flex justify-center items-center gap-1">
                                <div className="w-1 h-1 rounded-full bg-white animate-bounce"></div>
                                <div className="w-1 h-1 rounded-full bg-white animate-bounce"></div>
                                <div className="w-1 h-1 rounded-full bg-white animate-bounce"></div>
                            </div>
                        </div>
                    )}

                </div>

                <PromptBox
                    isLoading={loading}
                    setIsLoading={setLoading}
                />

            </div>

            {/* <SearchModal
                open={openSearch}
                onClose={() => setOpenSearch(false)}
            /> */}

        </div>
    );
}
