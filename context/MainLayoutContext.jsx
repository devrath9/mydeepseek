"use client";

import { createContext, useContext, useState } from "react";
import SearchModal from "@/components/SearchModal";

const MainLayoutContext = createContext();

export const MainLayoutProvider = ({ children }) => {
    const [expand, setExpand] = useState(false);
    const [openSearch, setOpenSearch] = useState(false);

    const openSearchModal = () => setOpenSearch(true);
    const closeSearchModal = () => setOpenSearch(false);

    return (
        <MainLayoutContext.Provider
            value={{
                expand,
                setExpand,
                openSearchModal
            }}
        >
            {children}

            <SearchModal
                open={openSearch}
                onClose={closeSearchModal}
            />
        </MainLayoutContext.Provider>
    );
};

export const useMainLayout = () => useContext(MainLayoutContext);
