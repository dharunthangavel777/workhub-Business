import { useState, useEffect } from "react";
import { Search, MapPin, Star, ShieldCheck, Filter, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, limit } from "firebase/firestore";
import type { User } from "@/types/user";
import { PageTransition } from "@/components/PageTransition";
import { Skeleton } from "@/components/ui/skeleton";

const TalentDiscovery = () => {
    const [talents, setTalents] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const categories = ["All", "Technology", "Design", "Marketing", "Writing", "Video", "Others"];

    useEffect(() => {
        const fetchTalents = async () => {
            setLoading(true);
            try {
                const q = query(
                    collection(db, "users"),
                    where("role", "==", "worker"),
                    limit(40)
                );
                const snapshot = await getDocs(q);
                const talentData = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as User));
                setTalents(talentData);
            } catch (err) {
                console.error("Error fetching talents:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchTalents();
    }, []);

    const filteredTalents = talents.filter(t => {
        const matchesSearch = (t.displayName || t.fullName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                             (t.jobCategory || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                             (t.skills || []).some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
        
        const matchesCategory = selectedCategory === "All" || t.jobCategory === selectedCategory;
        
        return matchesSearch && matchesCategory;
    });

    return (
        <PageTransition>
            <div className="min-h-screen bg-[#FDFDFF] py-24 md:py-32">
                <div className="max-w-[1400px] mx-auto px-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                        <div>
                            <h1 className="text-3xl font-medium text-slate-900 tracking-tight mb-2">Talent Discovery</h1>
                            <p className="text-slate-500 font-light">Find and connect with top-tier professionals for your next project.</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                                <input
                                    type="text"
                                    placeholder="Search by skill, name, or role..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="h-12 pl-12 pr-6 rounded-2xl bg-white border border-slate-100 shadow-sm focus:ring-4 focus:ring-indigo-500/5 outline-none transition-all w-full md:w-[320px]"
                                />
                            </div>
                            <button 
                                onClick={() => setIsFilterOpen(!isFilterOpen)}
                                className={`h-12 w-12 flex items-center justify-center rounded-2xl border transition-all ${isFilterOpen ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-100 text-slate-600 hover:border-slate-200'}`}
                            >
                                <Filter className="size-5" />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 overflow-x-auto pb-8 no-scrollbar">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-6 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                                    selectedCategory === cat 
                                    ? "bg-[#191B2D] text-white shadow-lg shadow-indigo-100" 
                                    : "bg-white text-slate-500 border border-slate-100 hover:border-slate-200"
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                                <div key={i} className="p-6 bg-white border border-slate-100 rounded-[32px] space-y-4">
                                    <Skeleton className="size-20 rounded-2xl mx-auto" />
                                    <Skeleton className="h-6 w-32 mx-auto" />
                                    <Skeleton className="h-4 w-48 mx-auto" />
                                    <div className="flex gap-2 justify-center">
                                        <Skeleton className="h-4 w-12" />
                                        <Skeleton className="h-4 w-12" />
                                    </div>
                                    <Skeleton className="h-10 w-full rounded-xl" />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            <AnimatePresence mode="popLayout">
                                {filteredTalents.map((talent) => (
                                    <motion.div
                                        layout
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        key={talent.uid}
                                        className="p-6 bg-white border border-slate-100 rounded-[32px] shadow-sm hover:shadow-2xl hover:shadow-indigo-500/5 transition-all group relative overflow-hidden flex flex-col items-center text-center"
                                    >
                                        <div className="absolute top-4 right-4">
                                            {talent.isVerified && (
                                                <div className="size-8 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600" title="Verified Expert">
                                                    <ShieldCheck className="size-4" />
                                                </div>
                                            )}
                                        </div>

                                        <div className="size-24 rounded-[1.75rem] overflow-hidden mb-6 ring-4 ring-slate-50 group-hover:ring-indigo-50 transition-all duration-500 rotate-3 group-hover:rotate-0">
                                            <img 
                                                src={talent.photoURL || `https://ui-avatars.com/api/?name=${talent.displayName}&background=6366f1&color=fff`} 
                                                alt={talent.displayName}
                                                className="size-full object-cover"
                                            />
                                        </div>

                                        <div className="space-y-1 mb-4">
                                            <h3 className="font-medium text-slate-900 line-clamp-1">{talent.fullName || talent.displayName}</h3>
                                            <p className="text-[10px] uppercase tracking-widest text-indigo-600 font-bold">{talent.jobCategory || "Professional"}</p>
                                        </div>

                                        <div className="flex items-center gap-4 text-xs text-slate-400 mb-6">
                                            <div className="flex items-center gap-1">
                                                <Star className="size-3 text-amber-500 fill-amber-500" />
                                                <span className="font-semibold text-slate-600">{talent.rating?.toFixed(1) || "5.0"}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <MapPin className="size-3" />
                                                <span>{talent.location || "Remote"}</span>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap justify-center gap-1.5 mb-8">
                                            {(talent.skills || []).slice(0, 3).map(skill => (
                                                <span key={skill} className="px-2.5 py-1 bg-slate-50 border border-slate-100 rounded-lg text-[9px] font-medium text-slate-500">
                                                    {skill}
                                                </span>
                                            ))}
                                            {talent.skills && talent.skills.length > 3 && (
                                                <span className="px-2.5 py-1 bg-slate-50 border border-slate-100 rounded-lg text-[9px] font-medium text-slate-500">
                                                    +{talent.skills.length - 3}
                                                </span>
                                            )}
                                        </div>

                                        <div className="w-full mt-auto pt-4 flex gap-2">
                                            <Link 
                                                to={`/talents/profile/${talent.uid}`}
                                                className="flex-1 h-11 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-all shadow-lg shadow-slate-200"
                                            >
                                                View Profile
                                            </Link>
                                            <Link 
                                                to="/messages"
                                                className="size-11 flex items-center justify-center border border-slate-100 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-indigo-600 transition-all"
                                                title="Direct Message"
                                            >
                                                <Users className="size-4" />
                                            </Link>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {filteredTalents.length === 0 && (
                                <div className="col-span-full py-20 text-center space-y-4">
                                    <div className="size-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                                        <Users className="size-10" />
                                    </div>
                                    <h3 className="text-lg font-medium text-slate-900">No Talent Found</h3>
                                    <p className="text-slate-400 font-light">Try adjusting your filters or search query to find more professionals.</p>
                                    <button 
                                        onClick={() => { setSearchQuery(""); setSelectedCategory("All"); }}
                                        className="text-indigo-600 font-medium text-sm hover:underline"
                                    >
                                        Clear all filters
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </PageTransition>
    );
};

export default TalentDiscovery;
