import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Sparkles, Loader2 } from "lucide-react";

const INTERESTS = ["nature","tea","sunrise","heritage","adventure","photography","food","monasteries"];

export default function AIPlanner() {
  const { t, API } = useApp();
  const [days, setDays] = useState(3);
  const [travelers, setTravelers] = useState(2);
  const [budget, setBudget] = useState("premium");
  const [selected, setSelected] = useState(["nature","sunrise","tea"]);
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);

  const toggle = (i) => setSelected(s => s.includes(i) ? s.filter(x=>x!==i) : [...s, i]);

  const run = async () => {
    setLoading(true); setOutput(""); setPlan(null);
    try {
      const resp = await fetch(`${API}/ai/plan`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ days, travelers, budget, interests: selected }),
      });
      const reader = resp.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        setOutput(buf);
      }
      try {
        const jsonStart = buf.indexOf("{");
        const jsonEnd = buf.lastIndexOf("}");
        if (jsonStart >= 0 && jsonEnd > jsonStart) {
          setPlan(JSON.parse(buf.slice(jsonStart, jsonEnd + 1)));
        }
      } catch {}
    } catch (e) {
      setOutput("Sorry — the AI planner is unavailable right now.");
    } finally { setLoading(false); }
  };

  return (
    <div className="pt-32 pb-24 container-x">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5">
          <div className="eyebrow">AI Curator</div>
          <h1 className="font-display text-5xl mt-2">{t.ai.title}</h1>
          <p className="text-[color:var(--ink2)] mt-3">{t.ai.sub}</p>

          <div className="bg-white border border-gray-100 rounded-3xl p-6 md:p-8 mt-8 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <label className="block"><span className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)]">{t.ai.days}</span>
                <input data-testid="ai-days" type="number" min={1} max={10} value={days} onChange={e=>setDays(+e.target.value)} className="w-full mt-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none"/>
              </label>
              <label className="block"><span className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)]">{t.ai.travelers}</span>
                <input data-testid="ai-travelers" type="number" min={1} max={20} value={travelers} onChange={e=>setTravelers(+e.target.value)} className="w-full mt-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none"/>
              </label>
            </div>
            <div>
              <div className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)] mb-2">{t.ai.budget}</div>
              <div className="flex gap-2">
                {["budget","comfort","premium","luxury"].map(b=>(
                  <button key={b} data-testid={`budget-${b}`} onClick={()=>setBudget(b)} className={`px-3 py-1.5 rounded-full text-xs capitalize ${budget===b ? "bg-[color:var(--forest)] text-white" : "bg-gray-100"}`}>{b}</button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted)] mb-2">{t.ai.interests}</div>
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map(i => (
                  <button key={i} data-testid={`int-${i}`} onClick={()=>toggle(i)} className={`px-3 py-1.5 rounded-full text-xs capitalize ${selected.includes(i) ? "bg-[color:var(--tea)] text-white" : "bg-gray-100"}`}>{i}</button>
                ))}
              </div>
            </div>
            <button data-testid="ai-run" disabled={loading} onClick={run} className="btn-primary w-full justify-center">
              {loading ? <Loader2 size={16} className="animate-spin"/> : <Sparkles size={16}/>} {t.ai.generate}
            </button>
          </div>
        </div>

        <div className="md:col-span-7">
          <div className="bg-white border border-gray-100 rounded-3xl p-6 md:p-8 min-h-[520px]">
            {!output && !plan && (
              <div className="h-full flex flex-col items-center justify-center text-center text-[color:var(--muted)] py-24">
                <Sparkles size={28} className="text-[color:var(--gold)]"/>
                <div className="font-display text-2xl mt-4 text-[color:var(--ink)]">Your itinerary will appear here</div>
                <div className="text-sm mt-1">Powered by Claude Sonnet 4.5</div>
              </div>
            )}
            {plan ? (
              <div data-testid="ai-plan-out">
                <div className="eyebrow">Draft itinerary</div>
                <h2 className="font-display text-4xl mt-2">{plan.title}</h2>
                <p className="text-[color:var(--ink2)] mt-3">{plan.summary}</p>
                <div className="mt-3 text-sm"><span className="text-[color:var(--muted)]">Estimated cost:</span> <span className="font-mono2">₹{plan.estimated_cost_inr?.toLocaleString()}</span></div>
                <div className="mt-6 space-y-4">
                  {plan.days?.map(d => (
                    <div key={d.day} className="border border-gray-100 rounded-2xl p-5">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-[color:var(--forest)] text-white text-xs flex items-center justify-center">D{d.day}</span>
                        <div className="font-display text-2xl">{d.theme}</div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3 text-sm">
                        <div><div className="text-[10px] uppercase tracking-[0.22em] text-[color:var(--muted)]">Morning</div><div>{d.morning}</div></div>
                        <div><div className="text-[10px] uppercase tracking-[0.22em] text-[color:var(--muted)]">Afternoon</div><div>{d.afternoon}</div></div>
                        <div><div className="text-[10px] uppercase tracking-[0.22em] text-[color:var(--muted)]">Evening</div><div>{d.evening}</div></div>
                      </div>
                      <div className="text-xs text-[color:var(--ink2)] mt-3"><b>Stay:</b> {d.stay} · <b>Tip:</b> {d.tips}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              output && <pre className="font-mono2 text-xs whitespace-pre-wrap text-[color:var(--ink2)]">{output}</pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
