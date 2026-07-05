import React, { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { Link } from "react-router-dom";
import { Calendar, Heart, Wallet, Ticket, CheckCircle2, Clock } from "lucide-react";

export default function TouristDashboard() {
  const { t, api, user } = useApp();
  const [bookings, setBookings] = useState([]);
  useEffect(() => { if(user) api.get("/bookings/mine").then(r=>setBookings(r.data)); }, [user]);
  if (!user) return <div className="pt-32 container-x">Sign in required.</div>;
  const upcoming = bookings.filter(b=>["pending","accepted","confirmed"].includes(b.status));
  const past = bookings.filter(b=>["completed","cancelled"].includes(b.status));
  return (
    <div className="pt-32 pb-24 container-x">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="eyebrow">Namaste</div>
          <h1 className="font-display text-5xl mt-2">Hello, {user.name.split(" ")[0]}</h1>
        </div>
        <Link to="/packages" className="btn-primary">Book another trip</Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        {[
          { icon: Calendar, l: t.dash.upcoming, v: upcoming.length, t: "upcoming" },
          { icon: CheckCircle2, l: t.dash.past, v: past.length, t: "past" },
          { icon: Wallet, l: "Wallet", v: `₹${user.wallet_balance}`, t: "wallet" },
          { icon: Heart, l: "Saved", v: 0, t: "saved" },
        ].map((s, i) => (
          <div key={i} data-testid={`stat-${s.t}`} className="bg-white border border-gray-200 rounded-xl p-6">
            <s.icon className="text-[color:var(--tea)]" size={18}/>
            <div className="text-[10px] tracking-[0.24em] uppercase text-[color:var(--muted)] mt-3">{s.l}</div>
            <div className="font-display text-3xl mt-1">{s.v}</div>
          </div>
        ))}
      </div>

      <h2 className="font-display text-3xl mt-12">{t.dash.upcoming}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {upcoming.length === 0 && <div className="text-[color:var(--muted)]">No upcoming journeys yet.</div>}
        {upcoming.map(b => (
          <div key={b.id} data-testid={`upcoming-${b.id}`} className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div className="text-[10px] tracking-[0.24em] uppercase text-[color:var(--tea)]">{b.booking_type}</div>
              <span className={`text-xs px-2 py-0.5 rounded-full ${b.status==="confirmed" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>{b.status}</span>
            </div>
            <div className="font-display text-2xl mt-2">{b.pickup} → {b.drop || "—"}</div>
            <div className="flex items-center gap-3 text-xs text-[color:var(--ink2)] mt-2"><Clock size={12}/> {b.date} · {b.passengers} pax · {b.vehicle_type}</div>
            <div className="flex items-center justify-between mt-4">
              <div className="font-mono2">₹{b.price?.toLocaleString?.() || b.price}</div>
              <span className="text-xs text-[color:var(--muted)] flex items-center gap-1"><Ticket size={12}/> #{b.id.slice(0,8)}</span>
            </div>
          </div>
        ))}
      </div>

      <h2 className="font-display text-3xl mt-12">{t.dash.past}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {past.length === 0 && <div className="text-[color:var(--muted)]">Your past trips will appear here.</div>}
        {past.map(b => (
          <div key={b.id} className="bg-white border border-gray-200 rounded-xl p-6 opacity-90">
            <div className="text-[10px] tracking-[0.24em] uppercase text-[color:var(--muted)]">{b.booking_type} · {b.status}</div>
            <div className="font-display text-xl mt-1">{b.pickup} → {b.drop}</div>
            <div className="text-xs text-[color:var(--ink2)] mt-1">{b.date}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
