
"use client";

import Sidebar from "@/components/Sidebar";
import { MainLayoutProvider, useMainLayout } from "@/context/MainLayoutContext";

function MainLayoutContent({ children }) {
    const { expand, setExpand, openSearchModal } = useMainLayout();

    return (
        <div className="flex h-screen">
            <Sidebar
                expand={expand}
                setExpand={setExpand}
                openSearchModal={openSearchModal}
            />

            <main className="flex-1 min-w-0">
                {children}
            </main>
        </div>
    );
}

export default function MainLayout({ children }) {
    return (
        <MainLayoutProvider>
            <MainLayoutContent>
                {children}
            </MainLayoutContent>
        </MainLayoutProvider>
    );
}
