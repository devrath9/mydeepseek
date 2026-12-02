"use client"

import { assets } from "@/assets/assets"
import Image from "next/image"
import { useAppcontext } from "@/context/Appcontext"
import { useEffect, useState } from "react"
import axios from "axios"
import toast from "react-hot-toast"
import Searchloader from "./Searchloader"
import { formatdate } from "@/utils/formatDate"
import { useRouter, usePathname } from "next/navigation"
import { MessageCircle, SearchX } from "lucide-react";

const SearchModal = ({open, onClose}) => {
  const {chatlist} = useAppcontext()
    
    const [query, setQuery] = useState("")
    const [loading, setLoading] = useState(false)
    const [searchResult, setSearchResults] = useState([])
    const [pendingId, setPendindId] = useState(null)

    const router = useRouter()
    const pathname = usePathname()

    const displayedChats = query.trim()
    ? searchResult
    : (chatlist || []).slice(0, 7);

      const searchChats = async(query)=>{

        const trimmedQuery = query.trim();

        // Handle empty search query
       if (!trimmedQuery) {
        setSearchResults([]);
        setLoading(false);
        return;
        }
       
         setLoading(true)
         try{
             const {data} = await axios.post('/api/chat/search', {search:trimmedQuery})

             if (!data.success) {
                toast.error(data.message || "Something went wrong");
                  return;
              }
              setSearchResults(data.searchresults || [])
              console.log(data.searchresults)

         }catch(err){
             console.log(err)
             const errorMessage = err?.response?.data?.message || 'An error occurred';
             toast.error(errorMessage);
         }finally{
             setLoading(false)
         }
      }

       useEffect(() => {

        // Don't execute search when modal is closed
        if (!open) {
        setLoading(false);
        return;
        }


         const timer = setTimeout(() => {
           searchChats(query);
          }, 300); // debounce delay in ms

         return () => clearTimeout(timer); // clear on next change
        }, [query,open])


        useEffect(() => {
         if (pendingId && pathname === `/chat/${pendingId}`) {
           onClose();
           setPendindId(null);
          }
        }, [pathname, pendingId, onClose]);

        const selectChat =(id)=>{

          if (pathname === `/chat/${id}`) {
          onClose();
          return;
         } //This ensures no routing if we are already on same chat which is selected in modal

         setPendindId(id)
          router.push(`/chat/${id}`)
        }


  const renderResults = () => {

    if (loading) return <Searchloader />;

    if (displayedChats.length === 0) {
     return (
        <div className="flex items-center gap-2 text-white/60 italic ml-4 mt-3 text-sm">
            {query.trim() ? (
                <>
                    <SearchX size={18} />
                    <p>No matching conversations found.</p>
                </>
            ) : (
                <>
                    <MessageCircle size={18} />
                    <p>No recent conversations.</p>
                </>
            )}
        </div>
      );
    }

    return (
        <ul className="px-2 mt-2">

            {!query.trim() && (
                <li className="mt-2 ymb-1 italic text-gray-400 text-sm px-2">
                    Recent Chats
                </li>
            )}

            {displayedChats.map((chat) => (
                <li
                    onClick={() => selectChat(chat._id)}
                    key={chat._id}
                    className="group text-white flex justify-between px-2 py-2 text-sm hover:bg-gray-700 rounded-xl cursor-pointer"
                >
                    <div className="flex gap-3 min-w-0">
                        <Image
                            src={assets.message_icon}
                            alt=""
                            className="w-5 h-5 shrink-0"
                        />

                        <span className="truncate">
                            {chat.name}
                        </span>
                    </div>

                    <p className="text-xs italic text-gray-400 opacity-0 group-hover:opacity-100 shrink-0">
                        {formatdate(chat.createdAt)}
                    </p>

                </li>
            ))}

        </ul>
    );
  };






    
  return (

        <div className={`${open ? "flex" : "hidden"}`}>
            <div onClick={onClose}
              className="fixed inset-0 flex items-center justify-center z-50 bg-black/30 backdrop-blur">
                <div onClick={e => e.stopPropagation()}
                  className="border border-gray-700  rounded-xl py-1 bg-black w-[90%] h-[75%] md:w-[60%] md:h-[80%] lg:w-[55%] xl:h-[60%] flex flex-col">

                 {/**----Search Input-------------------------------- */}
                  <div className="border-b border-gray-500 p-1 flex justify-between">
                      <input
                          type="text"
                          value={query}
                          onChange={e=>setQuery(e.target.value)}
                          placeholder="Search..."
                          className="px-4 py-2 bg-black text-white font-semibold w-full border-none focus:outline-none focus:ring-0 " 
                      />
                      <span onClick={onClose}
                      className="text-2xl cursor-pointer text-white mx-2">&times;</span>

                  </div>

                  
                  {/**----------------Search results------------------- */}
                    <div className="overflow-auto">{renderResults()}</div>
                </div>

            </div>

        </div>
    
  )
}

export default SearchModal
