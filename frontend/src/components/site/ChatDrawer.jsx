import React, { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X, Check, CheckCheck } from "lucide-react";
import { useApp } from "@/context/AppContext";

export const ChatDrawer = ({ bookingId, driverName, open, onClose }) => {
  const { token, api, user } = useApp();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [peerTyping, setPeerTyping] = useState(false);
  const wsRef = useRef(null);
  const bottomRef = useRef(null);
  const typingTimer = useRef(null);

  useEffect(() => {
    if (!open || !bookingId || !token) return;
    api.get(`/chat/${bookingId}`).then(r=>setMessages(r.data)).catch(()=>{});
    const base = process.env.REACT_APP_BACKEND_URL.replace(/^http/, "ws");
    const ws = new WebSocket(`${base}/api/ws/chat/${bookingId}?token=${token}`);
    ws.onopen = () => ws.send(JSON.stringify({ kind: "read" }));
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.kind === "typing") {
        if (msg.sender_id !== user?.id) {
          setPeerTyping(true);
          clearTimeout(typingTimer.current);
          typingTimer.current = setTimeout(() => setPeerTyping(false), 2500);
        }
      } else if (msg.kind === "read") {
        if (msg.reader_id !== user?.id) {
          setMessages(ms => ms.map(m => m.sender_id === user?.id ? { ...m, read_by: [...new Set([...(m.read_by||[]), msg.reader_id])] } : m));
        }
      } else {
        setMessages(m => [...m, msg]);
        // If message is from peer, immediately send read receipt
        if (msg.sender_id !== user?.id && ws.readyState === 1) ws.send(JSON.stringify({ kind: "read" }));
      }
    };
    wsRef.current = ws;
    return () => { clearTimeout(typingTimer.current); ws.close(); };
  }, [open, bookingId, token, user?.id]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, peerTyping]);

  const send = () => {
    if (!text.trim() || !wsRef.current || wsRef.current.readyState !== 1) return;
    wsRef.current.send(JSON.stringify({ text }));
    setText("");
  };
  const onType = (v) => {
    setText(v);
    if (wsRef.current?.readyState === 1) wsRef.current.send(JSON.stringify({ kind: "typing" }));
  };

  if (!open) return null;
  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-96 z-50 bg-white shadow-2xl border-l border-gray-100 flex flex-col" data-testid="chat-drawer">
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <MessageCircle size={18} className="text-[color:var(--tea)]"/>
          <div>
            <div className="font-display text-xl leading-none">{driverName || "Chat"}</div>
            <div className="text-[10px] text-[color:var(--muted)] mt-0.5 h-3">{peerTyping ? "typing…" : "online"}</div>
          </div>
        </div>
        <button onClick={onClose} data-testid="chat-close"><X size={18}/></button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-[color:var(--subtle)] flex flex-col">
        {messages.map(m => {
          const mine = m.sender_id === user?.id;
          const isRead = mine && (m.read_by || []).length > 0;
          return (
            <div key={m.id} className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${mine ? "bg-[color:var(--forest)] text-white self-end" : "bg-white self-start"}`}>
              <div className="text-[10px] opacity-70 mb-0.5">{m.sender_name}</div>
              <div>{m.text}</div>
              {mine && (
                <div className="text-[10px] opacity-70 mt-0.5 flex items-center justify-end gap-1">
                  {isRead ? <><CheckCheck size={11}/> read</> : <><Check size={11}/> sent</>}
                </div>
              )}
            </div>
          );
        })}
        {peerTyping && <div className="max-w-[60%] rounded-2xl px-3 py-2 text-sm bg-white self-start text-[color:var(--muted)] italic">typing…</div>}
        <div ref={bottomRef}/>
      </div>
      <div className="p-3 border-t border-gray-100 flex gap-2">
        <input data-testid="chat-input" value={text} onChange={e=>onType(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Type a message..." className="flex-1 bg-gray-50 rounded-full px-4 py-2 text-sm outline-none"/>
        <button onClick={send} data-testid="chat-send" className="w-10 h-10 rounded-full bg-[color:var(--forest)] text-white flex items-center justify-center"><Send size={14}/></button>
      </div>
    </div>
  );
};
