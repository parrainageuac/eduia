import { useState } from "react";
import { useQuiz, useTutorPrefs } from "../hooks/useTutor";

const TOPICS: Record<string,string[]> = {
  mathematiques:["Équations","Dérivées","Géométrie","Probabilités","Suites"],
  physique:["Mécanique","Électricité","Optique","Thermodynamique"],
  biologie:["Cellule","Génétique","Écosystèmes","Métabolisme"],
  chimie:["Acide-base","Oxydoréduction","Thermochimie"],
  francais:["Grammaire","Orthographe","Littérature"],
  anglais:["Grammar","Vocabulary","Tenses"],
  histoire:["Antiquité","Révolutions","Guerres mondiales"],
  informatique:["Algorithmes","POO","Complexité"],
};
const color = "#534AB7";

export default function QuizPage() {
  const { subject, level, setSubject, setLevel } = useTutorPrefs();
  const { question, result, isLoading, selectedOption, score, questionCount, generate, answer, next } = useQuiz();
  const [topic, setTopic] = useState(TOPICS[subject]?.[0]||"");
  const topics = TOPICS[subject]||[];
  const optBg = (i:number) => { if(!result) return selectedOption===i?color+"15":"var(--color-background-primary)"; if(i===result.correct_index) return "#1D9E7515"; if(i===selectedOption&&!result.correct) return "#D85A3015"; return "var(--color-background-primary)"; };
  const optBorder = (i:number) => { if(!result) return selectedOption===i?color:"var(--color-border-tertiary)"; if(i===result.correct_index) return "#1D9E75"; if(i===selectedOption&&!result.correct) return "#D85A30"; return "var(--color-border-tertiary)"; };

  return (
    <div style={{padding:"24px 28px",maxWidth:680,margin:"0 auto"}}>
      <h1 style={{fontSize:22,fontWeight:500,marginBottom:4}}>Quiz Flash</h1>
      <p style={{color:"var(--color-text-secondary)",fontSize:13,marginBottom:22}}>Questions QCM générées par GPT-4o-mini · Feedback immédiat et explication détaillée.</p>

      {!question && !isLoading && (
        <div style={{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:24}}>
          <h3 style={{fontSize:15,marginBottom:14}}>⚙️ Configurer le quiz</h3>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:11,marginBottom:18}}>
            {[{label:"Matière",val:subject,opts:Object.keys(TOPICS),onChange:(v:string)=>{setSubject(v);setTopic(TOPICS[v]?.[0]||"");}},{label:"Niveau",val:level,opts:["primaire","college","lycee","universite"],onChange:setLevel},{label:"Thème",val:topic,opts:topics,onChange:setTopic}].map(f=>(
              <div key={f.label}>
                <label style={{fontSize:11,color:"var(--color-text-secondary)",display:"block",marginBottom:4}}>{f.label}</label>
                <select value={f.val} onChange={e=>f.onChange(e.target.value)} style={{width:"100%",padding:"7px 9px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:12,fontFamily:"inherit"}}>
                  {f.opts.map(o=><option key={o} value={o}>{o.charAt(0).toUpperCase()+o.slice(1)}</option>)}
                </select>
              </div>
            ))}
          </div>
          <button onClick={()=>generate(subject,level,topic||topics[0])} style={{padding:"10px 26px",borderRadius:50,background:color,border:"none",color:"#fff",fontSize:14,cursor:"pointer",fontFamily:"inherit",fontWeight:500}}>🎯 Commencer le quiz</button>
        </div>
      )}

      {isLoading && <div style={{textAlign:"center",padding:60}}><div style={{fontSize:38,marginBottom:12}}>🧠</div><p style={{color:"var(--color-text-secondary)"}}>Génération de la question par GPT-4o-mini…</p></div>}

      {question && !isLoading && (
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 14px",background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:50}}>
            <span style={{fontSize:12,color:"var(--color-text-secondary)"}}>Question {questionCount}</span>
            <span style={{fontSize:13,fontWeight:500,color}}>{score} bonne{score>1?"s":""} réponse{score>1?"s":""}</span>
          </div>
          <div style={{background:"var(--color-background-secondary)",border:`0.5px solid ${color}40`,borderRadius:12,padding:20}}>
            <div style={{display:"flex",gap:7,marginBottom:14}}>
              <span style={{padding:"2px 9px",borderRadius:20,background:color+"18",color:"#26215C",fontSize:10,fontWeight:500}}>{question.subject}</span>
              <span style={{padding:"2px 9px",borderRadius:20,background:"var(--color-background-tertiary)",fontSize:10,color:"var(--color-text-secondary)"}}>{question.level}</span>
              <span style={{padding:"2px 9px",borderRadius:20,background:"var(--color-background-tertiary)",fontSize:10,color:"var(--color-text-secondary)"}}>{question.topic}</span>
            </div>
            <h2 style={{fontSize:16,lineHeight:1.5,marginBottom:18}}>{question.question}</h2>
            <div style={{display:"flex",flexDirection:"column",gap:9}}>
              {question.options.map((opt:string,i:number)=>(
                <button key={i} onClick={()=>!result&&answer(i)} disabled={!!result} style={{padding:"12px 16px",borderRadius:10,border:`1.5px solid ${optBorder(i)}`,background:optBg(i),cursor:result?"default":"pointer",fontSize:13,textAlign:"left",color:"var(--color-text-primary)",fontFamily:"inherit",transition:"all 0.2s",display:"flex",alignItems:"center",gap:11}}>
                  <span style={{width:26,height:26,borderRadius:"50%",background:optBorder(i)+"25",border:`1.5px solid ${optBorder(i)}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:500,color:optBorder(i),flexShrink:0}}>{String.fromCharCode(65+i)}</span>
                  <span style={{flex:1}}>{opt}</span>
                  {result && i===result.correct_index && <span style={{color:"#1D9E75",fontSize:16}}>✓</span>}
                  {result && i===selectedOption && !result.correct && i!==result.correct_index && <span style={{color:"#D85A30",fontSize:16}}>✗</span>}
                </button>
              ))}
            </div>
          </div>
          {result && (
            <div style={{background:result.correct?"#E1F5EE":"#FAECE7",border:`0.5px solid ${result.correct?"#1D9E7540":"#D85A3040"}`,borderRadius:12,padding:18}}>
              <div style={{fontSize:16,marginBottom:9}}>{result.correct?"✅ Bonne réponse !":"❌ Pas tout à fait…"}</div>
              <p style={{fontSize:13,lineHeight:1.65,color:result.correct?"#085041":"#4A1B0C"}}>{result.explanation}</p>
              <button onClick={()=>next(subject,level,topic||topics[0])} style={{marginTop:14,padding:"9px 22px",borderRadius:50,background:color,border:"none",color:"#fff",fontSize:13,cursor:"pointer",fontFamily:"inherit",fontWeight:500}}>➡️ Question suivante</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
