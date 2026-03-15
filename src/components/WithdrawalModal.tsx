import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Landmark, CreditCard } from "lucide-react";

interface WithdrawalModalProps {
    isOpen: boolean;
    onClose: () => void;
    balance: number;
}

export const WithdrawalModal = ({ isOpen, onClose, balance }: WithdrawalModalProps) => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [amount, setAmount] = useState("");
    const [paymentMethod, setPaymentMethod] = useState<'bank' | 'upi'>('bank');
    const [bankDetails, setBankDetails] = useState({
        name: "",
        accountNumber: "",
        ifsc: ""
    });
    const [upiId, setUpiId] = useState("");

    const handleWithdrawal = async () => {
        if (!amount || parseFloat(amount) < 50) {
            toast.error("Minimum withdrawal amount is ₹50");
            return;
        }

        if (parseFloat(amount) > balance) {
            toast.error("Insufficient balance");
            return;
        }

        if (paymentMethod === 'bank') {
            if (!bankDetails.name || !bankDetails.accountNumber || !bankDetails.ifsc) {
                toast.error("Please fill all bank details");
                return;
            }
        } else {
            if (!upiId || !upiId.includes('@')) {
                toast.error("Please enter a valid UPI ID");
                return;
            }
        }

        setLoading(true);
        try {
            const token = await user?.getIdToken();
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/v3/payouts/withdraw`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    userId: user?.uid,
                    amount: parseFloat(amount),
                    paymentMethod,
                    ...(paymentMethod === 'bank' ? bankDetails : { upiId })
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Withdrawal failed");
            }

            toast.success("Withdrawal request submitted successfully!");
            onClose();
        } catch (error: any) {
            console.error("Withdrawal Error:", error);
            toast.error(error.message || "Failed to submit withdrawal request");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[450px] p-0 overflow-hidden rounded-[32px] border-none shadow-2xl">
                <div className="bg-[#191B2D] p-8 text-white relative overflow-hidden">
                    <div className="relative z-10">
                        <DialogTitle className="text-2xl font-medium mb-1">Withdraw Funds</DialogTitle>
                        <DialogDescription className="text-white/60 font-light">
                            Available Balance: <span className="text-white font-medium">₹{balance.toLocaleString()}</span>
                        </DialogDescription>
                    </div>
                    {/* Abstract background element */}
                    <div className="absolute -top-12 -right-12 size-48 bg-indigo-500/10 rounded-full blur-3xl" />
                </div>

                <div className="p-8 space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="amount" className="text-xs font-medium text-slate-400 uppercase tracking-widest">Amount to Withdraw</Label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₹</span>
                            <Input
                                id="amount"
                                type="number"
                                placeholder="Min. 50"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="pl-8 h-12 bg-slate-50 border-slate-100 rounded-2xl focus-visible:ring-indigo-100 transition-all font-medium"
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <Label className="text-xs font-medium text-slate-400 uppercase tracking-widest">Payment Method</Label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setPaymentMethod('bank')}
                                className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${
                                    paymentMethod === 'bank' 
                                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                                    : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                                }`}
                            >
                                <Landmark className="size-6" />
                                <span className="text-xs font-medium">Bank Transfer</span>
                            </button>
                            <button
                                onClick={() => setPaymentMethod('upi')}
                                className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${
                                    paymentMethod === 'upi' 
                                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                                    : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                                }`}
                            >
                                <CreditCard className="size-6" />
                                <span className="text-xs font-medium">UPI ID</span>
                            </button>
                        </div>
                    </div>

                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                        {paymentMethod === 'bank' ? (
                            <>
                                <div className="space-y-1.5">
                                    <Label className="text-[10px] text-slate-400 font-medium">Account Holder Name</Label>
                                    <Input
                                        placeholder="Full name as per bank"
                                        className="h-11 bg-slate-50 border-slate-100 rounded-xl"
                                        value={bankDetails.name}
                                        onChange={(e) => setBankDetails({ ...bankDetails, name: e.target.value })}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] text-slate-400 font-medium">Account Number</Label>
                                        <Input
                                            placeholder="XXXX XXXX XXXX"
                                            className="h-11 bg-slate-50 border-slate-100 rounded-xl"
                                            value={bankDetails.accountNumber}
                                            onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-[10px] text-slate-400 font-medium">IFSC Code</Label>
                                        <Input
                                            placeholder="SBIN000XXXX"
                                            className="h-11 bg-slate-50 border-slate-100 rounded-xl uppercase"
                                            value={bankDetails.ifsc}
                                            onChange={(e) => setBankDetails({ ...bankDetails, ifsc: e.target.value.toUpperCase() })}
                                        />
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="space-y-1.5">
                                <Label className="text-[10px] text-slate-400 font-medium">UPI ID</Label>
                                <Input
                                    placeholder="yourname@bank"
                                    className="h-11 bg-slate-50 border-slate-100 rounded-xl"
                                    value={upiId}
                                    onChange={(e) => setUpiId(e.target.value)}
                                />
                            </div>
                        )}
                    </div>

                    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                        <p className="text-[11px] text-amber-800 leading-relaxed font-medium">
                            Withdrawals take 3-5 business days to process. Please ensure all details are correct.
                        </p>
                    </div>
                </div>

                <DialogFooter className="p-8 pt-0">
                    <Button
                        disabled={loading}
                        onClick={handleWithdrawal}
                        className="w-full h-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-medium shadow-xl shadow-indigo-600/20 transition-all text-base"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                Processing Request
                            </>
                        ) : (
                            "Confirm Withdrawal"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
