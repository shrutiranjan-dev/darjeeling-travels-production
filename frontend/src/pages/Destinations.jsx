import React, { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { MapPin, Ticket, CalendarClock } from "lucide-react";

export default function Destinations() {
  const { t, api } = useApp();
  const [items, setItems] = useState([]);
  const [active, setActive] = useState(null);
  useEffect(() => { api.get("/destinations").then(r=>{ setItems(r.data); setActive(r.data[0]); }); }, []);
  return (
    <div className="pt-32 pb-24 container-x">
      <div className="max-w-3xl">
        <div className="eyebrow">Destinations</div>
        <h1 className="font-display text-5xl sm:text-6xl mt-3">{t.sections.destTitle}</h1>
        <p className="text-[color:var(--ink2)] mt-4">{t.sections.destSub}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mt-10">
        <div className="md:col-span-4 space-y-3">
          {items.map(d => (
            <button key={d.id} data-testid={`dest-${d.id}`} onClick={()=>setActive(d)}
              className={`w-full text-left flex gap-4 p-3 rounded-2xl border transition-all ${active?.id===d.id ? "border-[color:var(--forest)] bg-[color:var(--subtle)]" : "border-gray-100 bg-white hover:border-gray-200"}`}>
              <img src={d.image} alt={d.name} className="w-20 h-20 rounded-xl object-cover"/>
              <div>
                <div className="text-[10px] tracking-[0.24em] uppercase text-[color:var(--muted)]">{d.region}</div>
                <div className="font-display text-xl leading-tight">{d.name}</div>
                <div className="text-xs text-[color:var(--ink2)] mt-1 flex items-center gap-1"><CalendarClock size={12}/> Best: {d.best_time}</div>
              </div>
            </button>
          ))}
        </div>
        <div className="md:col-span-8">
          {active && (
            <div className="bg-white rounded-3xl overflow-hidden border border-gray-100">
              <div className="aspect-[16/9] overflow-hidden"><img src={active.image} alt={active.name} className="w-full h-full object-cover"/></div>
              <div className="p-8">
                <div className="flex items-center gap-3 text-xs text-[color:var(--ink2)]">
                  <span className="flex items-center gap-1"><MapPin size={12}/> {active.region}</span>
                  <span className="flex items-center gap-1"><Ticket size={12}/> ₹{active.entry_fee_inr} entry</span>
                  <span className="flex items-center gap-1"><CalendarClock size={12}/> {active.best_time}</span>
                </div>
                <h2 className="font-display text-4xl mt-3">{active.name}</h2>
                <p className="text-[color:var(--ink2)] leading-relaxed mt-3">{active.description}</p>
                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[color:var(--subtle)] p-4"><div className="text-xs text-[color:var(--muted)]">Nearby</div><div className="text-sm mt-1">Tea gardens, monasteries, viewpoints within 20 km.</div></div>
                  <div className="rounded-xl bg-[color:var(--subtle)] p-4"><div className="text-xs text-[color:var(--muted)]">Travel tip</div><div className="text-sm mt-1">Reach 45 min before sunrise. Wear layers.</div></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
