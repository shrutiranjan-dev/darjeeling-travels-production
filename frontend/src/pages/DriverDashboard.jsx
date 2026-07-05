import React, { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";
import { Car, Wallet, Star, MapPin, Phone, CheckCircle2, MessageCircle } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { ChatDrawer } from "@/components/site/ChatDrawer";

export default function DriverDashboard() {
  const { t, api, user } = useApp();
  const [bookings, setBookings] = useState([]);
  const [online, setOnline] = useState(true);
  const [chat, setChat] = useState(null);

  const refresh = () => api.get("/bookings/driver").then(r=>setBookings(r.data)).catch(()=>{});
  useEffect(() => { if(user) refresh(); }, [user]);
  useEffect(() => {
    if (!online || !user || user.role !== "driver") return;
    // broadcast a simulated location around Darjeeling every 10s
    const send = () => {
      const jitter = () => (Math.random() - 0.5) * 0.01;
      api.post("/driver/location", { lat: 27.036 + jitter(), lng: 88.263 + jitter() }).catch(()=>{});
    };
    send(); const t = setInterval(send, 10000); return () => clearInterval(t);
  }, [online, user]);

  if (!user) return <div className="pt-32 container-x">Sign in required.</div>;
  if (user.role !== "driver") return <div className="pt-32 container-x">Driver access only.</div>;

  const pending = bookings.filter(b=>b.status==="pending" && !b.driver_id);
  const mine = bookings.filter(b=>b.driver_id === user.id);
  const earnings = mine.filter(b=>b.status==="completed").reduce((s,b)=>s + (b.price||0), 0);

  const accept = async (id) => { await api.post(`/bookings/${id}/accept`); toast.success("Accepted"); refresh(); };
  const complete = async (id) => { await api.post(`/bookings/${id}/complete`); toast.success("Trip completed"); refresh(); };

  return (
    <div className="pt-32 pb-24 container-x">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="eyebrow">{t.dash.driver}</div>
          <h1 className="font-display text-5xl mt-2">Kaam ka waqt, {user.name.split(" ")[0]}</h1>
        </div>
        <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-full px-4 py-2">
          <span className={`w-2 h-2 rounded-full ${online ? "bg-green-500" : "bg-gray-300"}`}/>
          <span className="text-sm">{online ? t.dash.available : t.dash.offline}</span>
          <Switch data-testid="driver-availability" checked={online} onCheckedChange={setOnline}/>
        </div>
      </div>
      <div className="mt-4">
        <a href="/driver/kyc" data-testid="kyc-link" className="btn-outline text-sm">KYC & Payouts</a>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        {[
          { icon: Car, l: "Today's rides", v: mine.filter(b=>b.status==="accepted").length },
          { icon: CheckCircle2, l: "Completed", v: mine.filter(b=>b.status==="completed").length },
          { icon: Wallet, l: t.dash.earnings, v: `₹${earnings.toLocaleString()}` },
          { icon: Star, l: t.common.rating, v: "4.9" },
        ].map((s,i) => (
          <div key={i} className="bg-white border border-gray-200 rounded-xl p-6">
            <s.icon className="text-[color:var(--tea)]" size={18}/>
            <div className="text-[10px] tracking-[0.24em] uppercase text-[color:var(--muted)] mt-3">{s.l}</div>
            <div className="font-display text-3xl mt-1">{s.v}</div>
          </div>
        ))}
      </div>

      <h2 className="font-display text-3xl mt-12">Pending requests</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {pending.length === 0 && <div className="text-[color:var(--muted)]">No pending requests. You're all caught up.</div>}
        {pending.map(b => (
          <div key={b.id} data-testid={`pending-${b.id}`} className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="text-[10px] tracking-[0.24em] uppercase text-[color:var(--tea)]">{b.booking_type}</div>
            <div className="font-display text-xl mt-1 flex items-center gap-2"><MapPin size={14}/>{b.pickup} → {b.drop || "—"}</div>
            <div className="text-xs text-[color:var(--ink2)] mt-1">{b.date} · {b.passengers} pax · {b.vehicle_type}</div>
            <div className="flex items-center justify-between mt-4">
              <span className="font-mono2">₹{b.price?.toLocaleString?.()}</span>
              <div className="flex gap-2">
                <button onClick={()=>accept(b.id)} data-testid={`accept-${b.id}`} className="btn-primary text-sm px-4 py-2">{t.dash.accept}</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <h2 className="font-display text-3xl mt-12">Your trips</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        {mine.map(b => (
          <div key={b.id} className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div className="text-[10px] tracking-[0.24em] uppercase text-[color:var(--tea)]">{b.booking_type}</div>
              <span className={`text-xs px-2 py-0.5 rounded-full ${b.status==="completed" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>{b.status}</span>
            </div>
            <div className="font-display text-xl mt-1">{b.pickup} → {b.drop || "—"}</div>
            <div className="text-xs text-[color:var(--ink2)] mt-1">{b.date} · {b.user_name}</div>
            <div className="flex items-center justify-between mt-4">
              <span className="font-mono2">₹{b.price?.toLocaleString?.()}</span>
              <div className="flex gap-2">
                <button className="btn-outline text-sm px-3 py-1"><Phone size={12}/> Call</button>
                <button data-testid={`drv-chat-${b.id}`} onClick={()=>setChat(b)} className="btn-outline text-sm px-3 py-1"><MessageCircle size={12}/> Chat</button>
                {b.status !== "completed" && <button onClick={()=>complete(b.id)} data-testid={`complete-${b.id}`} className="btn-primary text-sm px-3 py-1">{t.dash.complete}</button>}
              </div>
            </div>
          </div>
        ))}
      </div>
      <ChatDrawer bookingId={chat?.id} driverName={chat?.user_name || "Guest"} open={!!chat} onClose={()=>setChat(null)}/>
    </div>
  );
}
