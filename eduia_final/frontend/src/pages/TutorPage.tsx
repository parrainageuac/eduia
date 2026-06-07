import { useState, useEffect, useRef } from "react";
import { useChat, useTutorPrefs } from "../hooks/useTutor";

const SUBJECTS = [
  { id: "mathematiques", label: "Mathématiques", icon: "📐", color: "#1D9E75" },
  { id: "physique",      label: "Physique",       icon: "⚡", color: "#3B8BD4" },
  { id: "biologie",      label: "Biologie",       icon: "🧬", color: "#639922" },
  { id: "chimie",        label: "Chimie",         icon: "🧪", color: "#BA7517" },
  { id: "francais",      label: "Français",       icon: "📖", color: "#D85A30" },
  { id: "anglais",       label: "Anglais",        icon: "🌍", color: "#993556" },
  { id: "histoire",      label: "Histoire",       icon: "🏛️", color: "#534AB7" },
  { id: "informatique",  label: "Informatique",   icon: "💻", color: "#0F6E56" },
];
const LEVELS = [
  { id: "primaire",   label: "Primaire",    sub: "6–11 ans" },
  { id: "college",    label: "Collège",     sub: "11–15 ans" },
  { id: "lycee",      label: "Lycée",       sub: "15–18 ans" },
  { id: "universite", label: "Université",  sub: "Bac+" },
];
const MODES = [
  { id: "explain",  label: "Expliquer", icon: "📚", desc: "Explications guidées" },
  { id: "exercise", label: "Exercice",  icon: "✏️",  desc: "Pratiquer" },
  { id: "quiz",     label: "Quiz",      icon: "🎯", desc: "QCM rapide" },
  { id: "socratic", label: "Socrate",   icon: "🤔", desc: "Découverte guidée" },
];
const QUICK_QUESTIONS: Record<string, string[]> = {
  mathematiques: ["Comment résoudre x² - 5x + 6 = 0 ?", "Explique-moi les dérivées", "Qu'est-ce qu'une suite arithmétique ?"],
  physique:      ["Explique les lois de Newton", "Comment fonctionne un circuit RLC ?", "C'est quoi la relativité ?"],
  biologie:      ["Comment fonctionne la photosynthèse ?", "Explique la mitose", "Qu'est-ce que l'ADN ?"],
  chimie:        ["Comment équilibrer une équation ?", "C'est quoi un acide fort ?", "Explique la liaison covalente"],
  francais:      ["Comment accorder le participe passé ?", "Qu'est-ce que le subjonctif ?", "Aide-moi à analyser un texte"],
  anglais:       ["Explain the present perfect", "When to use 'the'?", "Difference between 'since' and 'for'"],
  histoire:      ["Causes de la Révolution française ?", "Explique la 2ème Guerre Mondiale", "C'est quoi la Renaissance ?"],
  informatique:  ["Explique les pointeurs en C", "C'est quoi la récursivité ?", "Comment fonctionne le tri rapide ?"],
};

function formatInline(text: string): React.ReactNode {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2,-2)}</strong>;
    if (p.startsWith("`") && p.endsWith("`")) return <code key={i} style={{background:"rgba(0,0,0,0.08)",padding:"1px 5px",borderRadius:4,fontFamily:"monospace",fontSize:"0.9em"}}>{p.slice(1,-1)}</code>;
    return p;
  });
}
function FormattedMessage({ content }: { content: string }) {
  return <div>{content.split("\n").map((line, i) => {
    if (line.startsWith("## ")) return <h3 key={i} style={{margin:"8px 0 4px",fontSize:"0.95em"}}>{line.slice(3)}</h3>;
    if (line.startsWith("# "))  return <h2 key={i} style={{margin:"8px 0 4px",fontSize:"1.05em"}}>{line.slice(2)}</h2>;
    if (line.match(/^\d+\.\s/)) return <p key={i} style={{margin:"3px 0",paddingLeft:8}}>{formatInline(line)}</p>;
    if (line.startsWith("- ")||line.startsWith("• ")) return <p key={i} style={{margin:"3px 0",paddingLeft:8}}>• {formatInline(line.replace(/^[-•]\s/,""))}</p>;
    if (line.trim()==="") return <br key={i}/>;
    return <p key={i} style={{margin:"3px 0"}}>{formatInline(line)}</p>;
  })}</div>;
}

