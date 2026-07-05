import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Search, Users, Car, CalendarDays, ArrowUpRight, Star, ShieldCheck, MapPin, Thermometer, Sunrise, Snowflake, Sun, Cloud } from "lucide-react";

const HERO_BG = "https://images.pexels.com/photos/103875/pexels-photo-103875.jpeg?auto=compress&cs=tinysrgb&h=1200&w=1920";

const useReveal = () => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver((ents) => ents.forEach(e => e.isIntersecting && el.classList.add("in")), { threshold: 0.15 });
    obs.observe(el); return () => obs.disconnect();
  }, []);
  return ref;
};

const Section = ({ children, className = "" }) => {
  const r = useReveal();
  return <section ref={r} className={`reveal ${className}`}>{children}</section>;
};

const HeroSearchCard = () => {
  const { t } = useApp();
  const nav = useNavigate();
  const today = new Date().toISOString().slice(0, 10);
  const [type, setType] = useState("sightseeing");
  const [pickup, setPickup] = useState("NJP Railway Station");
  const [drop, setDrop] = useState("Mall Road, Darjeeling");
  const [date, setDate] = useState("");
  const [pax, setPax] = useState(2);
  const [veh, setVeh] = useState("SUV");

  const search = () => {
    if (!pickup.trim()) { toast.error("Please enter a pickup location"); return; }
    if (!date) { toast.error("Please select a travel date"); return; }
    if (date < today) { toast.error("Date cannot be in the past"); return; }
    const qs = new URLSearchParams({ type, pickup, drop, date, pax: String(pax), veh });
    nav(`/booking?${qs.toString()}`);
  };
  return (
    <div data-testid="hero-search-card" className="glass grain relative rounded-3xl p-6 md:p-8">
      <div className="flex items-center gap-2 flex-wrap mb-5">
        {[
          { id: "airport", label: t.booking.airport },
          { id: "sightseeing", label: t.booking.sightseeing },
          { id: "hourly", label: t.booking.hourly },
          { id: "oneway", label: t.booking.oneway },
          { id: "multiday", label: t.booking.multiday },
        ].map(o => (
          <button key={o.id} data-testid={`booking-type-${o.id}`} onClick={() => setType(o.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium tracking-wide transition-colors ${type===o.id ? "bg-[color:var(--forest)] text-white" : "bg-white/70 text-[color:var(--ink)] hover:bg-white"}`}>{o.label}</button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <label className="md:col-span-4 flex flex-col gap-1">
          <span className="text-[10px] tracking-[0.22em] uppercase text-[color:var(--muted)]">{t.hero.pickup}</span>
          <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-3 border border-gray-100">
            <MapPin size={16} className="text-[color:var(--tea)]"/>
            <input data-testid="search-pickup" value={pickup} onChange={e=>setPickup(e.target.value)} className="flex-1 text-sm outline-none bg-transparent"/>
          </div>
        </label>
        <label className="md:col-span-4 flex flex-col gap-1">
          <span className="text-[10px] tracking-[0.22em] uppercase text-[color:var(--muted)]">{t.hero.drop}</span>
          <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-3 border border-gray-100">
            <MapPin size={16} className="text-[color:var(--sunrise)]"/>
            <input data-testid="search-drop" value={drop} onChange={e=>setDrop(e.target.value)} className="flex-1 text-sm outline-none bg-transparent"/>
          </div>
        </label>
        <label className="md:col-span-2 flex flex-col gap-1">
          <span className="text-[10px] tracking-[0.22em] uppercase text-[color:var(--muted)]">{t.hero.date}</span>
          <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-3 border border-gray-100">
            <CalendarDays size={16} className="text-[color:var(--tea)]"/>
            <input data-testid="search-date" type="date" min={today} value={date} onChange={e=>setDate(e.target.value)} className="flex-1 text-sm outline-none bg-transparent"/>
          </div>
        </label>
        <label className="md:col-span-1 flex flex-col gap-1">
          <span className="text-[10px] tracking-[0.22em] uppercase text-[color:var(--muted)]">{t.hero.passengers}</span>
          <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-3 border border-gray-100">
            <Users size={16} className="text-[color:var(--tea)]"/>
            <input data-testid="search-pax" type="number" min={1} max={20} value={pax} onChange={e=>setPax(+e.target.value)} className="w-full text-sm outline-none bg-transparent"/>
          </div>
        </label>
        <label className="md:col-span-1 flex flex-col gap-1">
          <span className="text-[10px] tracking-[0.22em] uppercase text-[color:var(--muted)]">{t.hero.vehicle}</span>
          <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-3 border border-gray-100">
            <Car size={16} className="text-[color:var(--tea)]"/>
            <select data-testid="search-veh" value={veh} onChange={e=>setVeh(e.target.value)} className="w-full text-sm outline-none bg-transparent">
              {["Hatchback","Sedan","SUV","Luxury SUV","Tempo","EV"].map(v=><option key={v}>{v}</option>)}
            </select>
          </div>
        </label>
      </div>
      <div className="mt-5 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-4 text-xs text-[color:var(--muted)]">
          <span className="flex items-center gap-1"><ShieldCheck size={14} className="text-[color:var(--tea)]"/> Verified drivers</span>
          <span className="flex items-center gap-1"><Star size={14} className="text-[color:var(--sunrise)]"/> 4.9 avg rating</span>
        </div>
        <Link data-testid="hero-search-btn" to="#" onClick={(e)=>{e.preventDefault(); search();}} className="btn-primary">
          <Search size={16}/> {t.hero.cta}
        </Link>
      </div>
    </div>
  );
};

const WeatherBadge = ({ w }) => {
  const { t } = useApp();
  if (!w) return null;
  return (
    <div data-testid="weather-widget" className="glass rounded-2xl p-4 flex items-center gap-4 max-w-sm">
      <div className="w-12 h-12 rounded-full bg-[color:var(--mountain)]/10 flex items-center justify-center"><Cloud className="text-[color:var(--mountain)]" size={22}/></div>
      <div className="leading-tight">
        <div className="text-[10px] tracking-[0.22em] uppercase text-[color:var(--muted)]">{t.hero.liveWeather}</div>
        <div className="font-display text-3xl">{w.temp_c}°<span className="text-base text-[color:var(--muted)] ml-1">C</span></div>
      </div>
      <div className="text-xs text-[color:var(--ink2)] pl-2 border-l border-gray-200">
        <div>{w.condition}</div>
        <div className="flex items-center gap-2 mt-1"><Sunrise size={12}/>{w.sunrise}<span className="divider-dot"/><Sun size={12}/>{w.sunset}</div>
      </div>
    </div>
  );
};

export default function Home() {
  const { t, api } = useApp();
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get("/packages"), api.get("/destinations"), api.get("/vehicles"), api.get("/drivers"), api.get("/weather"),
    ]).then(([p,d,v,dr,w]) => {
      setPackages(p.data); setDestinations(d.data); setVehicles(v.data); setDrivers(dr.data); setWeather(w.data);
    }).catch(()=>{});
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden pt-32 pb-24 md:pt-40 md:pb-32">
        <div className="absolute inset-0 -z-10">
          <img src={HERO_BG} alt="Darjeeling" className="w-full h-full object-cover kenburns"/>
          <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/20 to-white"/>
        </div>
        <div className="container-x">
          <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{duration:0.9}}>
            <div className="eyebrow">{t.hero.eyebrow}</div>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl leading-[0.95] mt-4 max-w-4xl">
              {t.hero.title} <em className="not-italic text-[color:var(--tea)]">{t.hero.title2}</em>
            </h1>
            <p className="mt-6 max-w-2xl text-base md:text-lg text-[color:var(--ink2)] leading-relaxed">{t.hero.subtitle}</p>
          </motion.div>

          <motion.div initial={{opacity:0, y:40}} animate={{opacity:1, y:0}} transition={{duration:0.9, delay:0.15}} className="mt-10">
            <div className="text-xs tracking-[0.24em] uppercase text-[color:var(--muted)] mb-3">{t.hero.searchTitle}</div>
            <HeroSearchCard/>
          </motion.div>

          <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.35, duration:0.8}} className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <WeatherBadge w={weather}/>
            <div className="glass rounded-2xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[color:var(--sunrise)]/15 flex items-center justify-center"><Thermometer className="text-[color:var(--sunrise)]" size={18}/></div>
              <div>
                <div className="text-[10px] tracking-[0.22em] uppercase text-[color:var(--muted)]">Peak season</div>
                <div className="text-sm">Oct – Mar · Clear skies</div>
              </div>
            </div>
            <div className="glass rounded-2xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[color:var(--mountain)]/12 flex items-center justify-center"><Snowflake className="text-[color:var(--mountain)]" size={18}/></div>
              <div>
                <div className="text-[10px] tracking-[0.22em] uppercase text-[color:var(--muted)]">Emergency</div>
                <div className="text-sm">Tourist Helpline · 1363</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust bar */}
      <div className="border-y border-gray-100 bg-white overflow-hidden">
        <div className="container-x py-5 flex items-center gap-10 overflow-hidden">
          <div className="marquee-track flex items-center gap-14 whitespace-nowrap text-[color:var(--muted)] text-sm">
            {["UNESCO Heritage","Verified Drivers","24/7 Support","Best Price Promise","Instant Booking","Local Tea Curators","Mountain-tested Fleet","Awwwards-worthy"].concat(["UNESCO Heritage","Verified Drivers","24/7 Support","Best Price Promise","Instant Booking","Local Tea Curators","Mountain-tested Fleet","Awwwards-worthy"]).map((x,i)=>(
              <span key={i} className="flex items-center gap-3"><span className="divider-dot"/>{x}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Packages */}
      <Section className="container-x py-24">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <div className="eyebrow">Curated · Locally sourced</div>
            <h2 className="font-display text-4xl sm:text-5xl mt-2">{t.sections.packagesTitle}</h2>
          </div>
          <p className="max-w-md text-[color:var(--ink2)]">{t.sections.packagesSub}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 mt-10">
          {packages.slice(0,6).map((p, i) => (
            <Link key={p.id} to={`/booking?package=${p.id}`} data-testid={`package-card-${p.id}`}
              className={`group relative overflow-hidden rounded-3xl card-hover ${i===0 ? "md:col-span-7 md:row-span-2 min-h-[520px]" : i===1 ? "md:col-span-5 min-h-[250px]" : "md:col-span-4 min-h-[280px]"} bg-white border border-gray-100`}>
              <div className="absolute inset-0"><img src={p.image} className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105" alt={p.title}/></div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"/>
              <div className="relative h-full flex flex-col justify-end p-6 md:p-8 text-white">
                <div className="flex items-center gap-2 text-[10px] tracking-[0.24em] uppercase">
                  <span className="bg-white/15 backdrop-blur px-2 py-1 rounded-full">{p.category}</span>
                  <span>{p.duration}</span>
                </div>
                <h3 className="font-display text-2xl md:text-3xl mt-2 leading-tight">{p.title}</h3>
                <div className="flex items-center gap-3 mt-3 text-sm">
                  <span className="flex items-center gap-1"><Star size={14} className="text-[color:var(--gold)]"/> {p.rating}</span>
                  <span className="text-white/70">· {p.reviews} {t.common.reviews}</span>
                  <span className="ml-auto font-mono2">₹{p.price_inr.toLocaleString()}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      {/* Destinations Editorial */}
      <Section className="container-x pt-8 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-4">
            <div className="eyebrow">Chapters of the hills</div>
            <h2 className="font-display text-4xl sm:text-5xl mt-2">{t.sections.destTitle}</h2>
            <p className="text-[color:var(--ink2)] mt-4">{t.sections.destSub}</p>
            <Link to="/destinations" data-testid="explore-destinations" className="btn-outline mt-6">Explore all <ArrowUpRight size={16}/></Link>
          </div>
          <div className="md:col-span-8 grid grid-cols-2 gap-4">
            {destinations.slice(0,4).map((d) => (
              <Link to={`/destinations`} key={d.id} data-testid={`destination-card-${d.id}`} className="group relative rounded-2xl overflow-hidden aspect-[4/5] card-hover">
                <img src={d.image} alt={d.name} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"/>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"/>
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                  <div className="text-[10px] tracking-[0.24em] uppercase opacity-80">{d.region}</div>
                  <div className="font-display text-2xl">{d.name}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </Section>

      {/* Fleet */}
      <Section className="bg-[color:var(--subtle)] py-24">
        <div className="container-x">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <div className="eyebrow">Every ride, elevated</div>
              <h2 className="font-display text-4xl sm:text-5xl mt-2">{t.sections.fleetTitle}</h2>
            </div>
            <p className="max-w-md text-[color:var(--ink2)]">{t.sections.fleetSub}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
            {vehicles.slice(0,6).map(v => (
              <div key={v.id} data-testid={`vehicle-card-${v.id}`} className="bg-white rounded-2xl overflow-hidden border border-gray-100 card-hover">
                <div className="aspect-[16/10] overflow-hidden"><img src={v.image} alt={v.name} className="w-full h-full object-cover"/></div>
                <div className="p-6">
                  <div className="text-xs tracking-[0.22em] uppercase text-[color:var(--tea)] font-medium">{v.type}</div>
                  <div className="font-display text-2xl mt-1">{v.name}</div>
                  <div className="flex items-center gap-3 text-xs text-[color:var(--ink2)] mt-3">
                    <span>{v.capacity} seats</span><span className="divider-dot"/><span>{v.luggage} bags</span><span className="divider-dot"/><span>{v.ac ? "AC" : "Non-AC"}</span><span className="divider-dot"/><span>{v.fuel}</span>
                  </div>
                  <div className="flex items-center justify-between mt-5">
                    <div className="font-mono2 text-lg">₹{v.price_per_day_inr.toLocaleString()}<span className="text-xs text-[color:var(--muted)]"> {t.common.perDay}</span></div>
                    <Link to={`/booking?vehicle=${v.id}`} className="btn-primary text-sm px-4 py-2">{t.common.book}</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Drivers */}
      <Section className="container-x py-24">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <div className="eyebrow">Real locals · Verified</div>
            <h2 className="font-display text-4xl sm:text-5xl mt-2">{t.sections.driversTitle}</h2>
          </div>
          <p className="max-w-md text-[color:var(--ink2)]">{t.sections.driversSub}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
          {drivers.map(d => (
            <div key={d.id} data-testid={`driver-card-${d.id}`} className="rounded-3xl overflow-hidden border border-gray-100 bg-white card-hover">
              <div className="aspect-[4/3] overflow-hidden"><img src={d.image} className="w-full h-full object-cover" alt={d.name}/></div>
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div className="font-display text-2xl">{d.name}</div>
                  <span className="text-xs bg-[color:var(--tea)]/10 text-[color:var(--tea)] px-2 py-1 rounded-full flex items-center gap-1"><ShieldCheck size={12}/> {t.common.verified}</span>
                </div>
                <div className="text-sm text-[color:var(--ink2)] mt-1">{d.vehicle}</div>
                <div className="flex items-center gap-3 mt-3 text-sm">
                  <Star size={14} className="text-[color:var(--gold)]"/> {d.rating} <span className="text-[color:var(--muted)]">· {d.trips} trips</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-3">
                  {d.languages.map(l => <span key={l} className="text-[10px] tracking-wider uppercase bg-gray-100 px-2 py-0.5 rounded-full">{l}</span>)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Testimonials */}
      <Section className="bg-[color:var(--forest)] text-white py-24">
        <div className="container-x">
          <div className="eyebrow text-[color:var(--gold)]">{t.sections.testimonials}</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
            {[
              {n:"Ishita Roy", q:"They handed us Darjeeling like a poem — the tea garden dawn, the toy train, and a driver who felt like a friend."},
              {n:"Marcus Weber", q:"Sandakphu at sunrise with four peaks glowing. The luxury lodge and the guide were faultless."},
              {n:"Priya Menon", q:"Booking was instant. The Fortuner was spotless. We watched clouds spill over the Batasia loop."},
            ].map(x => (
              <div key={x.n} className="border border-white/10 rounded-2xl p-6 bg-white/5 backdrop-blur">
                <div className="flex gap-1 text-[color:var(--gold)]">{Array.from({length:5}).map((_,i)=><Star key={i} size={14} fill="currentColor" strokeWidth={0}/>)}</div>
                <p className="font-display text-2xl leading-snug mt-3">"{x.q}"</p>
                <div className="text-sm text-white/70 mt-4">{x.n}</div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* FAQ */}
      <Section className="container-x py-24">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4">
            <div className="eyebrow">Answers</div>
            <h2 className="font-display text-4xl sm:text-5xl mt-2">{t.sections.faq}</h2>
          </div>
          <div className="md:col-span-8 divide-y divide-gray-200">
            {[
              {q:"When is the best time to visit?", a:"October – March for clear Kanchenjunga sunrises. April – May for tea plucking. Skip July–August for heavy rain."},
              {q:"Are your drivers verified?", a:"Every driver is background-checked, license-verified, and rated by real travellers. Look for the shield badge."},
              {q:"Can I book for a group?", a:"Yes — Tempo Travellers and multiple SUVs can be booked for groups up to 30."},
              {q:"Do you support Bengali or Hindi?", a:"Yes. Switch from the language selector in the top navigation. Nepali coming soon."},
            ].map((f,i)=>(
              <details key={i} className="py-5 group" data-testid={`faq-${i}`}>
                <summary className="cursor-pointer flex items-center justify-between font-medium text-lg list-none">
                  <span>{f.q}</span><span className="text-2xl group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="text-[color:var(--ink2)] mt-3 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>
    </div>
  );
}
