"use client"
import { useUser, useAuth } from "@clerk/nextjs"
import { createContext, useContext,useState, useEffect } from "react"
import axios from 'axios'
import toast from "react-hot-toast"


export const Appcontext = createContext()

export const useAppcontext =()=>{ 
    return useContext(Appcontext)
}

export const AppcontextProvider=({children})=>{

    const {user} = useUser()
    const {getToken}  = useAuth()

    const [chats, setChats] = useState([])
    const [chatlist, setChatList] = useState([])
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [selectedChat, setSelectedChat] = useState(null)
    const [loadingChats, setLoadingChats] = useState(false);



    const createNewChat = async()=>{
        try{

          if(!user) {
            toast.error("Login to create new chats")
            return null
        };

          const token = await getToken()

          await axios.post('/api/chat/create', {}, {headers:{
               Authorization:`Bearer ${token}`
          }})

          fetchuserChats()

        }catch(error){
            toast.error(error.message)
        }
    }



    const fetchuserChats = async()=>{
        try{

            const token = await getToken()

          const {data} = await axios.get('/api/chat/get',  {headers:{
               Authorization:`Bearer ${token}`
          }})

          if(data.success){
            console.log(data.data)
            setChats(data.data)

            //if user has no chats, create new chat
             if(data.data.length===0){
                await createNewChat();
                return fetchuserChats()
             }
             else{
                //sort chats by date
                data.data.sort((a,b)=>new Date(b.updatedAt) - new Date(a.updatedAt))

                //set recently updated chat as slected chat
                setSelectedChat(data.data[0])
             }

          }
          else{
            toast.error(data.message)
          }
        }catch(error){
           toast.error(error.message)
        }
    }


    const fetchUserChatList = async(page=1)=>{
        try {

            const token = await getToken()

            const { data } = await axios.get(`/api/chat/list?page=${page}&limit=20`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            if (data.success) {
                if (page === 1) {
                    setChatList(data.data);
                    console.log(data.data)

                    // Always open a fresh chat on initial load
                    setSelectedChat(null);
                } else {
                    setChatList(prev => [...prev, ...data.data]);
                }

                setCurrentPage(page)
                setHasMore(data.pagination.hasMore);
               

            } else {
                toast.error(data.message);
            }

        } catch (error) {
            toast.error(error.message);
        }
    }


    const loadMoreChats = async () => {
        if (loadingChats || !hasMore) return;

        try {
            setLoadingChats(true);
            await fetchUserChatList(currentPage + 1);
        } finally {
            setLoadingChats(false);
        }
    };

     const startNewChat = () => {
            setSelectedChat(null);
           
        };

    


    useEffect(()=>{
        if(user){
       fetchUserChatList()
        }
        
    },[user])

    const value = {
        user, 
        chats, setChats,
        selectedChat, setSelectedChat, 
        createNewChat,
        startNewChat,
        fetchuserChats,

        chatlist, setChatList,
        loadMoreChats,
        currentPage,

        fetchUserChatList
    }

    return (
        <Appcontext.Provider value={value}>
            {children}
        </Appcontext.Provider>
    )
}