import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { MapPin, CalendarDays, Users, Car, ShieldCheck, Share2, Copy, MessageCircle, Twitter, Mountain } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const FALLBACK = "https://images.pexels.com/photos/103875/pexels-photo-103875.jpeg?auto=compress&cs=tinysrgb&h=1200&w=1920";

export default function TripShare() {
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [err, setErr] = useState(null);
  const url = window.location.href;

  useEffect(() => {
    axios.get(`${API}/trips/public/${id}`).then(r => setTrip(r.data)).catch(e => setErr(e.response?.status === 404 ? "not_found" : "error"));
  }, [id]);

  const copy = async () => { await navigator.clipboard.writeText(url); toast.success("Link copied"); };
  const shareText = trip ? `Just booked ${trip.package?.title || "a trip to Darjeeling"} — the queen of the Himalayas awaits ✨` : "";

  if (err === "not_found") {
    return (
      <div className="pt-40 pb-24 container-x text-center">
        <Mountain size={40} className="mx-auto text-[color:var(--tea)]"/>
        <h1 className="font-display text-4xl mt-4">Trip not found</h1>
        <p className="text-[color:var(--muted)] mt-2">This link may have expired.</p>
        <Link to="/" className="btn-primary mt-6 inline-flex">Explore Darjeeling</Link>
      </div>
    );
  }
  if (!trip) return <div className="pt-40 container-x">Loading…</div>;

  const hero = trip.package?.image || FALLBACK;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden pt-40 pb-24 md:pt-56 md:pb-32">
        <div className="absolute inset-0 -z-10">
          <img src={hero} className="w-full h-full object-cover kenburns" alt=""/>
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-white"/>
        </div>
        <div className="container-x text-white">
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.8}}>
            <div className="text-xs tracking-[0.28em] uppercase text-[color:var(--gold)]">A Darjeeling story</div>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl leading-[0.95] mt-4 max-w-4xl">
              {trip.traveler}'s <em className="not-italic text-[color:var(--gold)]">Himalayan escape</em>
            </h1>
            <p className="mt-4 text-white/85 text-lg max-w-2xl">{trip.package?.title || `A ${trip.booking_type} journey through the misty hills.`}</p>
          </motion.div>
        </div>
      </section>

      {/* Details */}
      <section className="container-x -mt-16 relative z-10">
        <div className="glass rounded-3xl p-6 md:p-8 grid grid-cols-2 md:grid-cols-4 gap-6" data-testid="trip-summary">
          {[
            { i: MapPin, l: "Pickup", v: trip.pickup, c: "var(--tea)" },
            { i: MapPin, l: "Destination", v: trip.drop || trip.package?.title, c: "var(--sunrise)" },
            { i: CalendarDays, l: "Date", v: trip.date, c: "var(--mountain)" },
            { i: Users, l: "Guests", v: `${trip.passengers} ${trip.passengers > 1 ? "travellers" : "traveller"}`, c: "var(--tea)" },
          ].map((x,i) => (
            <div key={i}>
              <div className="w-9 h-9 rounded-full flex items-center justify-center mb-3" style={{background: `color-mix(in oklab, ${x.c} 15%, white)`}}><x.i size={16} style={{color:x.c}}/></div>
              <div className="text-[10px] tracking-[0.22em] uppercase text-[color:var(--muted)]">{x.l}</div>
              <div className="font-display text-xl mt-0.5">{x.v || "—"}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="container-x py-20 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-7">
          <div className="eyebrow">The journey</div>
          <h2 className="font-display text-4xl sm:text-5xl mt-2">{trip.package ? trip.package.title : `${trip.booking_type} adventure`}</h2>
          {trip.package?.description && <p className="text-[color:var(--ink2)] leading-relaxed mt-4">{trip.package.description}</p>}
          {trip.package?.includes?.length ? (
            <div className="mt-6">
              <div className="text-xs tracking-[0.22em] uppercase text-[color:var(--muted)] mb-3">What's included</div>
              <div className="flex flex-wrap gap-2">
                {trip.package.includes.map((x,i) => <span key={i} className="text-sm bg-[color:var(--subtle)] px-3 py-1.5 rounded-full">{x}</span>)}
              </div>
            </div>
          ) : null}
          <div className="mt-8 flex items-center gap-3 text-sm text-[color:var(--ink2)]">
            <Car size={16} className="text-[color:var(--tea)]"/> {trip.vehicle_type} · <ShieldCheck size={14} className="text-[color:var(--tea)]"/> {trip.driver_name || "Verified driver assigned"}
          </div>
        </div>

        <div className="md:col-span-5">
          <div className="sticky top-28 bg-white border border-gray-100 rounded-3xl p-6">
            <div className="flex items-center gap-2"><Share2 size={16} className="text-[color:var(--tea)]"/><h3 className="font-display text-2xl">Share this trip</h3></div>
            <p className="text-sm text-[color:var(--ink2)] mt-2">Let friends know where the clouds took you.</p>
            <div className="flex flex-col gap-2 mt-4">
              <button data-testid="share-copy" onClick={copy} className="btn-outline justify-center"><Copy size={14}/> Copy link</button>
              <a data-testid="share-wa" href={`https://wa.me/?text=${encodeURIComponent(shareText + " " + url)}`} target="_blank" rel="noreferrer" className="btn-outline justify-center bg-[#25D366]/10 border-[#25D366]/30 text-[#128C7E]"><MessageCircle size={14}/> WhatsApp</a>
              <a data-testid="share-tw" href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer" className="btn-outline justify-center bg-black/5 border-black/20 text-black"><Twitter size={14}/> Twitter / X</a>
            </div>
            <div className="border-t border-gray-100 my-6"/>
            <Link to="/packages" className="btn-primary w-full justify-center">Plan your own trip</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
