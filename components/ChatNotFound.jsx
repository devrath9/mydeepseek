
"use client";

import { useRouter } from "next/navigation";
import { MessageSquareOff, Plus } from "lucide-react";

export default function ChatNotFound() {
    const router = useRouter();

    return (
        <div className="flex flex-1 items-center justify-center bg-[#292a2d] text-white px-4 h-screen">
            <div className="flex flex-col items-center text-center max-w-md">

                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#414247]">
                    <MessageSquareOff
                        size={30}
                        className="text-gray-400"
                    />
                </div>

                <h2 className="text-xl font-semibold mb-2">
                    Chat not found
                </h2>

                <p className="text-sm text-gray-400 mb-6">
                    This conversation may have been deleted
                    or the link may be invalid.
                </p>

                <button
                    onClick={() => router.push("/")}
                    className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-black hover:bg-gray-200 transition"
                >
                    <Plus size={17} />
                    Start a new chat
                </button>

            </div>
        </div>
    );
}
