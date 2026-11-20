
export default function ChatSkeleton() {
    return (
        <div className="flex-1 min-w-0 bg-[#292a2d] h-screen">
            <div className="mx-auto max-w-3xl px-4 py-10 space-y-10">

                {/* User message */}
                <div className="flex justify-end">
                    <div className="bg-[#414247] rounded-2xl p-4 w-[65%] space-y-3">
                        <div className="h-3 bg-[#55565b] rounded w-full" />
                        <div className="h-3 bg-[#55565b] rounded w-3/4" />
                    </div>
                </div>

                {/* Assistant message */}
                <div className="space-y-4">
                    <div className="h-4 bg-[#414247] rounded w-28" />
                    <div className="h-3 bg-[#414247] rounded w-full" />
                    <div className="h-3 bg-[#414247] rounded w-[90%]" />
                    <div className="h-3 bg-[#414247] rounded w-[75%]" />
                    <div className="h-3 bg-[#414247] rounded w-[85%]" />
                </div>

                {/* Another user message */}
                <div className="flex justify-end">
                    <div className="bg-[#414247] rounded-2xl p-4 w-[55%] h-16" />
                </div>

            </div>

            {/* Input placeholder */}
            <div className="fixed bottom-6 left-0 right-0 px-4">
                <div className="mx-auto max-w-3xl h-14 bg-[#414247] rounded-2xl" />
            </div>
        </div>
    );
}
