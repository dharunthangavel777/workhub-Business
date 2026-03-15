import { TrendingUp, Users, DollarSign, ArrowUpRight, ArrowDownRight, Activity, Calendar, Download } from "lucide-react";
import { PageTransition } from "@/components/PageTransition";
import { motion } from "framer-motion";

const EnterpriseAnalytics = () => {
    const stats = [
        { label: "Total Spend", value: "$12,450.00", change: "+12.5%", trendingUp: true, icon: <DollarSign className="size-5 text-indigo-600" /> },
        { label: "Active Talent", value: "24", change: "+4", trendingUp: true, icon: <Users className="size-5 text-emerald-600" /> },
        { label: "Completion Rate", value: "98.2%", change: "+0.5%", trendingUp: true, icon: <Activity className="size-5 text-amber-600" /> },
        { label: "Avg. ROI", value: "3.4x", change: "-0.2%", trendingUp: false, icon: <TrendingUp className="size-5 text-purple-600" /> },
    ];

    return (
        <PageTransition>
            <div className="min-h-screen bg-[#FDFDFF] py-24 md:py-32">
                <div className="max-w-[1400px] mx-auto px-6">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                        <div>
                            <h1 className="text-3xl font-medium text-slate-900 tracking-tight mb-2">Enterprise Analytics</h1>
                            <p className="text-slate-500 font-light">Comprehensive insights into your business growth and operational efficiency.</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="h-12 px-6 flex items-center gap-2 bg-white border border-slate-100 rounded-2xl text-slate-600 text-xs font-medium hover:bg-slate-50 transition-all">
                                <Calendar className="size-4" />
                                Last 30 Days
                            </button>
                            <button className="h-12 px-6 flex items-center gap-2 bg-[#191B2D] text-white rounded-2xl text-xs font-medium hover:opacity-90 transition-all shadow-xl shadow-indigo-100">
                                <Download className="size-4" />
                                Export Report
                            </button>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                        {stats.map((stat, i) => (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                key={stat.label}
                                className="p-8 bg-white border border-slate-100 rounded-[32px] shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all group"
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className="size-12 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                        {stat.icon}
                                    </div>
                                    <div className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${stat.trendingUp ? 'text-emerald-500' : 'text-rose-500'}`}>
                                        {stat.trendingUp ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                                        {stat.change}
                                    </div>
                                </div>
                                <h3 className="text-slate-400 text-xs font-medium uppercase tracking-widest mb-1">{stat.label}</h3>
                                <p className="text-3xl font-medium text-slate-900">{stat.value}</p>
                            </motion.div>
                        ))}
                    </div>

                    {/* Charts Preview Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
                        {/* Financial Performance */}
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="lg:col-span-2 p-8 bg-white border border-slate-100 rounded-[40px] shadow-sm"
                        >
                            <div className="flex justify-between items-center mb-10">
                                <div>
                                    <h3 className="text-lg font-medium text-slate-900">Financial Growth</h3>
                                    <p className="text-xs text-slate-400 font-light">Net spend vs. platform ROI over time</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        <div className="size-2 bg-indigo-600 rounded-full" />
                                        <span className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">Gross Spend</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="size-2 bg-emerald-400 rounded-full" />
                                        <span className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">Net Profit</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="relative h-[320px] w-full bg-slate-50/50 rounded-[2rem] overflow-hidden flex items-end px-6 pb-6 gap-4 border border-dashed border-slate-100">
                                {[60, 45, 75, 50, 90, 65, 85, 40, 70, 55, 95, 80].map((h, i) => (
                                    <div key={i} className="flex-1 flex flex-col justify-end gap-1 group">
                                        <motion.div 
                                            initial={{ height: 0 }}
                                            animate={{ height: `${h}%` }}
                                            transition={{ delay: 0.5 + (i * 0.05), duration: 1, ease: "easeOut" }}
                                            className="w-full bg-indigo-600/10 group-hover:bg-indigo-600/20 rounded-t-lg transition-colors relative"
                                        >
                                            <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-600 rounded-full scale-y-50" />
                                        </motion.div>
                                        <div className="h-1 bg-slate-100 rounded-full" />
                                    </div>
                                ))}
                                <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[1px]">
                                    <p className="text-[10px] text-slate-400 font-medium tracking-widest uppercase bg-white px-4 py-2 rounded-full border border-slate-100 shadow-sm">
                                        Interactive visualization syncing...
                                    </p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Distribution */}
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="p-8 bg-[#191B2D] text-white rounded-[40px] shadow-xl shadow-indigo-100 flex flex-col justify-between"
                        >
                            <div>
                                <h3 className="text-lg font-medium mb-1">Talent Distribution</h3>
                                <p className="text-xs text-white/40 font-light mb-10">Department-wise active workforce</p>
                                
                                <div className="space-y-6">
                                    {[
                                        { label: "Engineering", percent: 45, color: "bg-indigo-400" },
                                        { label: "Design", percent: 30, color: "bg-emerald-400" },
                                        { label: "Marketing", percent: 15, color: "bg-amber-400" },
                                        { label: "Support", percent: 10, color: "bg-rose-400" },
                                    ].map((dept) => (
                                        <div key={dept.label} className="space-y-2">
                                            <div className="flex justify-between text-[10px] font-medium uppercase tracking-widest">
                                                <span>{dept.label}</span>
                                                <span className="text-white/40">{dept.percent}%</span>
                                            </div>
                                            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                <motion.div 
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${dept.percent}%` }}
                                                    transition={{ delay: 1, duration: 1.5 }}
                                                    className={`h-full ${dept.color}`} 
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <button className="w-full h-14 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-xs font-medium transition-all flex items-center justify-center gap-2 mt-12">
                                <Activity className="size-4" />
                                Advanced Breakdown
                            </button>
                        </motion.div>
                    </div>

                    <div className="p-8 bg-white border border-slate-100 rounded-[40px] shadow-sm overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-8">
                           <Activity className="size-24 text-slate-50 rotate-12" />
                        </div>
                        <div className="relative z-10">
                            <h3 className="text-lg font-medium text-slate-900 mb-2">Operational Health</h3>
                            <p className="text-sm text-slate-400 font-light mb-8 max-w-xl text-balance">
                                Platform systems are running optimally. Your average job-to-hire turnaround is <span className="text-indigo-600 font-medium">1.4 days</span>, which is 30% faster than typical enterprise benchmarks.
                            </p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                                <div className="flex flex-col gap-1">
                                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">System Uptime</span>
                                    <span className="text-xl font-medium text-slate-900">99.98%</span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Payment Velocity</span>
                                    <span className="text-xl font-medium text-slate-900">Instant</span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Risk Score</span>
                                    <span className="text-xl font-medium text-emerald-500">Minimal</span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">Active Requests</span>
                                    <span className="text-xl font-medium text-slate-900">03</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </PageTransition>
    );
};

export default EnterpriseAnalytics;
