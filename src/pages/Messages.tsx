import { useState, useEffect, useRef } from "react";
import { Send, MoreVertical, Search, MessageSquare, ArrowLeft, Loader2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, orderBy, addDoc, doc, updateDoc, increment, getDoc, limit } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { PageTransition } from "@/components/PageTransition";
import { motion } from "framer-motion";
import { toast } from "sonner";

interface Chat {
    id: string;
    participants: string[];
    lastMessage: string;
    lastMessageTimestamp: any;
    unreadCounts?: Record<string, number>;
    otherUser?: any;
}

interface Message {
    id: string;
    senderId: string;
    text: string;
    timestamp: any;
}

const Messages = () => {
    const { user } = useAuth();
    const [chats, setChats] = useState<Chat[]>([]);
    const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!user?.uid) return;

        const q = query(
            collection(db, "chats"),
            where("participants", "array-contains", user.uid),
            orderBy("lastMessageTimestamp", "desc")
        );

        const unsubscribe = onSnapshot(q, async (snapshot) => {
            const chatList = await Promise.all(snapshot.docs.map(async (chatDoc) => {
                const data = chatDoc.data();
                const otherUserId = data.participants.find((id: string) => id !== user.uid);
                
                let otherUserData = { displayName: "Direct Talent", photoURL: null };
                if (otherUserId) {
                    const userDoc = await getDoc(doc(db, "users", otherUserId));
                    if (userDoc.exists()) {
                        otherUserData = userDoc.data() as any;
                    }
                }

                return {
                    id: chatDoc.id,
                    ...data,
                    otherUser: otherUserData
                } as Chat;
            }));
            setChats(chatList);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user?.uid]);

    useEffect(() => {
        if (!selectedChat?.id) {
            setMessages([]);
            return;
        }

        const q = query(
            collection(db, "chats", selectedChat.id, "messages"),
            orderBy("timestamp", "asc"),
            limit(100)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const msgList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Message));
            setMessages(msgList);
            
            updateDoc(doc(db, "chats", selectedChat.id), {
                [`unreadCounts.${user?.uid}`]: 0
            }).catch(console.error);
        });

        return () => unsubscribe();
    }, [selectedChat?.id, user?.uid]);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedChat?.id || !user?.uid) return;

        setSending(true);
        const text = newMessage.trim();
        setNewMessage("");

        try {
            const messageData = {
                senderId: user.uid,
                text,
                timestamp: Date.now(),
            };

            await addDoc(collection(db, "chats", selectedChat.id, "messages"), messageData);

            const recipientId = selectedChat.participants.find(id => id !== user.uid);
            const updateData: any = {
                lastMessage: text,
                lastMessageTimestamp: Date.now(),
            };
            
            if (recipientId) {
                updateData[`unreadCounts.${recipientId}`] = increment(1);
            }

            await updateDoc(doc(db, "chats", selectedChat.id), updateData);
        } catch (err) {
            console.error("Error sending message:", err);
            toast.error("Failed to send message");
        } finally {
            setSending(false);
        }
    };

    return (
        <PageTransition>
            <div className="min-h-screen bg-[#FDFDFF] pt-24 pb-12 px-6">
                <div className="max-w-[1400px] mx-auto h-[calc(100vh-160px)] flex bg-white border border-slate-100 rounded-[32px] overflow-hidden shadow-2xl shadow-indigo-500/5">
                    
                    <div className={`w-full md:w-[380px] border-r border-slate-50 flex flex-col ${selectedChat ? 'hidden md:flex' : 'flex'}`}>
                        <div className="p-6 border-b border-slate-50">
                            <h1 className="text-xl font-medium text-slate-900 mb-4">Messages</h1>
                            <div className="relative">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                                <input 
                                    type="text" 
                                    placeholder="Search conversations..."
                                    className="w-full h-11 pl-10 pr-4 bg-slate-50 border-transparent rounded-xl text-xs outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/5 transition-all"
                                />
                            </div>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto no-scrollbar">
                            {loading ? (
                                <div className="p-8 flex flex-col items-center gap-4">
                                    <Loader2 className="size-6 text-indigo-600 animate-spin" />
                                    <p className="text-[10px] text-slate-400 uppercase tracking-widest">Loading Chats...</p>
                                </div>
                            ) : chats.length === 0 ? (
                                <div className="p-12 text-center space-y-4">
                                    <div className="size-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                                        <MessageSquare className="size-8" />
                                    </div>
                                    <p className="text-xs text-slate-400 font-light">No conversations yet.<br/>Start discovering talent to chat.</p>
                                </div>
                            ) : (
                                <div className="p-2 space-y-1">
                                    {chats.map(chat => (
                                        <button
                                            key={chat.id}
                                            onClick={() => setSelectedChat(chat)}
                                            className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all ${
                                                selectedChat?.id === chat.id 
                                                ? "bg-indigo-50/50 ring-1 ring-indigo-50" 
                                                : "hover:bg-slate-50"
                                            }`}
                                        >
                                            <div className="size-12 rounded-xl overflow-hidden bg-indigo-100 flex-shrink-0">
                                                <img 
                                                    src={chat.otherUser?.photoURL || `https://ui-avatars.com/api/?name=${chat.otherUser?.displayName}&background=6366f1&color=fff`} 
                                                    alt={chat.otherUser?.displayName}
                                                    className="size-full object-cover"
                                                />
                                            </div>
                                            <div className="flex-1 text-left">
                                                <div className="flex justify-between items-start mb-0.5">
                                                    <span className="text-sm font-medium text-slate-900 truncate">
                                                        {chat.otherUser?.displayName || chat.otherUser?.fullName}
                                                    </span>
                                                    {(chat.unreadCounts?.[user?.uid || ""] || 0) > 0 && (
                                                        <span className="size-5 bg-indigo-600 rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                                                            {chat.unreadCounts?.[user?.uid || ""]}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-slate-400 truncate line-clamp-1 font-light">
                                                    {chat.lastMessage || "No messages yet"}
                                                </p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className={`flex-1 flex flex-col bg-[#FDFDFF]/50 ${!selectedChat ? 'hidden md:flex items-center justify-center' : 'flex'}`}>
                        {selectedChat ? (
                            <>
                                <div className="h-20 bg-white border-b border-slate-50 flex items-center justify-between px-6 z-10 shadow-sm">
                                    <div className="flex items-center gap-4">
                                        <button 
                                            onClick={() => setSelectedChat(null)}
                                            className="md:hidden p-2 hover:bg-slate-50 rounded-lg text-slate-400"
                                        >
                                            <ArrowLeft className="size-5" />
                                        </button>
                                        <div className="size-11 rounded-[0.9rem] overflow-hidden bg-indigo-100">
                                            <img 
                                                src={selectedChat.otherUser?.photoURL || `https://ui-avatars.com/api/?name=${selectedChat.otherUser?.displayName}&background=6366f1&color=fff`} 
                                                alt={selectedChat.otherUser?.displayName}
                                                className="size-full object-cover"
                                            />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-medium text-slate-900">{selectedChat.otherUser?.displayName}</h3>
                                            <div className="flex items-center gap-1.5">
                                                <div className="size-1.5 bg-emerald-500 rounded-full" />
                                                <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">Active now</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                                        <MoreVertical className="size-5" />
                                    </button>
                                </div>

                                <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed opacity-80">
                                    {messages.map((msg) => {
                                        const isMe = msg.senderId === user?.uid;
                                        return (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                key={msg.id}
                                                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                                            >
                                                <div className={`max-w-[75%] px-5 py-3.5 rounded-[1.5rem] text-sm shadow-sm ${
                                                    isMe 
                                                    ? "bg-slate-900 text-white rounded-br-none" 
                                                    : "bg-white border border-slate-100 text-slate-700 rounded-bl-none"
                                                }`}>
                                                    <p className="leading-relaxed font-light">{msg.text}</p>
                                                    <span className={`block mt-1 text-[9px] font-medium uppercase tracking-widest ${isMe ? "text-white/40" : "text-slate-300"}`}>
                                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                    <div ref={scrollRef} />
                                </div>

                                <div className="p-6 bg-white border-t border-slate-50">
                                    <form onSubmit={handleSendMessage} className="flex items-center gap-4 group">
                                        <div className="flex-1 relative">
                                            <input
                                                type="text"
                                                value={newMessage}
                                                onChange={(e) => setNewMessage(e.target.value)}
                                                placeholder="Write a message to talent..."
                                                className="w-full h-14 pl-6 pr-6 bg-slate-50 border-transparent rounded-[1.25rem] text-sm outline-none focus:bg-white focus:ring-4 focus:ring-indigo-500/5 transition-all text-slate-900 border border-transparent focus:border-slate-100"
                                            />
                                        </div>
                                        <button 
                                            type="submit"
                                            disabled={!newMessage.trim() || sending}
                                            className="size-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[1.25rem] flex items-center justify-center transition-all shadow-xl shadow-indigo-200 disabled:opacity-50 disabled:shadow-none hover:scale-110 active:scale-95"
                                        >
                                            <Send className="size-5" />
                                        </button>
                                    </form>
                                </div>
                            </>
                        ) : (
                            <div className="text-center space-y-6 max-w-sm px-6">
                                <div className="size-24 bg-white shadow-2xl shadow-indigo-100 rounded-[2.5rem] flex items-center justify-center mx-auto text-indigo-100 relative overflow-hidden group">
                                    <div className="absolute inset-0 bg-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                    <MessageSquare className="size-10 relative z-10 group-hover:text-white transition-colors duration-500" />
                                </div>
                                <div className="space-y-2">
                                    <h2 className="text-xl font-medium text-slate-900 tracking-tight">Enterprise Messaging</h2>
                                    <p className="text-sm text-slate-400 font-light leading-relaxed">
                                        Select a conversation from the sidebar to coordinate with your active talent or hired professionals.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </PageTransition>
    );
};

export default Messages;
