import React, { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";
import { CheckCircle2, XCircle, Clock, ExternalLink, ShieldCheck, Send, Landmark } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

const StatusPill = ({ status }) => {
  const map = {
    pending:  { c: "bg-amber-100 text-amber-700", i: <Clock size={11}/> },
    approved: { c: "bg-green-100 text-green-700", i: <CheckCircle2 size={11}/> },
    rejected: { c: "bg-red-100 text-red-600",     i: <XCircle size={11}/> },
    paid:     { c: "bg-green-100 text-green-700", i: <CheckCircle2 size={11}/> },
  };
  const v = map[status] || { c: "bg-gray-100 text-gray-700", i: null };
  return <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${v.c}`}>{v.i} {status}</span>;
};

export default function AdminReview() {
  const { api, user } = useApp();
  const [kyc, setKyc] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [filter, setFilter] = useState("pending");

  const refresh = () => {
    api.get("/admin/kyc").then(r=>setKyc(r.data)).catch(()=>{});
    api.get("/admin/payouts").then(r=>setPayouts(r.data)).catch(()=>{});
  };
  useEffect(() => { if (user?.role === "admin") refresh(); }, [user]);
  if (!user) return <div className="pt-32 container-x">Sign in required.</div>;
  if (user.role !== "admin") return <div className="pt-32 container-x">Admin only.</div>;

  const approve = async (id) => { try { await api.post(`/admin/kyc/${id}/approve`); toast.success("KYC approved"); refresh(); } catch { toast.error("Failed"); } };
  const reject  = async (id) => { try { await api.post(`/admin/kyc/${id}/reject`);  toast.success("KYC rejected"); refresh(); } catch { toast.error("Failed"); } };
  const markPaid = async (id) => { try { await api.post(`/admin/payouts/${id}/mark-paid`); toast.success("Payout marked paid"); refresh(); } catch { toast.error("Failed"); } };

  const filteredKyc = filter === "all" ? kyc : kyc.filter(d => d.status === filter);
  const kycCounts = {
    pending: kyc.filter(d=>d.status==="pending").length,
    approved: kyc.filter(d=>d.status==="approved").length,
    rejected: kyc.filter(d=>d.status==="rejected").length,
  };
  const payoutPending = payouts.filter(p => p.status === "pending");
  const payoutPaid = payouts.filter(p => p.status === "paid");
  const totalPending = payoutPending.reduce((s,p)=>s+(p.amount||0), 0);

  return (
    <div className="pt-32 pb-24 container-x">
      <div className="eyebrow">Operations · Review</div>
      <h1 className="font-display text-5xl mt-2">KYC & Payout review</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        {[
          { icon: Clock, l: "KYC pending", v: kycCounts.pending, testid: "stat-kyc-pending" },
          { icon: ShieldCheck, l: "KYC approved", v: kycCounts.approved, testid: "stat-kyc-approved" },
          { icon: Send, l: "Payouts pending", v: `₹${totalPending.toLocaleString()}`, testid: "stat-payout-pending" },
          { icon: Landmark, l: "Payouts paid", v: payoutPaid.length, testid: "stat-payout-paid" },
        ].map((s,i)=>(
          <div key={i} data-testid={s.testid} className="bg-white border border-gray-200 rounded-xl p-6">
            <s.icon className="text-[color:var(--tea)]" size={18}/>
            <div className="text-[10px] tracking-[0.24em] uppercase text-[color:var(--muted)] mt-3">{s.l}</div>
            <div className="font-display text-3xl mt-1">{s.v}</div>
          </div>
        ))}
      </div>

      <Tabs defaultValue="kyc" className="mt-10">
        <TabsList>
          <TabsTrigger value="kyc" data-testid="tab-kyc">KYC requests</TabsTrigger>
          <TabsTrigger value="payouts" data-testid="tab-payouts">Payouts</TabsTrigger>
        </TabsList>

        <TabsContent value="kyc" className="mt-6">
          <div className="flex gap-2 mb-4">
            {["pending","approved","rejected","all"].map(f=>(
              <button key={f} data-testid={`kyc-filter-${f}`} onClick={()=>setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs capitalize ${filter===f ? "bg-[color:var(--forest)] text-white" : "bg-white border border-gray-200"}`}>
                {f} {f !== "all" ? `· ${kycCounts[f] || 0}` : ""}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredKyc.length === 0 && <div className="text-sm text-[color:var(--muted)]">No records.</div>}
            {filteredKyc.map(d => (
              <div key={d.id} data-testid={`kyc-item-${d.id}`} className="bg-white border border-gray-100 rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-medium">{d.driver_name}</div>
                    <div className="text-xs text-[color:var(--muted)] mt-0.5 capitalize">{d.doc_type.replace("_"," ")} · {new Date(d.created_at).toLocaleDateString()}</div>
                  </div>
                  <StatusPill status={d.status}/>
                </div>
                {d.file_url && (
                  <a href={d.file_url} target="_blank" rel="noreferrer" data-testid={`kyc-view-${d.id}`} className="mt-3 inline-flex items-center gap-1 text-sm text-[color:var(--tea)] hover:underline">
                    View document <ExternalLink size={12}/>
                  </a>
                )}
                {d.status === "pending" && (
                  <div className="flex gap-2 mt-4">
                    <button data-testid={`kyc-approve-${d.id}`} onClick={()=>approve(d.id)} className="btn-primary text-xs px-3 py-1 flex-1 justify-center"><CheckCircle2 size={12}/> Approve</button>
                    <button data-testid={`kyc-reject-${d.id}`} onClick={()=>reject(d.id)} className="btn-outline text-xs px-3 py-1 flex-1 justify-center text-red-600 border-red-200 hover:bg-red-50"><XCircle size={12}/> Reject</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="payouts" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {payouts.length === 0 && <div className="text-sm text-[color:var(--muted)]">No payout requests.</div>}
            {payouts.map(p => (
              <div key={p.id} data-testid={`payout-item-${p.id}`} className="bg-white border border-gray-100 rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-medium">{p.driver_name}</div>
                    <div className="text-xs text-[color:var(--muted)] mt-0.5">Requested {new Date(p.created_at).toLocaleDateString()}</div>
                    {p.note && <div className="text-xs text-[color:var(--ink2)] mt-1 italic">"{p.note}"</div>}
                  </div>
                  <StatusPill status={p.status}/>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="font-mono2 text-2xl">₹{p.amount.toLocaleString()}</div>
                  {p.status === "pending" && (
                    <button data-testid={`payout-pay-${p.id}`} onClick={()=>markPaid(p.id)} className="btn-primary text-xs px-3 py-1"><CheckCircle2 size={12}/> Mark paid</button>
                  )}
                  {p.status === "paid" && <span className="text-xs text-[color:var(--muted)]">Paid {new Date(p.paid_at || p.created_at).toLocaleDateString()}</span>}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
