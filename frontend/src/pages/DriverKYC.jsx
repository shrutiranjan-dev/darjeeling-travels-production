import React, { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";
import { Upload, CheckCircle2, XCircle, Clock, Landmark, Wallet, Send } from "lucide-react";

const DOC_TYPES = [
  { key: "license", label: "Driving License" },
  { key: "aadhaar", label: "Aadhaar Card" },
  { key: "vehicle_rc", label: "Vehicle RC" },
  { key: "insurance", label: "Insurance" },
  { key: "pan", label: "PAN Card" },
];

export default function DriverKYC() {
  const { api, user, API, token } = useApp();
  const [docs, setDocs] = useState([]);
  const [earn, setEarn] = useState(null);
  const [bank, setBank] = useState({ account_holder: "", account_number: "", ifsc: "", bank_name: "", upi_id: "" });
  const [amount, setAmount] = useState(0);

  const refresh = () => {
    api.get("/driver/kyc/mine").then(r=>setDocs(r.data)).catch(()=>{});
    api.get("/driver/earnings").then(r=>{ setEarn(r.data); if (r.data.bank_details) setBank(r.data.bank_details); }).catch(()=>{});
  };
  useEffect(() => { if (user?.role === "driver") refresh(); }, [user]);
  if (!user) return <div className="pt-32 container-x">Sign in required.</div>;
  if (user.role !== "driver") return <div className="pt-32 container-x">Driver only.</div>;

  const uploadDoc = async (docType, file) => {
    const fd = new FormData(); fd.append("file", file);
    const r = await fetch(`${API}/upload`, { method: "POST", body: fd, headers: { Authorization: `Bearer ${token}` } });
    const j = await r.json();
    await api.post("/driver/kyc", { doc_type: docType, file_url: `${API}${j.url.replace("/api","")}`, file_path: j.path });
    toast.success("Document uploaded — awaiting review");
    refresh();
  };

  const saveBank = async () => { await api.post("/driver/bank", bank); toast.success("Bank details saved"); refresh(); };
  const requestPayout = async () => {
    try { await api.post("/driver/payout", { amount: +amount }); toast.success("Payout requested"); setAmount(0); refresh(); }
    catch (e) { toast.error(e.response?.data?.detail || "Failed"); }
  };

  return (
    <div className="pt-32 pb-24 container-x">
      <div className="eyebrow">Driver profile</div>
      <h1 className="font-display text-5xl mt-2">KYC & Payouts</h1>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-10">
        <div className="md:col-span-7">
          <div className="bg-white border border-gray-100 rounded-3xl p-6 md:p-8">
            <h2 className="font-display text-3xl">Documents</h2>
            <p className="text-sm text-[color:var(--ink2)] mt-1">Upload clear photos or PDFs. Approval usually within 24h.</p>
            <div className="mt-6 space-y-3">
              {DOC_TYPES.map(dt => {
                const existing = docs.find(d => d.doc_type === dt.key);
                return (
                  <div key={dt.key} data-testid={`kyc-row-${dt.key}`} className="flex items-center justify-between border border-gray-100 rounded-xl p-4">
                    <div>
                      <div className="font-medium">{dt.label}</div>
                      {existing ? (
                        <div className="text-xs mt-1 flex items-center gap-1">
                          {existing.status === "approved" ? <><CheckCircle2 size={12} className="text-green-600"/> <span className="text-green-700">Approved</span></> :
                            existing.status === "rejected" ? <><XCircle size={12} className="text-red-500"/> <span className="text-red-600">Rejected — re-upload</span></> :
                            <><Clock size={12} className="text-amber-500"/> <span className="text-amber-600">Pending review</span></>}
                        </div>
                      ) : <div className="text-xs text-[color:var(--muted)] mt-1">Not uploaded</div>}
                    </div>
                    <label className="btn-outline text-sm cursor-pointer">
                      <Upload size={14}/> {existing ? "Replace" : "Upload"}
                      <input data-testid={`kyc-upload-${dt.key}`} type="file" hidden accept="image/*,application/pdf" onChange={e => e.target.files?.[0] && uploadDoc(dt.key, e.target.files[0])}/>
                    </label>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="md:col-span-5 space-y-6">
          <div className="bg-[color:var(--forest)] text-white rounded-3xl p-6">
            <Wallet size={20} className="text-[color:var(--gold)]"/>
            <div className="text-[10px] tracking-[0.24em] uppercase text-white/60 mt-4">Available for payout</div>
            <div className="font-display text-5xl mt-1">₹{(earn?.available ?? 0).toLocaleString()}</div>
            <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
              <div className="bg-white/5 rounded-lg p-3"><div className="text-white/60">Gross</div><div className="font-mono2 text-lg">₹{(earn?.gross ?? 0).toLocaleString()}</div></div>
              <div className="bg-white/5 rounded-lg p-3"><div className="text-white/60">Paid out</div><div className="font-mono2 text-lg">₹{(earn?.paid_out ?? 0).toLocaleString()}</div></div>
            </div>
            <div className="mt-4 flex gap-2">
              <input data-testid="payout-amount" type="number" min={100} value={amount} onChange={e=>setAmount(+e.target.value)} placeholder="Amount"
                className="flex-1 bg-white/10 border border-white/10 rounded-full px-4 py-2 text-sm outline-none placeholder:text-white/50"/>
              <button data-testid="payout-request" onClick={requestPayout} className="bg-[color:var(--gold)] text-[color:var(--forest)] rounded-full px-4 py-2 text-sm font-medium flex items-center gap-1"><Send size={12}/> Request</button>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-3xl p-6">
            <div className="flex items-center gap-2"><Landmark size={16} className="text-[color:var(--tea)]"/><h3 className="font-display text-2xl">Bank details</h3></div>
            <div className="mt-4 grid grid-cols-1 gap-2">
              {[["account_holder","Account holder"],["account_number","Account number"],["ifsc","IFSC"],["bank_name","Bank name"],["upi_id","UPI ID (optional)"]].map(([k,ph])=>(
                <input key={k} data-testid={`bank-${k}`} placeholder={ph} value={bank[k]||""} onChange={e=>setBank({...bank, [k]: e.target.value})} className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none"/>
              ))}
              <button data-testid="bank-save" onClick={saveBank} className="btn-primary justify-center mt-2">Save</button>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-3xl p-6">
            <h3 className="font-display text-2xl">Payout history</h3>
            <div className="mt-3 divide-y divide-gray-100 text-sm">
              {(earn?.pending_requests || []).length === 0 && <div className="text-[color:var(--muted)] text-sm py-2">No pending requests.</div>}
              {(earn?.pending_requests || []).map(p => (
                <div key={p.id} className="py-2 flex items-center justify-between">
                  <div><div>₹{p.amount.toLocaleString()}</div><div className="text-xs text-[color:var(--muted)]">{new Date(p.created_at).toLocaleDateString()}</div></div>
                  <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">{p.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
