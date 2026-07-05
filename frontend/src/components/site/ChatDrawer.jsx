import React, { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { useApp } from "@/context/AppContext";

export const ChatDrawer = ({ bookingId, driverName, open, onClose }) => {
  const { token, api } = useApp();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const wsRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!open || !bookingId || !token) return;
    // load history
    api.get(`/chat/${bookingId}`).then(r=>setMessages(r.data)).catch(()=>{});
    const base = process.env.REACT_APP_BACKEND_URL.replace(/^http/, "ws");
    const ws = new WebSocket(`${base}/api/ws/chat/${bookingId}?token=${token}`);
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      setMessages(m => [...m, msg]);
    };
    wsRef.current = ws;
    return () => ws.close();
  }, [open, bookingId, token]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = () => {
    if (!text.trim() || !wsRef.current || wsRef.current.readyState !== 1) return;
    wsRef.current.send(JSON.stringify({ text }));
    setText("");
  };

  if (!open) return null;
  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-96 z-50 bg-white shadow-2xl border-l border-gray-100 flex flex-col" data-testid="chat-drawer">
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <div className="flex items-center gap-2"><MessageCircle size={18} className="text-[color:var(--tea)]"/><div className="font-display text-xl">{driverName || "Chat"}</div></div>
        <button onClick={onClose} data-testid="chat-close"><X size={18}/></button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-[color:var(--subtle)]">
        {messages.map(m => (
          <div key={m.id} className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.role === "driver" ? "bg-white self-start" : "bg-[color:var(--forest)] text-white self-end ml-auto"}`}>
            <div className="text-[10px] opacity-70 mb-0.5">{m.sender_name}</div>
            {m.text}
          </div>
        ))}
        <div ref={bottomRef}/>
      </div>
      <div className="p-3 border-t border-gray-100 flex gap-2">
        <input data-testid="chat-input" value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Type a message..." className="flex-1 bg-gray-50 rounded-full px-4 py-2 text-sm outline-none"/>
        <button onClick={send} data-testid="chat-send" className="w-10 h-10 rounded-full bg-[color:var(--forest)] text-white flex items-center justify-center"><Send size={14}/></button>
      </div>
    </div>
  );
};
