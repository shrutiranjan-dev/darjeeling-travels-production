import React, { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";
import { Plus, Trash2, Upload as UploadIcon, Image as ImageIcon } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

const empty = {
  package: { title: "", category: "sunrise", duration: "1 Day", price_inr: 3000, rating: 4.8, reviews: 100, image: "", description: "", includes: [] },
  destination: { name: "", region: "Darjeeling", image: "", best_time: "Oct - Mar", entry_fee_inr: 0, description: "" },
  hotel: { name: "", stars: 4, image: "", price_inr: 5000, rating: 4.6, location: "Mall Road" },
  coupon: { code: "", description: "", percent_off: 10, flat_off_inr: 0, active: true },
};

const Uploader = ({ onDone }) => {
  const { api, API, token } = useApp();
  const [busy, setBusy] = useState(false);
  const upload = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData(); fd.append("file", file);
      const r = await fetch(`${API}/upload`, { method: "POST", body: fd, headers: { Authorization: `Bearer ${token}` } });
      const j = await r.json();
      onDone(`${API}${j.url.replace("/api","")}`); // The full URL
      toast.success("Uploaded");
    } catch { toast.error("Upload failed"); } finally { setBusy(false); }
  };
  return (
    <label className="btn-outline text-sm cursor-pointer">
      <UploadIcon size={14}/> {busy ? "Uploading..." : "Upload image"}
      <input data-testid="cms-upload" type="file" accept="image/*" hidden onChange={upload}/>
    </label>
  );
};

const Row = ({ item, fields, onDelete }) => (
  <div className="flex items-center justify-between border border-gray-100 rounded-xl p-3">
    <div className="flex items-center gap-3">
      {item.image && <img src={item.image} alt="" className="w-14 h-14 rounded-lg object-cover"/>}
      <div>
        <div className="font-medium text-sm">{item[fields[0]]}</div>
        <div className="text-xs text-[color:var(--muted)]">{fields.slice(1).map(f=>item[f]).filter(Boolean).join(" · ")}</div>
      </div>
    </div>
    <button onClick={onDelete} className="text-red-500 hover:bg-red-50 w-8 h-8 rounded-full flex items-center justify-center"><Trash2 size={14}/></button>
  </div>
);

const CrudTab = ({ label, kind, endpoint, listQuery, fields, showFields }) => {
  const { api } = useApp();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty[kind]);
  const refresh = () => api.get(listQuery).then(r=>setItems(r.data)).catch(()=>{});
  useEffect(() => { refresh(); }, []);
  const create = async () => {
    try { await api.post(endpoint, form); toast.success(`${label} created`); setForm(empty[kind]); refresh(); }
    catch (e) { toast.error(e.response?.data?.detail || "Failed"); }
  };
  const del = async (id) => { await api.delete(`${endpoint}/${id}`); refresh(); };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white border border-gray-100 rounded-2xl p-5">
        <div className="font-display text-2xl mb-3">New {label}</div>
        <div className="space-y-2">
          {fields.map(([key, type, placeholder]) => (
            type === "textarea" ? (
              <textarea key={key} data-testid={`cms-${kind}-${key}`} rows={3} placeholder={placeholder} value={form[key] ?? ""} onChange={e=>setForm({...form, [key]: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none"/>
            ) : (
              <input key={key} data-testid={`cms-${kind}-${key}`} type={type} placeholder={placeholder} value={form[key] ?? ""}
                onChange={e=>setForm({...form, [key]: type==="number" ? +e.target.value : e.target.value})}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none"/>
            )
          ))}
          {kind !== "coupon" && (
            <div className="flex items-center gap-2">
              <Uploader onDone={(url)=>setForm({...form, image: url})}/>
              {form.image && <img src={form.image} className="w-10 h-10 rounded object-cover" alt=""/>}
            </div>
          )}
          <button data-testid={`cms-create-${kind}`} onClick={create} className="btn-primary w-full justify-center mt-2"><Plus size={14}/> Create {label}</button>
        </div>
      </div>
      <div className="space-y-2">
        <div className="font-display text-2xl">Existing</div>
        {items.map(it => <Row key={it.id} item={it} fields={showFields} onDelete={()=>del(it.id)}/>)}
        {items.length === 0 && <div className="text-sm text-[color:var(--muted)]">Nothing yet.</div>}
      </div>
    </div>
  );
};

export default function AdminCMS() {
  const { user } = useApp();
  if (!user) return <div className="pt-32 container-x">Sign in required.</div>;
  if (user.role !== "admin") return <div className="pt-32 container-x">Admin only.</div>;
  return (
    <div className="pt-32 pb-24 container-x">
      <div className="eyebrow">CMS</div>
      <h1 className="font-display text-5xl mt-2">Content management</h1>
      <Tabs defaultValue="package" className="mt-8">
        <TabsList>
          <TabsTrigger value="package" data-testid="tab-package">Packages</TabsTrigger>
          <TabsTrigger value="destination" data-testid="tab-destination">Destinations</TabsTrigger>
          <TabsTrigger value="hotel" data-testid="tab-hotel">Hotels</TabsTrigger>
          <TabsTrigger value="coupon" data-testid="tab-coupon">Coupons</TabsTrigger>
        </TabsList>
        <TabsContent value="package" className="mt-6">
          <CrudTab label="Package" kind="package" endpoint="/admin/packages" listQuery="/packages"
            fields={[["title","text","Title"],["category","text","Category"],["duration","text","Duration"],["price_inr","number","Price (INR)"],["description","textarea","Description"]]}
            showFields={["title","category","duration"]}/>
        </TabsContent>
        <TabsContent value="destination" className="mt-6">
          <CrudTab label="Destination" kind="destination" endpoint="/admin/destinations" listQuery="/destinations"
            fields={[["name","text","Name"],["region","text","Region"],["best_time","text","Best time"],["entry_fee_inr","number","Entry fee (INR)"],["description","textarea","Description"]]}
            showFields={["name","region","best_time"]}/>
        </TabsContent>
        <TabsContent value="hotel" className="mt-6">
          <CrudTab label="Hotel" kind="hotel" endpoint="/admin/hotels" listQuery="/hotels"
            fields={[["name","text","Name"],["stars","number","Stars"],["price_inr","number","Price / night"],["location","text","Location"],["rating","number","Rating"]]}
            showFields={["name","location","stars"]}/>
        </TabsContent>
        <TabsContent value="coupon" className="mt-6">
          <CrudTab label="Coupon" kind="coupon" endpoint="/admin/coupons" listQuery="/coupons"
            fields={[["code","text","CODE"],["description","text","Description"],["percent_off","number","% off"],["flat_off_inr","number","Flat off (INR)"]]}
            showFields={["code","description"]}/>
        </TabsContent>
      </Tabs>
    </div>
  );
}
