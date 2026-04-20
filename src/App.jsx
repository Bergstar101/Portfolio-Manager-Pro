import { useState, useRef, useEffect } from "react";

const SAMPLE_DEPOTS = {
  A: {
    name: "Depot A",
    color: "#c8f04a",
    positions: [
      { name: "MSCI World ETF (EUNL)", type: "ETF", value: 12000, ter: 0.2, region: "Global", sector: "Breit" },
      { name: "Apple Inc.", type: "Aktie", value: 3500, ter: 0, region: "USA", sector: "Technologie" },
      { name: "NVIDIA Corp.", type: "Aktie", value: 2800, ter: 0, region: "USA", sector: "Technologie" },
      { name: "Bitcoin", type: "Krypto", value: 1500, ter: 0, region: "Global", sector: "Krypto" },
    ],
  },
  B: {
    name: "Depot B",
    color: "#4af0c8",
    positions: [
      { name: "FTSE All-World (VWCE)", type: "ETF", value: 20000, ter: 0.22, region: "Global", sector: "Breit" },
      { name: "EM IMI ETF (SPYM)", type: "ETF", value: 4000, ter: 0.18, region: "Emerging Markets", sector: "Breit" },
      { name: "Ethereum", type: "Krypto", value: 2000, ter: 0, region: "Global", sector: "Krypto" },
    ],
  },
  C: {
    name: "Depot C",
    color: "#f0a84a",
    positions: [
      { name: "S&P 500 ETF (SXR8)", type: "ETF", value: 8000, ter: 0.07, region: "USA", sector: "Breit" },
      { name: "Euro Stoxx 50 ETF", type: "ETF", value: 3000, ter: 0.1, region: "Europa", sector: "Breit" },
      { name: "Microsoft Corp.", type: "Aktie", value: 2500, ter: 0, region: "USA", sector: "Technologie" },
      { name: "Realty Income", type: "Aktie", value: 1500, ter: 0, region: "USA", sector: "Immobilien" },
      { name: "Gold ETC", type: "ETC", value: 2000, ter: 0.15, region: "Global", sector: "Rohstoffe" },
    ],
  },
};

const COLORS_PIE = ["#c8f04a", "#4af0c8", "#f0a84a", "#f04a4a", "#4a8af0", "#c84af0", "#f04ac8"];
const fmt = (v) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);
const pct = (v, t) => ((v / t) * 100).toFixed(1) + "%";

function DonutChart({ data, total, size = 120, label }) {
  const cx = size / 2, cy = size / 2, r = size * 0.37, sw = size * 0.16;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const slices = data.map((d, i) => {
    const dash = (d.value / total) * circ;
    const s = { ...d, dash, offset, color: COLORS_PIE[i % COLORS_PIE.length] };
    offset += dash;
    return s;
  });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#161e16" strokeWidth={sw} />
      {slices.map((s, i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth={sw}
          strokeDasharray={`${s.dash} ${circ - s.dash}`}
          strokeDashoffset={-s.offset + circ / 4}
          style={{ transition: "all 0.5s ease" }} />
      ))}
      {label && <>
        <text x={cx} y={cy - 4} textAnchor="middle" fill="#6a9a6a" fontSize={size * 0.09} fontFamily="'Space Mono',monospace">{label}</text>
        <text x={cx} y={cy + 10} textAnchor="middle" fill="#e8f5d0" fontSize={size * 0.09} fontFamily="'Space Mono',monospace">{fmt(total)}</text>
      </>}
    </svg>
  );
}

function BarCompare({ label, values, max, colors }) {
  return (
    <div style={{ marginBottom: "10px" }}>
      <div style={{ fontSize: "11px", color: "#4a6a4a", fontFamily: "'Space Mono',monospace", marginBottom: "5px" }}>{label}</div>
      {values.map((v, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
          <div style={{ width: "12px", height: "12px", borderRadius: "3px", background: colors[i], flexShrink: 0 }} />
          <div style={{ flex: 1, background: "#0f1410", borderRadius: "3px", height: "8px", overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: "3px", background: colors[i],
              width: `${(v / max) * 100}%`, transition: "width 0.6s ease",
            }} />
          </div>
          <div style={{ fontSize: "11px", color: "#e8f5d0", fontFamily: "'Space Mono',monospace", width: "70px", textAlign: "right" }}>
            {typeof v === "number" && v > 100 ? fmt(v) : v.toFixed ? v.toFixed(3) + "%" : v}
          </div>
        </div>
      ))}
    </div>
  );
}

