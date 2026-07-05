import React, { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { Link } from "react-router-dom";
import { Calendar, Heart, Wallet, Ticket, CheckCircle2, Clock, MessageCircle, Map, Share2 } from "lucide-react";
import { ChatDrawer } from "@/components/site/ChatDrawer";
import { LiveMap } from "@/components/site/LiveMap";
import { toast } from "sonner";

export default function TouristDashboard() {
  const { t, api, user } = useApp();
  const [bookings, setBookings] = useState([]);
  const [chat, setChat] = useState(null);
  const [trackId, setTrackId] = useState(null);
  const [track, setTrack] = useState(null);
  useEffect(() => { if(user) api.get("/bookings/mine").then(r=>setBookings(r.data)); }, [user]);
  useEffect(() => {
    if (!trackId) return;
    const load = () => api.get(`/booking/${trackId}/track`).then(r=>setTrack(r.data)).catch(()=>{});
    load(); const t = setInterval(load, 5000); return () => clearInterval(t);
  }, [trackId]);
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
        <Link to="/wallet" className="btn-outline">Wallet & referrals</Link>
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
              <div className="flex items-center gap-2">
                <button data-testid={`track-${b.id}`} onClick={()=>setTrackId(trackId===b.id?null:b.id)} className={`text-xs px-3 py-1 rounded-full flex items-center gap-1 ${trackId===b.id ? "bg-[color:var(--forest)] text-white" : "bg-green-600 text-white hover:bg-green-700"}`}><span className="inline-block w-1.5 h-1.5 rounded-full bg-white animate-pulse"/><Map size={12}/> {trackId===b.id ? "Hide map" : "Live tracking"}</button>
                <button data-testid={`chat-${b.id}`} onClick={()=>setChat(b)} className="btn-outline text-xs px-3 py-1"><MessageCircle size={12}/> Chat</button>
                <button data-testid={`share-${b.id}`} onClick={()=>{const url=`${window.location.origin}/trip/${b.id}`; navigator.clipboard.writeText(url); toast.success("Share link copied");}} className="btn-outline text-xs px-3 py-1"><Share2 size={12}/> Share</button>
              </div>
            </div>
            {trackId===b.id && (
              <div className="mt-4">
                <LiveMap driver={track?.driver_location} height={280}/>
              </div>
            )}
          </div>
        ))}
      </div>
      <ChatDrawer bookingId={chat?.id} driverName={chat?.driver_name || "Driver"} open={!!chat} onClose={()=>setChat(null)}/>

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
