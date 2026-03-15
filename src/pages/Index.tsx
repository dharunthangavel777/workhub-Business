import { PageTransition } from "@/components/PageTransition";
import { motion, AnimatePresence } from "framer-motion";
import {
    TrendingUp,
    ArrowUpRight,
    ArrowDownRight,
    LayoutGrid,
    Wallet,
    Award,
    Star,
    Activity as ActivityIcon,
    Building2,
    Shield,
    Users,
    Search as SearchIcon,
    MessageSquare,
    BarChart3
} from "lucide-react";
import { useDashboard } from "@/context/DashboardContext";
import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Link } from "react-router-dom";

const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05, delayChildren: 0.1 } },
};

const item = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const Index = () => {
    const { user, loading } = useDashboard();
    const [ownerStats, setOwnerStats] = useState({ jobs: 0, projects: 0 });
    const isOwner = user?.role === 'businessOwner' || user?.role === 'admin';

    useEffect(() => {
        if (!user?.uid || !isOwner) return;

        // Fetch real owner metrics
        const jobsQuery = query(collection(db, "jobs"), where("ownerId", "==", user.uid));
        const projectsQuery = query(collection(db, "projects"), where("ownerId", "==", user.uid));

        const unsubJobs = onSnapshot(jobsQuery, (s) => setOwnerStats(prev => ({ ...prev, jobs: s.size })));
        const unsubProjects = onSnapshot(projectsQuery, (s) => setOwnerStats(prev => ({ ...prev, projects: s.size })));

        return () => {
            unsubJobs();
            unsubProjects();
        };
    }, [user?.uid, isOwner]);



    if (loading) {
        return (
            <div className="min-h-screen bg-[#F8F9FE] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="size-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                    <p className="text-slate-400 font-light animate-pulse">Initializing Dashboard...</p>
                </div>
            </div>
        );
    }

    const stats = isOwner ? [
        {
            label: "Total Hires",
            value: (user?.totalEarnings > 0 ? "4" : "0"), // Qualitative placeholder if direct hire count missing
            change: "Operational",
            trendingUp: true,
            icon: <Users className="size-4 text-indigo-500" />
        },
        {
            label: "Jobs Posted",
            value: ownerStats.jobs.toString(),
            change: "Live",
            trendingUp: true,
            icon: <Building2 className="size-4 text-emerald-500" />
        },
        {
            label: "Active Projects",
            value: ownerStats.projects.toString(),
            change: "Managed",
            trendingUp: true,
            icon: <Award className="size-4 text-amber-500" />
        },
        {
            label: "Enterprise Rating",
            value: user?.rating?.toFixed(1) || '5.0',
            change: "Trusted",
            trendingUp: true,
            icon: <Star className="size-4 text-purple-500" />
        },
    ] : [
        {
            label: "Wallet Balance",
            value: `$${user?.walletBalance?.toLocaleString() || '0.00'}`,
            change: "+12.5%",
            trendingUp: true,
            icon: <Wallet className="size-4 text-indigo-500" />
        },
        {
            label: "Total Earnings",
            value: `$${user?.totalEarnings?.toLocaleString() || '0.00'}`,
            change: "+3",
            trendingUp: true,
            icon: <TrendingUp className="size-4 text-emerald-500" />
        },
        {
            label: "Completed Projects",
            value: user?.completedProjects?.toString() || '0',
            change: "-2.4%",
            trendingUp: false,
            icon: <Award className="size-4 text-amber-500" />
        },
        {
            label: "Average Rating",
            value: user?.rating?.toFixed(1) || '0.0',
            change: "+0.8%",
            trendingUp: true,
            icon: <Star className="size-4 text-purple-500" />
        },
    ];

    return (
        <PageTransition>
            <div className="min-h-screen bg-[#F8F9FE]">
                {/* Header / Hero Section */}
                <div className="bg-[#191B2D] text-white pt-24 pb-20 px-6 md:px-12 relative overflow-hidden">
                    <div className="absolute right-0 top-0 h-full w-1/3 opacity-5 pointer-events-none">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_white_1px,_transparent_1px)] bg-[length:20px_20px]" />
                    </div>

                    <div className="max-w-[1400px] mx-auto relative z-10">
                        <header>
                            <div className="flex items-center gap-4 mb-4">
                                {user?.photoURL ? (
                                    <img src={user.photoURL} alt={user.displayName} className="size-12 rounded-xl object-cover border-2 border-white/10" />
                                ) : (
                                    <div className="size-12 rounded-xl bg-indigo-600 flex items-center justify-center font-medium text-xl uppercase">
                                        {user?.displayName?.[0] || user?.email?.[0] || '?'}
                                    </div>
                                )}
                                <div>
                                    <h1 className="text-2xl md:text-3xl font-medium tracking-tight">
                                        Welcome, {user?.displayName || user?.email?.split('@')[0]}
                                    </h1>
                                    <p className="text-white/40 font-light text-sm">
                                        {user?.role === 'businessOwner' ? 'Business Enterprise Control Center' : 'Professional Workspace Console'}
                                    </p>
                                </div>
                            </div>
                        </header>
                    </div>
                </div>

                {/* Main Content */}
                <div className="max-w-[1400px] mx-auto px-6 md:px-12 -mt-8 pb-20 relative z-20 space-y-6">
                    {/* Enterprise Modules */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                        <Link to="/talents/discovery" className="group p-8 bg-white border border-slate-100 rounded-[32px] hover:shadow-2xl hover:shadow-indigo-500/10 transition-all">
                            <div className="size-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-110 transition-transform">
                                <SearchIcon className="size-6" />
                            </div>
                            <h3 className="text-xl font-medium text-slate-900 mb-2">Talent Discovery</h3>
                            <p className="text-slate-500 text-sm font-light">Find and recruit top-tier professionals for your upcoming ventures.</p>
                        </Link>

                        <Link to="/messages" className="group p-8 bg-white border border-slate-100 rounded-[32px] hover:shadow-2xl hover:shadow-emerald-500/10 transition-all">
                            <div className="size-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mb-6 group-hover:scale-110 transition-transform">
                                <MessageSquare className="size-6" />
                            </div>
                            <h3 className="text-xl font-medium text-slate-900 mb-2">Messaging Hub</h3>
                            <p className="text-slate-500 text-sm font-light">Real-time collaboration with your workforce and project partners.</p>
                        </Link>

                        <Link to="/analytics" className="group p-8 bg-white border border-slate-100 rounded-[32px] hover:shadow-2xl hover:shadow-amber-500/10 transition-all">
                            <div className="size-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 mb-6 group-hover:scale-110 transition-transform">
                                <BarChart3 className="size-6" />
                            </div>
                            <h3 className="text-xl font-medium text-slate-900 mb-2">Enterprise Analytics</h3>
                            <p className="text-slate-500 text-sm font-light">Gain deep insights into your business performance and ROI tracking.</p>
                        </Link>
                    </div>

                    {/* Stats Grid */}
                    <motion.div
                        variants={container}
                        initial="hidden"
                        animate="show"
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                    >
                        {stats.map((stat, i) => (
                            <motion.div key={i} variants={item}>
                                <div className="p-6 bg-white/80 backdrop-blur-md rounded-2xl border border-white/20 shadow-xl hover:shadow-2xl transition-all group">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-white transition-colors">
                                            {stat.icon}
                                        </div>
                                        <span className={`flex items-center gap-0.5 text-[10px] font-medium ${stat.trendingUp ? "text-emerald-500" : "text-rose-500"}`}>
                                            {stat.trendingUp ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                                            {stat.change}
                                        </span>
                                    </div>
                                    <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                                    <h3 className="text-2xl font-medium text-slate-900 tracking-tight">{stat.value}</h3>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* Dashboard Sections */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Middle Column */}
                        <div className="lg:col-span-8 space-y-6">
                            {isOwner ? (
                                <div className="space-y-6">
                                    {/* Company Identity - Only prominent on first login or if incomplete */}
                                    <div className={`p-8 bg-white rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group transition-all ${!user?.isFirstLogin && user?.ownerRequestData?.companyName ? "opacity-60 hover:opacity-100 max-h-48 overflow-y-hidden" : ""}`}>
                                        <div className="flex items-center justify-between mb-8">
                                            <div className="flex items-center gap-3">
                                                <div className="size-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                                                    <Building2 className="size-5 text-indigo-600" />
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-medium text-slate-900">Enterprise Registry</h3>
                                                    <p className="text-[10px] text-slate-400 font-light uppercase tracking-widest">Core organizational definitions</p>
                                                </div>
                                            </div>
                                            <div className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-medium uppercase tracking-widest border border-emerald-100">
                                                Verified Entity
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="p-6 bg-slate-50 rounded-2xl border border-transparent hover:border-indigo-100 transition-all">
                                                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mb-1 block">Legal Entity</label>
                                                <p className="text-sm font-medium text-slate-900 line-clamp-1">{user?.ownerRequestData?.companyName || "Personal Enterprise"}</p>
                                            </div>
                                            <div className="p-6 bg-slate-50 rounded-2xl border border-transparent hover:border-indigo-100 transition-all">
                                                <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mb-1 block">Market Sector</label>
                                                <p className="text-sm font-medium text-slate-900">{user?.ownerRequestData?.businessType || "Technology"}</p>
                                            </div>
                                        </div>

                                        {!user?.isFirstLogin && user?.ownerRequestData?.companyName && (
                                            <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white to-transparent pointer-events-none flex items-end justify-center pb-2">
                                                <p className="text-[9px] text-slate-300 font-medium uppercase tracking-[0.3em]">Operational Mode Active</p>
                                            </div>
                                        )}
                                    </div>

                                    {user?.isFirstLogin && (
                                        <div className="p-4 bg-indigo-600 rounded-xl text-white flex items-center justify-between shadow-xl shadow-indigo-100 animate-in fade-in slide-in-from-bottom-2 duration-500">
                                            <div className="flex items-center gap-3">
                                                <Shield className="size-5" />
                                                <p className="text-xs font-medium">Provisioning complete. Review and finalize company metadata.</p>
                                            </div>
                                            <button className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-[10px] font-medium uppercase tracking-widest transition-colors">
                                                Complete Setup
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="p-8 bg-white rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <TrendingUp className="size-24 text-indigo-50 shadow-inner translate-x-12 translate-y--12" />
                                    </div>
                                    <div className="flex items-center justify-between mb-8 relative z-10">
                                        <div className="flex items-center gap-3">
                                            <div className="size-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                                                <ActivityIcon className="size-5 text-indigo-600" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-medium text-slate-900">Capital Performance</h3>
                                                <p className="text-[10px] text-slate-400 font-light uppercase tracking-widest">Financial analytics over time</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="size-2 bg-emerald-500 rounded-full animate-pulse" />
                                            <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">Live Data</span>
                                        </div>
                                    </div>
                                    <div className="h-[280px] w-full bg-slate-50 rounded-2xl relative flex items-center justify-center border border-dashed border-slate-200 group-hover:bg-white transition-colors overflow-hidden">
                                        <p className="text-slate-300 font-medium text-[10px] uppercase tracking-[0.3em] italic relative z-10">Performance visualization system active</p>
                                        <div className="absolute bottom-6 left-6 right-6 h-40 flex items-end gap-2 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
                                            {Array.from({ length: 24 }).map((_, i) => (
                                                <div key={i} className="flex-1 bg-indigo-600 rounded-t-lg transition-all duration-700" style={{ height: `${20 + Math.random() * 80}%`, transitionDelay: `${i * 30}ms` }} />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}


                        </div>


                    </div>
                </div>
            </div>
        </PageTransition>
    );
};

export default Index;