function PositionInput({ positions, setPositions }) {
  const [form, setForm] = useState({ name: "", type: "ETF", value: "", ter: "", region: "", sector: "" });
  const add = () => {
    if (!form.name || !form.value) return;
    setPositions([...positions, { ...form, value: parseFloat(form.value), ter: parseFloat(form.ter) || 0 }]);
    setForm({ name: "", type: "ETF", value: "", ter: "", region: "", sector: "" });
  };
  const inp = (key, placeholder) => (
    <input key={key} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}
      placeholder={placeholder}
      style={{ background: "#0a0f0a", border: "1px solid #1a2a1a", borderRadius: "6px", padding: "7px 9px", color: "#e8f5d0", fontSize: "12px", fontFamily: "'Space Mono',monospace", outline: "none", width: "100%" }} />
  );
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", marginBottom: "6px" }}>
        {inp("name", "Name")}
        {inp("value", "Wert €")}
        {inp("ter", "TER %")}
        {inp("region", "Region")}
        {inp("sector", "Sektor")}
        <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
          style={{ background: "#0a0f0a", border: "1px solid #1a2a1a", borderRadius: "6px", padding: "7px 9px", color: "#e8f5d0", fontSize: "12px", fontFamily: "'Space Mono',monospace", outline: "none" }}>
          {["ETF", "Aktie", "Krypto", "ETC", "Anleihe", "Sonstiges"].map(t => <option key={t}>{t}</option>)}
        </select>
      </div>
      <button onClick={add} style={{ width: "100%", background: "#1a2f1a", border: "1px solid #2a4a2a", borderRadius: "6px", padding: "8px", color: "#c8f04a", fontSize: "11px", fontFamily: "'Space Mono',monospace", cursor: "pointer", fontWeight: "700" }}>
        + HINZUFÜGEN
      </button>
      <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "5px", maxHeight: "180px", overflowY: "auto" }}>
        {positions.map((p, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0a0f0a", borderRadius: "5px", padding: "6px 10px", border: "1px solid #141e14" }}>
            <div>
              <span style={{ color: "#c0e0a0", fontSize: "12px" }}>{p.name}</span>
              <span style={{ color: "#3a5a3a", fontSize: "10px", marginLeft: "6px" }}>{p.type}</span>
            </div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <span style={{ color: "#c8f04a", fontSize: "11px", fontFamily: "'Space Mono',monospace" }}>{fmt(p.value)}</span>
              <button onClick={() => setPositions(positions.filter((_, j) => j !== i))}
                style={{ background: "none", border: "none", color: "#f04a4a", cursor: "pointer", fontSize: "14px", lineHeight: 1 }}>×</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChatBubble({ role, content }) {
  const isUser = role === "user";
  return (
    <div style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start", marginBottom: "10px" }}>
      <div style={{
        maxWidth: "88%", background: isUser ? "#1a2f1a" : "#0d170d",
        border: `1px solid ${isUser ? "#2a4a2a" : "#162016"}`,
        borderRadius: isUser ? "10px 10px 2px 10px" : "10px 10px 10px 2px",
        padding: "9px 13px", color: "#e8f5d0", fontSize: "13px", lineHeight: "1.6",
        fontFamily: "'DM Sans',sans-serif", whiteSpace: "pre-wrap",
      }}>
        {!isUser && <span style={{ color: "#c8f04a", fontSize: "10px", fontFamily: "'Space Mono',monospace", display: "block", marginBottom: "3px" }}>▸ KI-ANALYST</span>}
        {content}
      </div>
    </div>
  );
}

export default function App() {
  const [depots, setDepots] = useState(SAMPLE_DEPOTS);
  const [activeDepot, setActiveDepot] = useState("A");
  const [tab, setTab] = useState("overview");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  const depotKeys = ["A", "B", "C"];
  const totals = Object.fromEntries(depotKeys.map(k => [k, depots[k].positions.reduce((s, p) => s + p.value, 0)]));
  const grandTotal = Object.values(totals).reduce((s, v) => s + v, 0);

  const getMetrics = (key) => {
    const pos = depots[key].positions;
    const total = totals[key];
    const terWeighted = pos.filter(p => p.ter > 0).reduce((s, p) => s + p.ter * p.value, 0) / total;
    const byType = pos.reduce((acc, p) => { acc[p.type] = (acc[p.type] || 0) + p.value; return acc; }, {});
    const byRegion = pos.reduce((acc, p) => { if (p.region) acc[p.region] = (acc[p.region] || 0) + p.value; return acc; }, {});
    const bySector = pos.reduce((acc, p) => { if (p.sector) acc[p.sector] = (acc[p.sector] || 0) + p.value; return acc; }, {});
    const usaShare = Object.entries(byRegion).filter(([k]) => k === "USA").reduce((s, [, v]) => s + v, 0) / total;
    const cryptoShare = (byType["Krypto"] || 0) / total;
    const etfShare = (byType["ETF"] || 0) / total;
    const diversity = Object.keys(byType).length + Object.keys(byRegion).length;
    return { terWeighted, byType, byRegion, bySector, usaShare, cryptoShare, etfShare, diversity, count: pos.length };
  };

  const buildContext = () => depotKeys.map(k => {
    const m = getMetrics(k);
    return `\n=== ${depots[k].name} (${fmt(totals[k])}) ===\n` +
      depots[k].positions.map(p => `- ${p.name} (${p.type}): ${fmt(p.value)}, TER: ${p.ter}%, Region: ${p.region}, Sektor: ${p.sector}`).join("\n") +
      `\nTER gewichtet: ${(m.terWeighted * 100).toFixed(3)}%\nUSA-Anteil: ${(m.usaShare * 100).toFixed(1)}%\nKrypto: ${(m.cryptoShare * 100).toFixed(1)}%`;
  }).join("\n");

  const sendMessage = async (custom) => {
    const msg = custom || input.trim();
    if (!msg || loading) return;
    setInput("");
    const newMsgs = [...messages, { role: "user", content: msg }];
    setMessages(newMsgs);
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `Du bist ein präziser Portfolio-Analyst für deutsche Privatanleger. Der Nutzer hat 3 Depots.
Analysiere kritisch: Diversifikation, Kosten (TER), Risiken, Überschneidungen zwischen Depots, und Optimierungspotenzial.
Schlage konkrete Verbesserungen und Strategien vor. Sei direkt, keine Floskeln. Max. 300 Wörter. Auf Deutsch.
${buildContext()}`,
          messages: newMsgs.map(m => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Fehler.";
      setMessages([...newMsgs, { role: "assistant", content: reply }]);
    } catch {
      setMessages([...newMsgs, { role: "assistant", content: "Verbindungsfehler. Bitte nochmal versuchen." }]);
    }
    setLoading(false);
  };

  const quickActions = ["Vergleiche alle 3 Depots", "Wo sind Überschneidungen?", "Welches Depot hat die beste Strategie?", "Wie optimiere ich die Kosten?", "Neue Strategien vorschlagen"];

  const DEPOT_COLORS = { A: "#c8f04a", B: "#4af0c8", C: "#f0a84a" };

  return (
    <div style={{ minHeight: "100vh", background: "#080d08", color: "#e8f5d0", fontFamily: "'DM Sans',sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ borderBottom: "1px solid #141e14", padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#080d08", position: "sticky", top: 0, zIndex: 10 }}>
        <div>
          <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "15px", fontWeight: "700", color: "#c8f04a", letterSpacing: "-0.02em" }}>◈ DEPOT.AI</div>
          <div style={{ fontSize: "10px", color: "#3a5a3a", marginTop: "1px" }}>3-Depot Portfolio Analyse</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "11px", color: "#3a5a3a", fontFamily: "'Space Mono',monospace" }}>GESAMT</div>
          <div style={{ fontSize: "14px", color: "#c8f04a", fontFamily: "'Space Mono',monospace", fontWeight: "700" }}>{fmt(grandTotal)}</div>
        </div>
      </div>

      <div style={{ maxWidth: "480px", margin: "0 auto", padding: "14px" }}>

        {/* Main Tabs */}
        <div style={{ display: "flex", gap: "3px", marginBottom: "14px", background: "#0d120d", borderRadius: "8px", padding: "3px" }}>
          {[["overview", "Übersicht"], ["depots", "Depots"], ["compare", "Vergleich"], ["chat", "KI-Chat"]].map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} style={{
              flex: 1, padding: "7px 2px", borderRadius: "5px", border: "none", cursor: "pointer",
              background: tab === k ? "#162016" : "transparent",
              color: tab === k ? "#c8f04a" : "#3a5a3a",
              fontFamily: "'Space Mono',monospace", fontSize: "10px", fontWeight: "700", transition: "all 0.2s",
            }}>{l.toUpperCase()}</button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {/* 3 depot cards */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
              {depotKeys.map(k => {
                const m = getMetrics(k);
                return (
                  <div key={k} onClick={() => { setTab("depots"); setActiveDepot(k); }}
                    style={{ background: "#0d120d", borderRadius: "10px", padding: "12px 10px", border: `1px solid ${DEPOT_COLORS[k]}22`, cursor: "pointer", transition: "border-color 0.2s" }}>
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: DEPOT_COLORS[k], marginBottom: "8px" }} />
                    <div style={{ fontSize: "11px", color: "#6a9a6a", fontFamily: "'Space Mono',monospace", marginBottom: "2px" }}>{depots[k].name}</div>
                    <div style={{ fontSize: "14px", color: DEPOT_COLORS[k], fontFamily: "'Space Mono',monospace", fontWeight: "700" }}>{fmt(totals[k])}</div>
                    <div style={{ fontSize: "10px", color: "#3a5a3a", marginTop: "4px" }}>{m.count} Pos. · TER {(m.terWeighted * 100).toFixed(2)}%</div>
                  </div>
                );
              })}
            </div>

            {/* Combined donut */}
            <div style={{ background: "#0d120d", borderRadius: "10px", padding: "16px", border: "1px solid #141e14" }}>
              <div style={{ fontSize: "11px", color: "#3a5a3a", fontFamily: "'Space Mono',monospace", marginBottom: "12px" }}>GESAMTVERTEILUNG NACH DEPOT</div>
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <DonutChart
                  data={depotKeys.map(k => ({ name: depots[k].name, value: totals[k] }))}
                  total={grandTotal}
                  size={130}
                  label=""
                />
                <div style={{ flex: 1 }}>
                  {depotKeys.map((k, i) => (
                    <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: DEPOT_COLORS[k] }} />
                        <span style={{ fontSize: "12px", color: "#a0c0a0" }}>{depots[k].name}</span>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: "12px", color: DEPOT_COLORS[k], fontFamily: "'Space Mono',monospace" }}>{pct(totals[k], grandTotal)}</div>
                        <div style={{ fontSize: "10px", color: "#3a5a3a" }}>{fmt(totals[k])}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick analysis buttons */}
            <div style={{ background: "#0d170d", borderRadius: "10px", padding: "14px", border: "1px solid #142014" }}>
              <div style={{ fontSize: "11px", color: "#3a5a3a", fontFamily: "'Space Mono',monospace", marginBottom: "10px" }}>KI-SCHNELLANALYSE</div>
              {quickActions.slice(0, 3).map(a => (
                <button key={a} onClick={() => { setTab("chat"); setTimeout(() => sendMessage(a), 100); }}
                  style={{ display: "block", width: "100%", background: "#0a0f0a", border: "1px solid #1a2a1a", borderRadius: "6px", padding: "8px 12px", color: "#7ab07a", fontSize: "12px", cursor: "pointer", textAlign: "left", marginBottom: "6px", fontFamily: "'DM Sans',sans-serif" }}>
                  → {a}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* DEPOTS */}
        {tab === "depots" && (
          <div>
            {/* Depot selector */}
            <div style={{ display: "flex", gap: "6px", marginBottom: "12px" }}>
              {depotKeys.map(k => (
                <button key={k} onClick={() => setActiveDepot(k)} style={{
                  flex: 1, padding: "10px", borderRadius: "8px", border: `1px solid ${activeDepot === k ? DEPOT_COLORS[k] : "#1a2a1a"}`,
                  background: activeDepot === k ? "#0d1a0d" : "#0d120d",
                  color: activeDepot === k ? DEPOT_COLORS[k] : "#3a5a3a",
                  fontFamily: "'Space Mono',monospace", fontSize: "11px", fontWeight: "700", cursor: "pointer",
                  transition: "all 0.2s",
                }}>
                  <div>{depots[k].name}</div>
                  <div style={{ fontSize: "10px", marginTop: "2px", color: activeDepot === k ? DEPOT_COLORS[k] + "aa" : "#2a3a2a" }}>{fmt(totals[k])}</div>
                </button>
              ))}
            </div>

            {/* Rename depot */}
            <div style={{ display: "flex", gap: "6px", marginBottom: "12px" }}>
              <input
                value={depots[activeDepot].name}
                onChange={e => setDepots({ ...depots, [activeDepot]: { ...depots[activeDepot], name: e.target.value } })}
                style={{ flex: 1, background: "#0d120d", border: `1px solid ${DEPOT_COLORS[activeDepot]}44`, borderRadius: "6px", padding: "7px 10px", color: DEPOT_COLORS[activeDepot], fontSize: "12px", fontFamily: "'Space Mono',monospace", outline: "none", fontWeight: "700" }}
              />
              <button onClick={() => setDepots({ ...depots, [activeDepot]: { ...depots[activeDepot], positions: SAMPLE_DEPOTS[activeDepot].positions } })}
                style={{ background: "#0d120d", border: "1px solid #1a2a1a", borderRadius: "6px", padding: "7px 10px", color: "#3a5a3a", fontSize: "10px", cursor: "pointer", fontFamily: "'Space Mono',monospace" }}>
                RESET
              </button>
            </div>

            {/* Donut for active depot */}
            {(() => {
              const m = getMetrics(activeDepot);
              const typeData = Object.entries(m.byType).map(([name, value]) => ({ name, value }));
              return (
                <div style={{ background: "#0d120d", borderRadius: "10px", padding: "14px", border: "1px solid #141e14", marginBottom: "10px" }}>
                  <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                    <DonutChart data={typeData} total={totals[activeDepot]} size={110} />
                    <div style={{ flex: 1 }}>
                      {typeData.map((d, i) => (
                        <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <div style={{ width: "7px", height: "7px", borderRadius: "1px", background: COLORS_PIE[i] }} />
                            <span style={{ fontSize: "11px", color: "#8ab08a" }}>{d.name}</span>
                          </div>
                          <span style={{ fontSize: "11px", color: "#e8f5d0", fontFamily: "'Space Mono',monospace" }}>{pct(d.value, totals[activeDepot])}</span>
                        </div>
                      ))}
                      <div style={{ borderTop: "1px solid #141e14", marginTop: "8px", paddingTop: "8px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span style={{ fontSize: "10px", color: "#3a5a3a" }}>Ø TER</span>
                          <span style={{ fontSize: "11px", color: "#f0a84a", fontFamily: "'Space Mono',monospace" }}>{(m.terWeighted * 100).toFixed(3)}%</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "3px" }}>
                          <span style={{ fontSize: "10px", color: "#3a5a3a" }}>USA-Anteil</span>
                          <span style={{ fontSize: "11px", color: "#4af0c8", fontFamily: "'Space Mono',monospace" }}>{(m.usaShare * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Position input */}
            <div style={{ background: "#0d120d", borderRadius: "10px", padding: "14px", border: "1px solid #141e14" }}>
              <div style={{ fontSize: "11px", color: "#3a5a3a", fontFamily: "'Space Mono',monospace", marginBottom: "10px" }}>POSITIONEN — {depots[activeDepot].name.toUpperCase()}</div>
              <PositionInput
                positions={depots[activeDepot].positions}
                setPositions={(pos) => setDepots({ ...depots, [activeDepot]: { ...depots[activeDepot], positions: pos } })}
              />
            </div>
          </div>
        )}

        {/* COMPARE */}
        {tab === "compare" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>

            {/* Total comparison bar */}
            <div style={{ background: "#0d120d", borderRadius: "10px", padding: "14px", border: "1px solid #141e14" }}>
              <div style={{ fontSize: "11px", color: "#3a5a3a", fontFamily: "'Space Mono',monospace", marginBottom: "12px" }}>GESAMTWERT</div>
              <BarCompare label="" values={depotKeys.map(k => totals[k])} max={Math.max(...depotKeys.map(k => totals[k]))}
                colors={depotKeys.map(k => DEPOT_COLORS[k])} />
            </div>

            {/* TER comparison */}
            <div style={{ background: "#0d120d", borderRadius: "10px", padding: "14px", border: "1px solid #141e14" }}>
              <div style={{ fontSize: "11px", color: "#3a5a3a", fontFamily: "'Space Mono',monospace", marginBottom: "12px" }}>KOSTEN (Ø TER)</div>
              {depotKeys.map((k, i) => {
                const m = getMetrics(k);
                const ter = m.terWeighted * 100;
                return (
                  <div key={k} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                    <div style={{ width: "12px", height: "12px", borderRadius: "3px", background: DEPOT_COLORS[k], flexShrink: 0 }} />
                    <div style={{ fontSize: "12px", color: "#8ab08a", width: "70px" }}>{depots[k].name}</div>
                    <div style={{ flex: 1, background: "#0a0f0a", borderRadius: "3px", height: "8px" }}>
                      <div style={{ height: "100%", borderRadius: "3px", background: ter > 0.15 ? "#f04a4a" : "#4af0c8", width: `${Math.min((ter / 0.3) * 100, 100)}%`, transition: "width 0.6s" }} />
                    </div>
                    <div style={{ fontSize: "11px", fontFamily: "'Space Mono',monospace", color: ter > 0.15 ? "#f04a4a" : "#4af0c8", width: "55px", textAlign: "right" }}>{ter.toFixed(3)}%</div>
                  </div>
                );
              })}
              <div style={{ fontSize: "10px", color: "#2a3a2a", marginTop: "6px" }}>🟢 unter 0.15% = günstig · 🔴 über 0.15% = teuer</div>
            </div>

            {/* Diversification */}
            <div style={{ background: "#0d120d", borderRadius: "10px", padding: "14px", border: "1px solid #141e14" }}>
              <div style={{ fontSize: "11px", color: "#3a5a3a", fontFamily: "'Space Mono',monospace", marginBottom: "12px" }}>DIVERSIFIKATION</div>
              {depotKeys.map(k => {
                const m = getMetrics(k);
                const metrics = [
                  { label: "USA-Anteil", value: m.usaShare * 100, warn: m.usaShare > 0.6, unit: "%" },
                  { label: "Krypto", value: m.cryptoShare * 100, warn: m.cryptoShare > 0.1, unit: "%" },
                  { label: "ETF-Anteil", value: m.etfShare * 100, good: m.etfShare > 0.5, unit: "%" },
                ];
                return (
                  <div key={k} style={{ marginBottom: "12px", paddingBottom: "12px", borderBottom: "1px solid #141e14" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
                      <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: DEPOT_COLORS[k] }} />
                      <span style={{ fontSize: "12px", color: DEPOT_COLORS[k], fontFamily: "'Space Mono',monospace" }}>{depots[k].name}</span>
                      <span style={{ fontSize: "10px", color: "#3a5a3a" }}>· {m.count} Positionen</span>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "6px" }}>
                      {metrics.map(({ label, value, warn, good, unit }) => (
                        <div key={label} style={{ background: "#0a0f0a", borderRadius: "6px", padding: "8px", textAlign: "center" }}>
                          <div style={{ fontSize: "13px", color: warn ? "#f04a4a" : good ? "#4af0c8" : "#e8f5d0", fontFamily: "'Space Mono',monospace", fontWeight: "700" }}>{value.toFixed(0)}{unit}</div>
                          <div style={{ fontSize: "10px", color: "#3a5a3a", marginTop: "2px" }}>{label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Asset overlap */}
            <div style={{ background: "#0d120d", borderRadius: "10px", padding: "14px", border: "1px solid #141e14" }}>
              <div style={{ fontSize: "11px", color: "#3a5a3a", fontFamily: "'Space Mono',monospace", marginBottom: "10px" }}>ASSET-TYP VERTEILUNG</div>
              {["ETF", "Aktie", "Krypto", "ETC", "Anleihe"].map(type => {
                const vals = depotKeys.map(k => {
                  const m = getMetrics(k);
                  return ((m.byType[type] || 0) / totals[k] * 100);
                });
                if (vals.every(v => v === 0)) return null;
                return (
                  <div key={type} style={{ marginBottom: "10px" }}>
                    <div style={{ fontSize: "11px", color: "#5a7a5a", marginBottom: "5px" }}>{type}</div>
                    {depotKeys.map((k, i) => vals[i] > 0 && (
                      <div key={k} style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "3px" }}>
                        <div style={{ width: "8px", height: "8px", borderRadius: "2px", background: DEPOT_COLORS[k], flexShrink: 0 }} />
                        <div style={{ flex: 1, background: "#0a0f0a", borderRadius: "2px", height: "6px" }}>
                          <div style={{ height: "100%", borderRadius: "2px", background: DEPOT_COLORS[k] + "cc", width: `${vals[i]}%`, transition: "width 0.6s" }} />
                        </div>
                        <span style={{ fontSize: "10px", color: "#6a9a6a", fontFamily: "'Space Mono',monospace", width: "35px", textAlign: "right" }}>{vals[i].toFixed(0)}%</span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* CHAT */}
        {tab === "chat" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <div ref={chatRef} style={{ background: "#0d120d", borderRadius: "10px", border: "1px solid #141e14", padding: "12px", minHeight: "320px", maxHeight: "400px", overflowY: "auto", display: "flex", flexDirection: "column" }}>
              {messages.length === 0 && (
                <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: "8px" }}>
                  <div style={{ fontSize: "24px" }}>◈</div>
                  <div style={{ color: "#3a5a3a", fontSize: "11px", textAlign: "center", fontFamily: "'Space Mono',monospace" }}>Alle 3 Depots geladen.<br />Frag den KI-Analysten.</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "5px", justifyContent: "center", marginTop: "6px" }}>
                    {quickActions.slice(0, 2).map(a => (
                      <button key={a} onClick={() => sendMessage(a)} style={{ background: "#162016", border: "1px solid #2a4a2a", borderRadius: "16px", padding: "5px 10px", color: "#7ab07a", fontSize: "11px", cursor: "pointer" }}>{a}</button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((m, i) => <ChatBubble key={i} {...m} />)}
              {loading && (
                <div style={{ display: "flex", gap: "4px", padding: "8px" }}>
                  {[0, 1, 2].map(i => <div key={i} style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#c8f04a", animation: "pulse 1.2s infinite", animationDelay: `${i * 0.2}s` }} />)}
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: "7px" }}>
              <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendMessage()}
                placeholder="Frage zu deinen 3 Depots..."
                style={{ flex: 1, background: "#0d120d", border: "1px solid #1a2a1a", borderRadius: "8px", padding: "10px 12px", color: "#e8f5d0", fontSize: "13px", fontFamily: "'DM Sans',sans-serif", outline: "none" }} />
              <button onClick={() => sendMessage()} disabled={loading || !input.trim()}
                style={{ background: loading ? "#141e14" : "#c8f04a", color: loading ? "#3a5a3a" : "#080d08", border: "none", borderRadius: "8px", padding: "10px 14px", fontFamily: "'Space Mono',monospace", fontWeight: "700", fontSize: "13px", cursor: loading ? "not-allowed" : "pointer" }}>→</button>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
              {quickActions.map(a => (
                <button key={a} onClick={() => sendMessage(a)} style={{ background: "#0d120d", border: "1px solid #141e14", borderRadius: "16px", padding: "5px 10px", color: "#4a7a4a", fontSize: "11px", cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>{a}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:.3;transform:scale(.8)} 50%{opacity:1;transform:scale(1.1)} }
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:3px}
        ::-webkit-scrollbar-track{background:#080d08}
        ::-webkit-scrollbar-thumb{background:#1a2a1a;border-radius:2px}
        input::placeholder{color:#2a3a2a}
      `}</style>
    </div>
  );
}
