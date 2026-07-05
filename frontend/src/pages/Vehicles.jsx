import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Fuel, Users, Briefcase, Snowflake, Star } from "lucide-react";

export default function Vehicles() {
  const { t, api } = useApp();
  const [items, setItems] = useState([]);
  useEffect(() => { api.get("/vehicles").then(r=>setItems(r.data)); }, []);
  return (
    <div className="pt-32 pb-24 container-x">
      <div className="max-w-3xl">
        <div className="eyebrow">Our Fleet</div>
        <h1 className="font-display text-5xl sm:text-6xl mt-3">{t.sections.fleetTitle}</h1>
        <p className="text-[color:var(--ink2)] mt-4">{t.sections.fleetSub}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
        {items.map(v => (
          <div key={v.id} data-testid={`fleet-${v.id}`} className="bg-white rounded-3xl overflow-hidden border border-gray-100 card-hover">
            <div className="aspect-[16/10] overflow-hidden"><img src={v.image} alt={v.name} className="w-full h-full object-cover"/></div>
            <div className="p-6">
              <div className="text-[10px] tracking-[0.24em] uppercase text-[color:var(--tea)]">{v.type}</div>
              <div className="font-display text-2xl">{v.name}</div>
              <div className="grid grid-cols-2 gap-2 mt-4 text-xs text-[color:var(--ink2)]">
                <div className="flex items-center gap-1"><Users size={12}/> {v.capacity} seats</div>
                <div className="flex items-center gap-1"><Briefcase size={12}/> {v.luggage} bags</div>
                <div className="flex items-center gap-1"><Snowflake size={12}/> {v.ac ? "AC" : "Non-AC"}</div>
                <div className="flex items-center gap-1"><Fuel size={12}/> {v.fuel}</div>
              </div>
              <div className="flex items-center justify-between mt-5">
                <div className="flex items-center gap-2">
                  <Star size={14} className="text-[color:var(--gold)]"/> <span className="font-medium">{v.rating}</span>
                </div>
                <div className="font-mono2 text-lg">₹{v.price_per_day_inr.toLocaleString()}<span className="text-xs text-[color:var(--muted)]"> {t.common.perDay}</span></div>
              </div>
              <Link to={`/booking?vehicle=${v.id}`} className="btn-primary text-sm w-full justify-center mt-4">{t.common.book}</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
