import React, { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";
import { Copy, Gift, Wallet as WalletIcon, TicketPercent } from "lucide-react";

export default function Wallet() {
  const { api, user } = useApp();
  const [data, setData] = useState({ balance: 0, transactions: [], referral_code: "" });
  const [code, setCode] = useState("");
  const [coupons, setCoupons] = useState([]);

  const refresh = () => {
    api.get("/wallet").then(r=>setData(r.data)).catch(()=>{});
    api.get("/coupons").then(r=>setCoupons(r.data)).catch(()=>{});
  };
  useEffect(() => { if (user) refresh(); }, [user]);
  if (!user) return <div className="pt-32 container-x">Sign in required.</div>;

  const redeem = async () => {
    try { const r = await api.post("/wallet/redeem", { code }); toast.success(`+₹${r.data.credited} credited`); setCode(""); refresh(); }
    catch (e) { toast.error(e.response?.data?.detail || "Invalid code"); }
  };

  return (
    <div className="pt-32 pb-24 container-x">
      <div className="eyebrow">Rewards</div>
      <h1 className="font-display text-5xl mt-2">Wallet & referrals</h1>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-10">
        <div className="md:col-span-5 bg-[color:var(--forest)] text-white rounded-3xl p-8 relative overflow-hidden">
          <WalletIcon size={22} className="text-[color:var(--gold)]"/>
          <div className="text-[10px] tracking-[0.24em] uppercase text-white/60 mt-6">Available balance</div>
          <div className="font-display text-6xl mt-2">₹{data.balance.toLocaleString()}</div>
          <div className="mt-6 border-t border-white/10 pt-4">
            <div className="text-[10px] tracking-[0.24em] uppercase text-white/60">Your referral code</div>
            <div className="flex items-center justify-between mt-2">
              <div className="font-mono2 text-2xl">{data.referral_code}</div>
              <button data-testid="copy-ref" onClick={() => { navigator.clipboard.writeText(data.referral_code); toast.success("Copied"); }} className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center"><Copy size={14}/></button>
            </div>
            <div className="text-xs text-white/60 mt-2">Share to earn ₹200 for each friend who joins.</div>
          </div>
        </div>

        <div className="md:col-span-7 space-y-4">
          <div className="bg-white border border-gray-100 rounded-3xl p-6">
            <div className="flex items-center gap-2"><Gift size={16} className="text-[color:var(--sunrise)]"/><h3 className="font-display text-2xl">Redeem a code</h3></div>
            <div className="mt-3 flex gap-2">
              <input data-testid="redeem-input" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} placeholder="Enter friend's code" className="flex-1 bg-gray-50 rounded-xl px-4 py-3 text-sm outline-none border border-gray-200"/>
              <button data-testid="redeem-btn" onClick={redeem} className="btn-primary">Redeem</button>
            </div>
          </div>
          <div className="bg-white border border-gray-100 rounded-3xl p-6">
            <div className="flex items-center gap-2"><TicketPercent size={16} className="text-[color:var(--tea)]"/><h3 className="font-display text-2xl">Active coupons</h3></div>
            <div className="mt-3 space-y-2">
              {coupons.map(c => (
                <div key={c.id} className="flex items-center justify-between bg-[color:var(--subtle)] rounded-xl p-3">
                  <div>
                    <div className="font-mono2 text-lg">{c.code}</div>
                    <div className="text-xs text-[color:var(--ink2)]">{c.description}</div>
                  </div>
                  <div className="text-sm">
                    {c.percent_off ? `${c.percent_off}% off` : ""}{c.flat_off_inr ? `₹${c.flat_off_inr} off` : ""}
                  </div>
                </div>
              ))}
              {coupons.length === 0 && <div className="text-sm text-[color:var(--muted)]">No coupons available.</div>}
            </div>
          </div>
          <div className="bg-white border border-gray-100 rounded-3xl p-6">
            <h3 className="font-display text-2xl">Transactions</h3>
            <div className="mt-3 divide-y divide-gray-50">
              {data.transactions.map(t => (
                <div key={t.id} className="py-2 flex items-center justify-between text-sm">
                  <div><div className="capitalize">{t.kind.replace("_"," ")}</div><div className="text-xs text-[color:var(--muted)]">{new Date(t.created_at).toLocaleString()}</div></div>
                  <div className="font-mono2 text-[color:var(--tea)]">+ ₹{t.amount}</div>
                </div>
              ))}
              {data.transactions.length === 0 && <div className="text-sm text-[color:var(--muted)]">No transactions yet.</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
