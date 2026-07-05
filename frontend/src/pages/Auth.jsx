import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/lib/apiError";

export default function AuthPage({ mode = "login" }) {
  const { login, register } = useApp();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("tourist");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      if (mode === "login") {
        const u = await login(email, password);
        toast.success(`Welcome back, ${u.name.split(" ")[0]}`);
        nav(u.role === "driver" ? "/driver" : u.role === "admin" ? "/admin" : "/me");
      } else {
        const u = await register({ name, email, password, role });
        toast.success(`Welcome, ${u.name.split(" ")[0]}`);
        nav(role === "driver" ? "/driver" : "/me");
      }
    } catch (e) {
      toast.error(getApiErrorMessage(e, "Failed"));
    } finally { setBusy(false); }
  };

  return (
    <div className="pt-32 pb-24 container-x grid grid-cols-1 md:grid-cols-12 gap-10">
      <div className="md:col-span-6 hidden md:block relative rounded-3xl overflow-hidden min-h-[520px]">
        <img src="https://images.pexels.com/photos/26764486/pexels-photo-26764486.jpeg?auto=compress&cs=tinysrgb&h=1000&w=1200" alt="" className="absolute inset-0 w-full h-full object-cover"/>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"/>
        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
          <div className="eyebrow text-white/80">Belong to the hills</div>
          <div className="font-display text-4xl mt-2">Your Darjeeling begins here.</div>
        </div>
      </div>
      <div className="md:col-span-6">
        <div className="bg-white border border-gray-100 rounded-3xl p-8 md:p-10 max-w-md">
          <h1 className="font-display text-4xl">{mode==="login" ? "Sign in" : "Create account"}</h1>
          <p className="text-sm text-[color:var(--ink2)] mt-2">
            {mode==="login" ? "New here? " : "Have an account? "}
            <Link to={mode==="login" ? "/register" : "/login"} className="text-[color:var(--tea)] underline underline-offset-2">{mode==="login" ? "Register" : "Sign in"}</Link>
          </p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode==="register" && (
              <input data-testid="auth-name" required placeholder="Full name" value={name} onChange={e=>setName(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[color:var(--tea)]"/>
            )}
            <input data-testid="auth-email" required type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[color:var(--tea)]"/>
            <input data-testid="auth-password" required type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[color:var(--tea)]"/>
            {mode==="register" && (
              <div className="flex gap-2">
                {[["tourist","Tourist"],["driver","Driver"]].map(([id,l])=>(
                  <button key={id} type="button" data-testid={`role-${id}`} onClick={()=>setRole(id)} className={`flex-1 py-2 rounded-full text-sm ${role===id ? "bg-[color:var(--forest)] text-white" : "bg-gray-100"}`}>{l}</button>
                ))}
              </div>
            )}
            <button data-testid="auth-submit" disabled={busy} className="btn-primary w-full justify-center">{busy ? "..." : mode==="login" ? "Sign in" : "Create account"}</button>
          </form>
          <div className="text-xs text-[color:var(--muted)] mt-6 border-t border-gray-100 pt-4">
            Demo · <span className="font-mono2">tourist@demo.com</span> · <span className="font-mono2">driver@demo.com</span> · <span className="font-mono2">admin@demo.com</span> · password <span className="font-mono2">password123</span>
          </div>
        </div>
      </div>
    </div>
  );
}
