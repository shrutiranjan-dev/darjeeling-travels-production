import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";
import { CalendarDays, Users, MapPin, ShieldCheck, CreditCard } from "lucide-react";
import { LocationSelect } from "@/components/site/LocationSelect";

export default function Booking() {
  const { t, api, user, API } = useApp();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const packageId = params.get("package");
  const vehicleId = params.get("vehicle");
  const qType = params.get("type");
  const qPickup = params.get("pickup");
  const qDrop = params.get("drop");
  const qDate = params.get("date");
  const qPax = params.get("pax");
  const qVeh = params.get("veh");

  const [pkg, setPkg] = useState(null);
  const [veh, setVeh] = useState(null);
  const [type, setType] = useState(qType || (packageId ? "package" : "sightseeing"));
  const [pickup, setPickup] = useState(qPickup || "NJP Railway Station");
  const [drop, setDrop] = useState(qDrop || "Mall Road, Darjeeling");
  const [date, setDate] = useState(qDate || "");
  const [pax, setPax] = useState(qPax ? +qPax : 2);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (packageId) api.get(`/packages/${packageId}`).then(r=>setPkg(r.data));
    if (vehicleId) api.get(`/vehicles`).then(r=>setVeh(r.data.find(v=>v.id===vehicleId)));
  }, [packageId, vehicleId]);

  const price = useMemo(() => {
    if (pkg) return pkg.price_inr;
    if (veh) return veh.price_per_day_inr;
    return 2500;
  }, [pkg, veh]);

  const pay = async () => {
    if (!user) { toast.error("Please sign in to book"); nav("/login"); return; }
    if (!date) { toast.error("Choose a date"); return; }
    setBusy(true);
    try {
      const b = await api.post("/bookings", {
        booking_type: type, pickup, drop, date, passengers: pax,
        vehicle_type: veh?.type || "SUV",
        package_id: pkg?.id || null,
        notes, price,
      });
      const order = await api.post("/payments/order", { booking_id: b.data.id, amount: price });
      // If Razorpay live, open checkout; else simulate
      if (order.data.demo) {
        await api.post("/payments/verify", { razorpay_order_id: order.data.order_id, booking_id: b.data.id });
        toast.success("Demo payment complete — booking confirmed");
        nav("/me");
      } else {
        const rz = window.Razorpay;
        if (!rz) { toast.error("Payment gateway not loaded"); setBusy(false); return; }
        const opts = {
          key: order.data.key_id, amount: order.data.amount, currency: "INR",
          name: "Darjeeling Premium", description: pkg?.title || veh?.name || "Booking",
          order_id: order.data.order_id,
          handler: async (resp) => {
            await api.post("/payments/verify", { ...resp, booking_id: b.data.id });
            toast.success("Payment successful");
            nav("/me");
          },
          prefill: { name: user.name, email: user.email, contact: user.phone },
          theme: { color: "#1B3B2B" },
        };
        new rz(opts).open();
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || "Booking failed");
    } finally { setBusy(false); }
  };

  return (
    <div className="pt-32 pb-24 container-x">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-7">
          <div className="eyebrow">Complete booking</div>
          <h1 className="font-display text-5xl mt-2">{t.booking.title}</h1>
          <div className="mt-8 bg-white border border-gray-100 rounded-3xl p-6 md:p-8 space-y-6">
            <div>
              <div className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)] mb-2">{t.booking.type}</div>
              <div className="flex flex-wrap gap-2">
                {[
                  ["airport", t.booking.airport],["sightseeing", t.booking.sightseeing],["hourly", t.booking.hourly],
                  ["oneway", t.booking.oneway],["roundtrip", t.booking.roundtrip],["multiday", t.booking.multiday],["package", t.booking.package]
                ].map(([id,l]) => (
                  <button key={id} data-testid={`type-${id}`} onClick={()=>setType(id)} className={`px-3 py-1.5 rounded-full text-xs ${type===id ? "bg-[color:var(--forest)] text-white" : "bg-gray-100"}`}>{l}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)]">{t.hero.pickup}</span>
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 mt-1">
                  <MapPin size={16} className="text-[color:var(--tea)]"/>
                  <input data-testid="bk-pickup" value={pickup} onChange={e=>setPickup(e.target.value)} className="flex-1 bg-transparent outline-none text-sm"/>
                </div>
              </label>
              <label className="block">
                <span className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)]">{t.hero.drop}</span>
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 mt-1">
                  <MapPin size={16} className="text-[color:var(--sunrise)]"/>
                  <input data-testid="bk-drop" value={drop} onChange={e=>setDrop(e.target.value)} className="flex-1 bg-transparent outline-none text-sm"/>
                </div>
              </label>
              <label className="block">
                <span className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)]">{t.hero.date}</span>
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 mt-1">
                  <CalendarDays size={16} className="text-[color:var(--tea)]"/>
                  <input data-testid="bk-date" type="date" value={date} onChange={e=>setDate(e.target.value)} className="flex-1 bg-transparent outline-none text-sm"/>
                </div>
              </label>
              <label className="block">
                <span className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)]">{t.hero.passengers}</span>
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 mt-1">
                  <Users size={16} className="text-[color:var(--tea)]"/>
                  <input data-testid="bk-pax" type="number" min={1} max={20} value={pax} onChange={e=>setPax(+e.target.value)} className="flex-1 bg-transparent outline-none text-sm"/>
                </div>
              </label>
            </div>
            <label className="block">
              <span className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)]">{t.booking.notes}</span>
              <textarea data-testid="bk-notes" value={notes} onChange={e=>setNotes(e.target.value)} rows={3} className="w-full mt-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[color:var(--tea)]" placeholder="Vegetarian meals, child seat, etc."/>
            </label>
          </div>
        </div>

        <div className="md:col-span-5">
          <div className="sticky top-28 bg-white border border-gray-100 rounded-3xl p-6 md:p-8">
            {pkg && (
              <>
                <img src={pkg.image} className="w-full aspect-[16/10] object-cover rounded-2xl" alt={pkg.title}/>
                <div className="font-display text-2xl mt-4">{pkg.title}</div>
                <div className="text-sm text-[color:var(--ink2)] mt-1">{pkg.duration}</div>
              </>
            )}
            {veh && !pkg && (
              <>
                <img src={veh.image} className="w-full aspect-[16/10] object-cover rounded-2xl" alt={veh.name}/>
                <div className="font-display text-2xl mt-4">{veh.name}</div>
                <div className="text-sm text-[color:var(--ink2)] mt-1">{veh.type} · {veh.capacity} seats</div>
              </>
            )}
            {!pkg && !veh && <div className="font-display text-2xl">Custom booking</div>}
            <div className="border-t border-gray-100 my-5"/>
            <div className="flex items-center justify-between text-sm"><span className="text-[color:var(--muted)]">Subtotal</span><span className="font-mono2">₹{price.toLocaleString()}</span></div>
            <div className="flex items-center justify-between text-sm mt-2"><span className="text-[color:var(--muted)]">Taxes & fees</span><span className="font-mono2">Included</span></div>
            <div className="flex items-center justify-between font-display text-2xl mt-4"><span>{t.booking.total}</span><span>₹{price.toLocaleString()}</span></div>
            <button data-testid="pay-btn" disabled={busy} onClick={pay} className="btn-primary w-full justify-center mt-5">
              <CreditCard size={16}/> {busy ? "Processing..." : t.booking.pay}
            </button>
            <div className="flex items-center gap-2 text-xs text-[color:var(--muted)] mt-4"><ShieldCheck size={14} className="text-[color:var(--tea)]"/> 256-bit SSL · Razorpay secure checkout</div>
          </div>
        </div>
      </div>
    </div>
  );
}
