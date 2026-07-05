import React from "react";
import { MapPin, Instagram, Facebook, Twitter, Mountain } from "lucide-react";
import { useApp } from "@/context/AppContext";

export const Footer = () => {
  const { t } = useApp();
  return (
    <footer data-testid="site-footer" className="relative bg-[#1B241E] text-white/85 mt-24">
      <div className="container-x py-20 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"><Mountain size={18}/></div>
            <div>
              <div className="font-display text-3xl">{t.brand}</div>
              <div className="text-[11px] tracking-[0.3em] uppercase text-white/50">{t.tagline}</div>
            </div>
          </div>
          <p className="mt-6 text-sm text-white/70 max-w-md leading-relaxed">A love letter to the misty hills — curated by locals, powered by verified drivers, and stitched together with warm hospitality.</p>
          <div className="flex items-center gap-3 mt-6">
            <a href="#" className="w-9 h-9 rounded-full bg-white/8 flex items-center justify-center hover:bg-white/15"><Instagram size={16}/></a>
            <a href="#" className="w-9 h-9 rounded-full bg-white/8 flex items-center justify-center hover:bg-white/15"><Facebook size={16}/></a>
            <a href="#" className="w-9 h-9 rounded-full bg-white/8 flex items-center justify-center hover:bg-white/15"><Twitter size={16}/></a>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="eyebrow text-[color:var(--gold)]">Explore</div>
          <ul className="mt-4 space-y-2 text-sm">
            <li>Packages</li><li>Destinations</li><li>Fleet</li><li>Hotels</li><li>AI Planner</li>
          </ul>
        </div>
        <div className="md:col-span-2">
          <div className="eyebrow text-[color:var(--gold)]">Company</div>
          <ul className="mt-4 space-y-2 text-sm">
            <li>About</li><li>Drivers</li><li>Partners</li><li>Careers</li><li>Press</li>
          </ul>
        </div>
        <div className="md:col-span-3">
          <div className="eyebrow text-[color:var(--gold)]">Newsletter</div>
          <p className="text-sm text-white/60 mt-3">Sunrise updates, tea harvests, hidden gems.</p>
          <div className="mt-3 flex gap-2">
            <input data-testid="newsletter-input" placeholder="you@hills.com" className="flex-1 bg-white/8 border border-white/10 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-white/30" />
            <button data-testid="newsletter-btn" className="bg-[color:var(--gold)] text-[color:var(--forest)] px-4 rounded-full text-sm font-medium">Join</button>
          </div>
          <p className="text-xs text-white/40 mt-6 flex items-center gap-1"><MapPin size={12}/> Chowrasta, Darjeeling · WB, India</p>
        </div>
      </div>
      <div className="border-t border-white/8">
        <div className="container-x py-6 flex flex-col md:flex-row items-center justify-between text-xs text-white/50">
          <div>© {new Date().getFullYear()} Darjeeling Premium · All rights reserved.</div>
          <div className="flex gap-5 mt-2 md:mt-0">
            <a>Privacy</a><a>Terms</a><a>Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