export default function TutorPage({ onNavigate }: { onNavigate: (p: string) => void }) {
  const { subject, level, mode, setSubject, setLevel, setMode } = useTutorPrefs();
  const { messages, isLoading, streamingText, sendMessage, startSession } = useChat();
  const [inputText, setInputText] = useState("");
  const [sessionStarted, setSessionStarted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, streamingText]);

  const subjectInfo = SUBJECTS.find(s => s.id === subject) || SUBJECTS[0];
  const color = subjectInfo.color;

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text || isLoading) return;
    setInputText("");
    if (!sessionStarted) { await startSession(subject, level, mode); setSessionStarted(true); }
    await sendMessage(text);
  };

  const s = { width:"100%", padding:"8px 10px", marginBottom:4, borderRadius:8, border:"0.5px solid var(--color-border-tertiary)", background:"transparent", cursor:"pointer", textAlign:"left" as const, color:"var(--color-text-primary)", fontSize:13, fontFamily:"inherit", transition:"all 0.15s", display:"flex", alignItems:"center", gap:8 };
  const sel = { ...s, background:color+"15", border:`0.5px solid ${color}50` };

  return (
    <div style={{display:"flex",height:"calc(100vh - 56px)",overflow:"hidden"}}>
      <aside style={{width:250,flexShrink:0,borderRight:"0.5px solid var(--color-border-tertiary)",overflowY:"auto",padding:"14px 10px",display:"flex",flexDirection:"column",gap:16,background:"var(--color-background-secondary)"}}>
        <div>
          <p style={{fontSize:10,textTransform:"uppercase",letterSpacing:".07em",color:"var(--color-text-secondary)",fontWeight:500,marginBottom:6}}>Matière</p>
          {SUBJECTS.map(sub => <button key={sub.id} onClick={() => setSubject(sub.id)} style={subject===sub.id?sel:s}><span>{sub.icon}</span><span style={{fontWeight:subject===sub.id?500:400}}>{sub.label}</span></button>)}
        </div>
        <div>
          <p style={{fontSize:10,textTransform:"uppercase",letterSpacing:".07em",color:"var(--color-text-secondary)",fontWeight:500,marginBottom:6}}>Niveau</p>
          {LEVELS.map(lv => <button key={lv.id} onClick={() => setLevel(lv.id)} style={level===lv.id?{...sel,justifyContent:"space-between"}:{...s,justifyContent:"space-between"}}><span style={{fontWeight:level===lv.id?500:400}}>{lv.label}</span><span style={{fontSize:10,color:"var(--color-text-secondary)"}}>{lv.sub}</span></button>)}
        </div>
        <div>
          <p style={{fontSize:10,textTransform:"uppercase",letterSpacing:".07em",color:"var(--color-text-secondary)",fontWeight:500,marginBottom:6}}>Mode</p>
          {MODES.map(m => <button key={m.id} onClick={() => setMode(m.id)} style={mode===m.id?{...sel,background:color,color:"#fff",border:`0.5px solid ${color}`}:s}><span style={{fontSize:15}}>{m.icon}</span><div style={{textAlign:"left"}}><div style={{fontWeight:500,fontSize:12}}>{m.label}</div><div style={{fontSize:10,opacity:.75}}>{m.desc}</div></div></button>)}
        </div>
        <div style={{borderTop:"0.5px solid var(--color-border-tertiary)",paddingTop:10,display:"flex",flexDirection:"column",gap:5}}>
          {[{p:"exercise",l:"✏️ Exercice"},{p:"quiz",l:"🎯 Quiz"},{p:"progress",l:"📊 Progression"}].map(({p,l}) => <button key={p} onClick={() => onNavigate(p)} style={{padding:"7px 10px",borderRadius:8,border:"0.5px solid var(--color-border-tertiary)",background:"transparent",cursor:"pointer",color:"var(--color-text-secondary)",fontSize:12,fontFamily:"inherit",textAlign:"left"}}>{l}</button>)}
        </div>
      </aside>
      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <div style={{padding:"10px 18px",borderBottom:`2px solid ${color}`,display:"flex",alignItems:"center",gap:12,background:"var(--color-background-secondary)",flexShrink:0}}>
          <div style={{width:34,height:34,borderRadius:9,background:color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,flexShrink:0}}>{subjectInfo.icon}</div>
          <div><div style={{fontWeight:500,fontSize:14}}>EduIA — {subjectInfo.label}</div><div style={{fontSize:11,color:"var(--color-text-secondary)"}}>{LEVELS.find(l=>l.id===level)?.label} · {MODES.find(m=>m.id===mode)?.label} · GPT-4o-mini</div></div>
          <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:5,fontSize:11,color:"var(--color-text-secondary)"}}><span style={{width:7,height:7,borderRadius:"50%",background:color,display:"inline-block"}}/>En ligne</div>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"18px 20px",display:"flex",flexDirection:"column",gap:12}}>
          {messages.length===0 && !streamingText && (
            <div style={{textAlign:"center",padding:"40px 16px",maxWidth:480,margin:"0 auto"}}>
              <div style={{width:60,height:60,borderRadius:15,background:color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:30,margin:"0 auto 16px"}}>{subjectInfo.icon}</div>
              <h2 style={{fontSize:20,marginBottom:8}}>Bonjour ! Je suis ton tuteur en <span style={{color}}>{subjectInfo.label}</span></h2>
              <p style={{color:"var(--color-text-secondary)",fontSize:13,marginBottom:20}}>Niveau <strong>{LEVELS.find(l=>l.id===level)?.label}</strong> · Mode <strong>{MODES.find(m=>m.id===mode)?.label}</strong></p>
              <div style={{display:"flex",flexDirection:"column",gap:7}}>
                {(QUICK_QUESTIONS[subject]||QUICK_QUESTIONS.mathematiques).map(q => <button key={q} onClick={() => { setInputText(q); inputRef.current?.focus(); }} style={{padding:"9px 14px",border:`0.5px solid ${color}40`,borderRadius:22,background:color+"10",cursor:"pointer",fontSize:13,color:"var(--color-text-primary)",fontFamily:"inherit",textAlign:"left"}}>{q}</button>)}
              </div>
            </div>
          )}
          {messages.map(msg => (
            <div key={msg.id} style={{display:"flex",gap:9,alignItems:"flex-start",flexDirection:msg.role==="user"?"row-reverse":"row",maxWidth:"82%",alignSelf:msg.role==="user"?"flex-end":"flex-start"}}>
              <div style={{width:28,height:28,borderRadius:7,background:msg.role==="user"?"var(--color-background-tertiary)":color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0,border:"0.5px solid var(--color-border-tertiary)"}}>{msg.role==="user"?"👤":"🎓"}</div>
              <div style={{padding:"9px 13px",borderRadius:11,border:"0.5px solid var(--color-border-tertiary)",background:msg.role==="user"?color:"var(--color-background-secondary)",color:msg.role==="user"?"#fff":"var(--color-text-primary)",fontSize:13,lineHeight:1.65}}>
                {msg.role==="assistant"?<FormattedMessage content={msg.content}/>:msg.content}
                <div style={{fontSize:10,opacity:.55,marginTop:3,textAlign:"right"}}>{new Date(msg.created_at).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}</div>
              </div>
            </div>
          ))}
          {streamingText && (
            <div style={{display:"flex",gap:9,alignItems:"flex-start",maxWidth:"82%"}}>
              <div style={{width:28,height:28,borderRadius:7,background:color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0}}>🎓</div>
              <div style={{padding:"9px 13px",borderRadius:11,border:`0.5px solid ${color}`,background:"var(--color-background-secondary)",fontSize:13,lineHeight:1.65}}>
                <FormattedMessage content={streamingText}/><span style={{display:"inline-block",width:2,height:"1em",background:color,marginLeft:2,animation:"blink 1s step-end infinite",verticalAlign:"middle"}}/>
              </div>
            </div>
          )}
          {isLoading && !streamingText && (
            <div style={{display:"flex",gap:9,alignItems:"flex-start"}}>
              <div style={{width:28,height:28,borderRadius:7,background:color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>🎓</div>
              <div style={{padding:"11px 14px",borderRadius:11,border:"0.5px solid var(--color-border-tertiary)",background:"var(--color-background-secondary)",display:"flex",gap:4,alignItems:"center"}}>
                {[0,1,2].map(i=><span key={i} style={{width:6,height:6,borderRadius:"50%",background:"var(--color-text-secondary)",display:"inline-block",animation:`bounce 0.8s ease-in-out ${i*0.15}s infinite`}}/>)}
              </div>
            </div>
          )}
          <div ref={messagesEndRef}/>
        </div>
        <div style={{padding:"10px 20px 14px",borderTop:"0.5px solid var(--color-border-tertiary)",background:"var(--color-background-secondary)"}}>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <input ref={inputRef} type="text" value={inputText} onChange={e=>setInputText(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();handleSend();}}} placeholder={`Pose ta question en ${subjectInfo.label}…`} disabled={isLoading} style={{flex:1,padding:"9px 15px",borderRadius:50,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",fontSize:13,color:"var(--color-text-primary)",fontFamily:"inherit",outline:"none"}}/>
            <button onClick={handleSend} disabled={!inputText.trim()||isLoading} style={{width:38,height:38,borderRadius:"50%",background:inputText.trim()&&!isLoading?color:"var(--color-border-secondary)",border:"none",color:"#fff",fontSize:17,cursor:inputText.trim()&&!isLoading?"pointer":"default",transition:"background 0.2s",display:"flex",alignItems:"center",justifyContent:"center"}}>↑</button>
          </div>
          <p style={{fontSize:11,color:"var(--color-text-secondary)",marginTop:5,textAlign:"center"}}>Entrée pour envoyer · Propulsé par GPT-4o-mini (OpenAI)</p>
        </div>
      </div>
    </div>
  );
}
