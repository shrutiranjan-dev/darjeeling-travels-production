import React, { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { Users, Car, Ticket, DollarSign, ShieldCheck, AlertOctagon, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { api, user } = useApp();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);

  const refresh = () => {
    api.get("/admin/stats").then(r=>setStats(r.data)).catch(()=>{});
    api.get("/admin/users").then(r=>setUsers(r.data)).catch(()=>{});
  };
  useEffect(() => { if(user) refresh(); }, [user]);
  if (!user) return <div className="pt-32 container-x">Sign in required.</div>;
  if (user.role !== "admin") return <div className="pt-32 container-x">Admin access only.</div>;

  const verify = async (uid) => { await api.post(`/admin/verify-driver/${uid}`); toast.success("Driver verified"); refresh(); };

  return (
    <div className="pt-32 pb-24 container-x">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="eyebrow">Operations</div>
          <h1 className="font-display text-5xl mt-2">Control room</h1>
        </div>
        <Link to="/admin/cms" data-testid="cms-link" className="btn-primary"><Settings size={16}/> Open CMS</Link>
        <Link to="/admin/review" data-testid="review-link" className="btn-outline"><ShieldCheck size={16}/> KYC & Payouts</Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        {[
          { i: Users, l: "Users", v: stats?.users ?? "—" },
          { i: Car, l: "Drivers", v: stats?.drivers ?? "—" },
          { i: Ticket, l: "Bookings", v: stats?.bookings ?? "—" },
          { i: DollarSign, l: "Revenue", v: stats ? `₹${stats.revenue_inr.toLocaleString()}` : "—" },
        ].map((s,i)=>(
          <div key={i} className="bg-white border border-gray-200 rounded-xl p-6">
            <s.i className="text-[color:var(--tea)]" size={18}/>
            <div className="text-[10px] tracking-[0.24em] uppercase text-[color:var(--muted)] mt-3">{s.l}</div>
            <div className="font-display text-3xl mt-1">{s.v}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="font-display text-2xl">Recent bookings</h2>
          <div className="mt-4 divide-y divide-gray-100">
            {(stats?.recent_bookings || []).map(b => (
              <div key={b.id} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <div className="font-medium">{b.pickup} → {b.drop || "—"}</div>
                  <div className="text-xs text-[color:var(--muted)]">{b.user_name} · {b.date}</div>
                </div>
                <div className="font-mono2">₹{b.price?.toLocaleString?.()}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="font-display text-2xl">Drivers</h2>
          <div className="mt-4 divide-y divide-gray-100">
            {users.filter(u=>u.role==="driver").map(u => (
              <div key={u.id} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <div className="font-medium">{u.name}</div>
                  <div className="text-xs text-[color:var(--muted)]">{u.email} · {u.phone}</div>
                </div>
                {u.verified ? (
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1"><ShieldCheck size={12}/> Verified</span>
                ) : (
                  <button data-testid={`verify-${u.id}`} onClick={()=>verify(u.id)} className="btn-primary text-xs px-3 py-1">Verify</button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
