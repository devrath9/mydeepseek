
"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";

import { assets } from "@/assets/assets";
import Sidebar from "@/components/Sidebar";
import PromptBox from "@/components/PromptBox";
import SearchModal from "@/components/SearchModal";
import { useAppcontext } from "@/context/Appcontext";
import { useMainLayout } from "@/context/MainLayoutContext";

export default function NewChat() {

    const { openSignIn } = useClerk();
    

    const { user, startNewChat } = useAppcontext();

    const { expand, setExpand } = useMainLayout();
    const [loading, setLoading] = useState(false);

    console.log("New chat rendered")

    useEffect(()=>{startNewChat},[])
   

    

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

                    {!user &&
                       
                    
                        <button
                            onClick={openSignIn}
                            className="bg-white rounded-xl px-4 py-1.5 font-semibold text-sm cursor-pointer text-black"
                        >
                            Login
                        </button>
                    }

                </div>

                {/* Welcome Screen */}
                <div className="flex items-center gap-3 justify-center">
                    <Image
                        src={assets.logo_icon}
                        className="h-16"
                        alt=""
                    />

                    <p className="text-2xl font-medium">
                        Hi, I am Deepseek
                    </p>
                </div>

                <p className="text-sm mt-2">
                    How can I help you today
                </p>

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
