import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, Globe, ChevronDown, MapPin } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LANGS } from "@/i18n";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { NotificationBell } from "@/components/site/NotificationBell";

export const Navbar = () => {
  const { t, lang, setLang, user, logout } = useApp();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", on);
    return () => window.removeEventListener("scroll", on);
  }, []);

  const links = [
    { to: "/", label: t.nav.home },
    { to: "/packages", label: t.nav.packages },
    { to: "/destinations", label: t.nav.destinations },
    { to: "/vehicles", label: t.nav.vehicles },
    { to: "/ai-planner", label: t.nav.ai },
    { to: "/blog", label: "Blog" },
  ];

  const dashboardPath = user ? (user.role === "driver" ? "/driver" : user.role === "admin" ? "/admin" : "/me") : "/login";

  return (
    <header data-testid="site-navbar" className={`fixed top-0 left-0 right-0 z-50 transition-all ${scrolled ? "bg-white/85 backdrop-blur-xl border-b border-gray-100" : "bg-transparent"}`}>
      <div className="container-x flex items-center justify-between h-20">
        <Link to="/" data-testid="brand-logo" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-[color:var(--forest)] text-white flex items-center justify-center">
            <MapPin size={16} />
          </div>
          <div className="leading-none">
            <div className="font-display text-2xl tracking-tight">{t.brand}</div>
            <div className="text-[10px] tracking-[0.28em] uppercase text-[color:var(--muted)]">{t.tagline}</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <Link key={l.to} to={l.to} data-testid={`nav-link-${l.to.replace("/","home")}`} className="text-sm text-[color:var(--ink)] hover:text-[color:var(--tea)] transition-colors">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger data-testid="lang-selector" className="inline-flex items-center gap-1 text-sm text-[color:var(--ink)] hover:text-[color:var(--tea)]">
              <Globe size={16} /> {LANGS.find(l=>l.code===lang)?.label} <ChevronDown size={14}/>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {LANGS.map(l => (
                <DropdownMenuItem key={l.code} data-testid={`lang-opt-${l.code}`} onClick={() => setLang(l.code)}>
                  {l.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {user ? (
            <div className="flex items-center gap-2">
              <NotificationBell/>
              <button data-testid="dashboard-btn" onClick={() => nav(dashboardPath)} className="btn-outline text-sm px-4 py-2">{t.nav.dashboard}</button>
              <button data-testid="logout-btn" onClick={() => { logout(); nav("/"); }} className="text-sm text-[color:var(--muted)] hover:text-[color:var(--ink)] px-2">{t.nav.logout}</button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" data-testid="login-btn" className="text-sm text-[color:var(--ink)] hover:text-[color:var(--tea)]">{t.nav.login}</Link>
              <Link to="/register" data-testid="register-btn" className="btn-primary text-sm">{t.nav.register}</Link>
            </div>
          )}
        </div>

        <button data-testid="mobile-menu-btn" className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="container-x py-4 flex flex-col gap-3">
            {links.map(l => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="py-1.5 text-[color:var(--ink)]">{l.label}</Link>
            ))}
            <div className="flex gap-2 pt-2 border-t border-gray-100">
              {LANGS.map(l => (
                <button key={l.code} data-testid={`mobile-lang-${l.code}`} onClick={() => setLang(l.code)} className={`px-3 py-1 rounded-full text-sm ${lang===l.code ? "bg-[color:var(--forest)] text-white" : "bg-gray-100"}`}>{l.label}</button>
              ))}
            </div>
            <div className="flex gap-2">
              {user ? (
                <>
                  <button onClick={() => { nav(dashboardPath); setOpen(false); }} className="btn-outline text-sm w-full">{t.nav.dashboard}</button>
                  <button onClick={() => { logout(); setOpen(false); }} className="btn-primary text-sm w-full">{t.nav.logout}</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="btn-outline text-sm w-full text-center">{t.nav.login}</Link>
                  <Link to="/register" onClick={() => setOpen(false)} className="btn-primary text-sm w-full text-center">{t.nav.register}</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
