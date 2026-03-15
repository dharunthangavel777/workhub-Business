import { X, Star, CheckCircle2 } from "lucide-react";

interface Bid {
    id: string;
    name: string;
    expert: string;
    bid: string;
    rating: number;
    avatar: string;
    tags: string[];
    status: string;
    proposal?: string;
    deliveryTime?: string;
    suggestedMilestones?: any[];
}

interface BidComparisonViewProps {
    bids: Bid[];
    onClose: () => void;
    onHire: (userId: string) => void;
}

export const BidComparisonView = ({ bids, onClose, onHire }: BidComparisonViewProps) => {
    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-8 bg-black/60 backdrop-blur-md">
            <div className="bg-white rounded-[40px] w-full max-w-6xl h-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-in zoom-in duration-300">
                {/* Header */}
                <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-white sticky top-0 z-10">
                    <div>
                        <h2 className="text-2xl font-medium text-slate-900">Compare Bids</h2>
                        <p className="text-sm text-slate-400 font-light mt-1">Side-by-side comparison of specialist proposals.</p>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-3 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-full transition-colors"
                    >
                        <X className="size-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-x-auto overflow-y-auto">
                    <div className="grid grid-cols-[200px_repeat(auto-fit,minmax(300px,1fr))] min-w-[1000px]">
                        {/* Metrics Sidebar */}
                        <div className="bg-slate-50/50 p-8 space-y-24 pt-48 border-r border-slate-100">
                            <div className="space-y-1">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pricing</p>
                                <p className="text-xs text-slate-500 font-light">Proposed total budget</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Timeline</p>
                                <p className="text-xs text-slate-500 font-light">Estimation for delivery</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Experience</p>
                                <p className="text-xs text-slate-500 font-light">Platform rating & skills</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Milestones</p>
                                <p className="text-xs text-slate-500 font-light">Breakdown of work</p>
                            </div>
                        </div>

                        {/* Bid Columns */}
                        {bids.map((bid) => (
                            <div key={bid.id} className="p-8 border-r border-slate-50 space-y-12">
                                {/* Expert Info */}
                                <div className="text-center space-y-4">
                                    <div className="size-20 rounded-[28px] bg-slate-900 flex items-center justify-center text-xl font-medium text-white shadow-xl mx-auto ring-4 ring-slate-50">
                                        {bid.avatar}
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-lg font-medium text-slate-900">{bid.name}</h3>
                                        <p className="text-[11px] text-indigo-500 font-bold uppercase tracking-wider">{bid.expert}</p>
                                    </div>
                                </div>

                                {/* Price Metric */}
                                <div className="text-center p-6 bg-emerald-50/50 rounded-3xl border border-emerald-100">
                                    <p className="text-2xl font-bold text-emerald-600">{bid.bid}</p>
                                    <p className="text-[10px] text-emerald-400 font-medium uppercase tracking-widest mt-1">Total Fixed Price</p>
                                </div>

                                {/* Timeline Metric */}
                                <div className="text-center p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100">
                                    <p className="text-xl font-bold text-indigo-600">{bid.deliveryTime || 'TBD'}</p>
                                    <p className="text-[10px] text-indigo-400 font-medium uppercase tracking-widest mt-1">Delivery Timeframe</p>
                                </div>

                                {/* Experience & Skills */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-center gap-1.5 text-amber-500">
                                        <Star className="size-4 fill-current" />
                                        <span className="text-sm font-bold">{bid.rating}</span>
                                        <span className="text-slate-300 text-xs font-light ml-1">Rating</span>
                                    </div>
                                    <div className="flex flex-wrap justify-center gap-2">
                                        {bid.tags.slice(0, 4).map(t => (
                                            <span key={t} className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-medium uppercase">{t}</span>
                                        ))}
                                    </div>
                                </div>

                                {/* Milestones Summary */}
                                <div className="space-y-3">
                                    {bid.suggestedMilestones && bid.suggestedMilestones.length > 0 ? (
                                        <div className="space-y-2">
                                            {bid.suggestedMilestones.map((ms: any, i: number) => (
                                                <div key={i} className="flex items-center justify-between text-xs p-2 bg-slate-50/50 rounded-lg">
                                                    <span className="text-slate-500 truncate mr-2">{ms.title}</span>
                                                    <span className="font-bold text-emerald-600 shrink-0">₹{ms.amount}</span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-4 text-slate-300 text-xs italic">
                                            No milestones proposed
                                        </div>
                                    )}
                                </div>

                                {/* Selection Button */}
                                <button 
                                    onClick={() => onHire(bid.id)}
                                    className="w-full h-14 bg-slate-900 text-white rounded-2xl text-sm font-medium hover:bg-emerald-600 transition-all shadow-xl shadow-slate-900/10 flex items-center justify-center gap-2"
                                >
                                    Select & Hire Expert
                                    <CheckCircle2 className="size-4" />
                                </button>
                            </div>
                        ))}

                        {/* Fill empty space if fewer than 3 bids */}
                        {bids.length < 3 && Array.from({ length: 3 - bids.length }).map((_, i) => (
                            <div key={`empty-${i}`} className="p-8 border-r border-slate-50 flex items-center justify-center opacity-10">
                                <div className="text-center space-y-4">
                                    <div className="size-20 rounded-[28px] bg-slate-200 mx-auto" />
                                    <div className="h-4 w-32 bg-slate-200 mx-auto rounded" />
                                    <div className="h-3 w-24 bg-slate-200 mx-auto rounded" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer Disclaimer */}
                <div className="p-6 bg-slate-50 text-center border-t border-slate-100">
                    <p className="text-[10px] text-slate-400 font-light uppercase tracking-widest">
                        Comparing based on freelancer-submitted data. Check full portfolios for best results.
                    </p>
                </div>
            </div>
        </div>
    );
};
