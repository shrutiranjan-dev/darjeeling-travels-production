import React, { useEffect, useState } from "react";
import { AlertOctagon, Phone, X, MapPin } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const SOSButton = () => {
  const { api, user } = useApp();
  const [open, setOpen] = useState(false);
  const [helpline, setHelpline] = useState({ police: "100", hospital: "102", tourist: "1363" });
  const [ec, setEc] = useState({ name: "", phone: "", relation: "Family" });
  const [savedEc, setSavedEc] = useState(null);

  useEffect(() => {
    if (user) api.get("/auth/me").then(r=>setSavedEc(r.data.emergency_contact)).catch(()=>{});
  }, [user]);

  if (!user || user.role !== "tourist") return null;

  const trigger = () => {
    setOpen(true);
    navigator.geolocation?.getCurrentPosition(async (pos) => {
      try {
        const r = await api.post("/sos", { lat: pos.coords.latitude, lng: pos.coords.longitude });
        setHelpline(r.data.helpline);
        toast.success("SOS sent · Help notified");
      } catch { toast.error("SOS failed — call 1363"); }
    }, async () => {
      try {
        const r = await api.post("/sos", {});
        setHelpline(r.data.helpline);
      } catch {}
    });
  };

  const saveEc = async () => {
    await api.post("/profile/emergency-contact", ec);
    setSavedEc(ec); toast.success("Emergency contact saved");
  };

  return (
    <>
      <button data-testid="sos-btn" onClick={trigger} className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-red-600 text-white shadow-2xl hover:scale-105 transition-transform flex items-center justify-center">
        <AlertOctagon size={22}/>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="font-display text-3xl text-red-600 flex items-center gap-2"><AlertOctagon/> SOS Activated</DialogTitle></DialogHeader>
          <p className="text-sm text-[color:var(--ink2)]">Help is on the way. Location shared with your emergency contact and platform team.</p>
          <div className="grid grid-cols-3 gap-3 mt-2">
            {Object.entries(helpline).map(([k,v]) => (
              <a key={k} href={`tel:${v}`} className="bg-[color:var(--subtle)] rounded-xl p-3 text-center hover:bg-red-50">
                <Phone size={16} className="mx-auto text-red-600"/>
                <div className="text-xs uppercase tracking-wider mt-1">{k}</div>
                <div className="font-mono2 text-lg">{v}</div>
              </a>
            ))}
          </div>
          <div className="border-t border-gray-100 pt-4 mt-2">
            <div className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)] mb-2">Emergency contact</div>
            {savedEc?.phone ? (
              <div className="text-sm bg-[color:var(--subtle)] rounded-xl p-3 flex items-center justify-between">
                <div><b>{savedEc.name}</b> <span className="text-[color:var(--muted)]">· {savedEc.relation}</span><div className="font-mono2 text-sm">{savedEc.phone}</div></div>
                <button onClick={()=>setSavedEc(null)} className="text-xs text-[color:var(--muted)]"><X size={14}/></button>
              </div>
            ) : (
              <div className="space-y-2">
                <input data-testid="ec-name" placeholder="Contact name" value={ec.name} onChange={e=>setEc({...ec, name:e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm"/>
                <input data-testid="ec-phone" placeholder="Phone number" value={ec.phone} onChange={e=>setEc({...ec, phone:e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm"/>
                <button data-testid="ec-save" onClick={saveEc} className="btn-outline text-sm w-full justify-center">Save contact</button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
