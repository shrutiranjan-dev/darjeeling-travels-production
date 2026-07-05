import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Star, Clock, ArrowRight } from "lucide-react";

export default function Packages() {
  const { t, api } = useApp();
  const [items, setItems] = useState([]);
  const [cat, setCat] = useState("all");
  useEffect(() => { api.get("/packages").then(r=>setItems(r.data)); }, []);
  const cats = ["all", ...Array.from(new Set(items.map(i=>i.category)))];
  const list = cat === "all" ? items : items.filter(i=>i.category===cat);
  return (
    <div className="pt-32 pb-24 container-x">
      <div className="max-w-3xl">
        <div className="eyebrow">Tour Packages</div>
        <h1 className="font-display text-5xl sm:text-6xl mt-3">{t.sections.packagesTitle}</h1>
        <p className="text-[color:var(--ink2)] mt-4">{t.sections.packagesSub}</p>
      </div>
      <div className="flex flex-wrap gap-2 mt-8">
        {cats.map(c => (
          <button key={c} data-testid={`cat-${c}`} onClick={()=>setCat(c)}
            className={`px-4 py-2 rounded-full text-sm capitalize ${cat===c ? "bg-[color:var(--forest)] text-white" : "bg-white border border-gray-200 hover:border-[color:var(--tea)]"}`}>{c}</button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
        {list.map(p => (
          <div key={p.id} data-testid={`pkg-${p.id}`} className="bg-white rounded-3xl overflow-hidden border border-gray-100 card-hover">
            <div className="aspect-[4/3] overflow-hidden"><img src={p.image} className="w-full h-full object-cover" alt={p.title}/></div>
            <div className="p-6">
              <div className="text-[10px] tracking-[0.24em] uppercase text-[color:var(--tea)]">{p.category}</div>
              <h3 className="font-display text-2xl mt-1">{p.title}</h3>
              <p className="text-sm text-[color:var(--ink2)] mt-2 line-clamp-2">{p.description}</p>
              <div className="flex items-center gap-3 text-xs text-[color:var(--ink2)] mt-4">
                <span className="flex items-center gap-1"><Clock size={12}/> {p.duration}</span>
                <span className="flex items-center gap-1"><Star size={12} className="text-[color:var(--gold)]"/>{p.rating} ({p.reviews})</span>
              </div>
              <div className="flex items-center justify-between mt-5">
                <div className="font-mono2 text-lg">₹{p.price_inr.toLocaleString()}</div>
                <Link to={`/booking?package=${p.id}`} className="btn-primary text-sm px-4 py-2">{t.common.book} <ArrowRight size={14}/></Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
