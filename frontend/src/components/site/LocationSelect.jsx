import React, { useState, useRef, useEffect } from "react";
import { MapPin, ChevronDown } from "lucide-react";

export const DARJEELING_LOCATIONS = [
  { name: "NJP Railway Station", region: "New Jalpaiguri" },
  { name: "Bagdogra Airport", region: "Siliguri" },
  { name: "Siliguri Junction", region: "Siliguri" },
  { name: "Chowrasta / Mall Road", region: "Darjeeling" },
  { name: "Tiger Hill", region: "Darjeeling" },
  { name: "Batasia Loop", region: "Ghoom" },
  { name: "Ghoom Monastery", region: "Ghoom" },
  { name: "Happy Valley Tea Estate", region: "Darjeeling" },
  { name: "Japanese Peace Pagoda", region: "Darjeeling" },
  { name: "Rock Garden", region: "Darjeeling" },
  { name: "Padmaja Naidu Zoological Park", region: "Darjeeling" },
  { name: "Himalayan Mountaineering Institute", region: "Darjeeling" },
  { name: "Kurseong", region: "Kurseong" },
  { name: "Mirik Lake", region: "Mirik" },
  { name: "Kalimpong", region: "Kalimpong" },
  { name: "Lamahatta", region: "Darjeeling" },
  { name: "Sandakphu Base (Manebhanjan)", region: "Singalila" },
  { name: "Glenary's Cafe", region: "Darjeeling" },
  { name: "Keventer's", region: "Darjeeling" },
];

export const LocationSelect = ({ value, onChange, placeholder, accent = "var(--tea)", testid }) => {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState(value || "");
  const ref = useRef(null);
  useEffect(() => { setQ(value || ""); }, [value]);
  useEffect(() => {
    const on = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", on);
    return () => document.removeEventListener("mousedown", on);
  }, []);
  const list = DARJEELING_LOCATIONS.filter(l => {
    const s = q.trim().toLowerCase();
    if (!s || l.name.toLowerCase() === s) return true;
    return l.name.toLowerCase().includes(s) || l.region.toLowerCase().includes(s);
  });
  const pick = (l) => { onChange(l.name); setQ(l.name); setOpen(false); ref.current?.querySelector("input")?.blur(); };
  return (
    <div ref={ref} className="relative">
      <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-3 border border-gray-100 focus-within:border-[color:var(--tea)]">
        <MapPin size={16} style={{ color: accent }}/>
        <input data-testid={testid} value={q} placeholder={placeholder}
          onFocus={()=>setOpen(true)}
          onChange={e=>{ setQ(e.target.value); onChange(e.target.value); setOpen(true); }}
          className="flex-1 text-sm outline-none bg-transparent"/>
        <ChevronDown size={14} className="text-[color:var(--muted)]"/>
      </div>
      {open && list.length > 0 && (
        <div data-testid={`${testid}-menu`} className="absolute z-40 left-0 right-0 top-full mt-1 bg-white border border-gray-100 rounded-xl shadow-xl max-h-64 overflow-y-auto">
          {list.map(l => (
            <button key={l.name} type="button" onClick={()=>pick(l)}
              data-testid={`${testid}-opt-${l.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}`}
              className="w-full text-left px-3 py-2 text-sm hover:bg-[color:var(--subtle)] flex items-center gap-2">
              <MapPin size={12} className="text-[color:var(--muted)]"/>
              <div>
                <div>{l.name}</div>
                <div className="text-[10px] text-[color:var(--muted)]">{l.region}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
