import React, { useEffect, useState } from "react";
import { Bell, Check } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";

export const NotificationBell = () => {
  const { api, user } = useApp();
  const [items, setItems] = useState([]);
  const load = () => user && api.get("/notifications").then(r=>setItems(r.data)).catch(()=>{});
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [user]);
  if (!user) return null;
  const unread = items.filter(i=>!i.read).length;
  const markAll = async () => { await api.post("/notifications/read-all"); load(); };
  return (
    <Popover>
      <PopoverTrigger data-testid="notif-bell" className="relative w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center">
        <Bell size={16}/>
        {unread > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[color:var(--sunrise)] text-white text-[10px] flex items-center justify-center">{unread}</span>}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="p-3 flex items-center justify-between border-b border-gray-100">
          <div className="font-medium text-sm">Notifications</div>
          <button onClick={markAll} className="text-xs text-[color:var(--tea)] hover:underline flex items-center gap-1"><Check size={12}/> Mark all read</button>
        </div>
        <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
          {items.length === 0 && <div className="p-6 text-sm text-center text-[color:var(--muted)]">No notifications yet.</div>}
          {items.map(n => (
            <div key={n.id} data-testid={`notif-${n.id}`} className={`p-3 text-sm ${n.read ? "opacity-70" : "bg-[color:var(--subtle)]"}`}>
              <div className="font-medium">{n.title}</div>
              <div className="text-xs text-[color:var(--ink2)] mt-0.5">{n.body}</div>
              <div className="text-[10px] text-[color:var(--muted)] mt-1">{new Date(n.created_at).toLocaleString()}</div>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};
