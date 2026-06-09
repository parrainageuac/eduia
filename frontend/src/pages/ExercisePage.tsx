import { useState } from "react";
import { useExercise, useTutorPrefs } from "../hooks/useTutor";

const TOPICS: Record<string,string[]> = {
  mathematiques:["Équations 2nd degré","Dérivées","Intégrales","Suites","Probabilités","Trigonométrie"],
  physique:["Mécanique","Électricité","Optique","Thermodynamique","Ondes"],
  biologie:["La cellule","Génétique","Écosystèmes","Métabolisme","Évolution"],
  chimie:["Acide-base","Oxydoréduction","Thermochimie","Cinétique"],
  francais:["Grammaire","Orthographe","Analyse de texte","Dissertation"],
  anglais:["Grammaire","Vocabulaire","Reading","Writing"],
  histoire:["Révolution française","2ème Guerre Mondiale","Antiquité","Renaissance"],
  informatique:["Algorithmes","Récursivité","POO","Complexité","Bases de données"],
};

export default function ExercisePage() {
  const { subject, level, setSubject, setLevel } = useTutorPrefs();
  const { exercise, result, isGenerating, isSubmitting, hintsShown, generate, submit, showNextHint, reset } = useExercise();
  const [topic, setTopic] = useState(TOPICS[subject]?.[0]||"");
  const [answer, setAnswer] = useState("");
  const color = "#1D9E75";
  const topics = TOPICS[subject] || [];
  const scoreColor = result ? (result.score>=.8?"#1D9E75":result.score>=.5?"#BA7517":"#D85A30") : color;

  return (
    <div style={{padding:"24px 28px",maxWidth:800,margin:"0 auto"}}>
      <h1 style={{fontSize:22,fontWeight:500,marginBottom:4}}>Exercices Personnalisés</h1>
      <p style={{color:"var(--color-text-secondary)",fontSize:13,marginBottom:22}}>L'IA (GPT-4o-mini) génère un exercice calibré selon ton niveau via la Zone Proximale de Développement.</p>

      <div style={{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:18,marginBottom:20}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:11,marginBottom:14}}>
          {[{label:"Matière",id:"subj",val:subject,opts:Object.keys(TOPICS),onChange:(v:string)=>{setSubject(v);setTopic(TOPICS[v]?.[0]||"");}},{label:"Niveau",id:"lvl",val:level,opts:["primaire","college","lycee","universite"],onChange:setLevel},{label:"Thème",id:"topic",val:topic,opts:topics,onChange:setTopic}].map(f=>(
            <div key={f.id}>
              <label style={{fontSize:11,color:"var(--color-text-secondary)",display:"block",marginBottom:4}}>{f.label}</label>
              <select value={f.val} onChange={e=>f.onChange(e.target.value)} style={{width:"100%",padding:"7px 9px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:12,fontFamily:"inherit"}}>
                {f.opts.map(o=><option key={o} value={o}>{o.charAt(0).toUpperCase()+o.slice(1)}</option>)}
              </select>
            </div>
          ))}
        </div>
        <button onClick={()=>generate(subject,level,topic||topics[0])} disabled={isGenerating} style={{padding:"9px 22px",borderRadius:50,background:color,border:"none",color:"#fff",fontSize:13,cursor:isGenerating?"wait":"pointer",fontFamily:"inherit",fontWeight:500,opacity:isGenerating?.7:1}}>
          {isGenerating?"⏳ Génération en cours…":"✨ Générer un exercice"}
        </button>
      </div>

      {exercise && !result && (
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div style={{background:"var(--color-background-secondary)",border:`0.5px solid ${color}40`,borderRadius:12,padding:18}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
              <div style={{display:"flex",gap:7}}>
                <span style={{padding:"2px 9px",borderRadius:20,background:color+"18",color:"#085041",fontSize:10,fontWeight:500}}>{exercise.difficulty}</span>
                <span style={{padding:"2px 9px",borderRadius:20,background:"var(--color-background-tertiary)",fontSize:10,color:"var(--color-text-secondary)"}}>{exercise.estimated_min} min</span>
              </div>
              <span style={{fontSize:10,color:"var(--color-text-secondary)"}}>Thème : {exercise.topic}</span>
            </div>
            <h3 style={{fontSize:14,marginBottom:10}}>📝 Énoncé</h3>
            <p style={{fontSize:13,lineHeight:1.7,whiteSpace:"pre-wrap"}}>{exercise.statement}</p>
            {exercise.concepts.length>0 && <div style={{display:"flex",gap:5,marginTop:10,flexWrap:"wrap"}}>{exercise.concepts.map((c:string)=><span key={c} style={{padding:"2px 8px",borderRadius:20,background:"var(--color-background-tertiary)",fontSize:10,color:"var(--color-text-secondary)"}}>{c}</span>)}</div>}
          </div>

          {exercise.hints.length>0 && (
            <div style={{background:"#FAEEDA",border:"0.5px solid #FAC77570",borderRadius:11,padding:14}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                <span style={{fontSize:12,fontWeight:500,color:"#633806"}}>💡 Indices</span>
                {hintsShown<exercise.hints.length && <button onClick={showNextHint} style={{fontSize:11,color:"#854F0B",background:"none",border:"0.5px solid #854F0B40",borderRadius:20,padding:"2px 10px",cursor:"pointer",fontFamily:"inherit"}}>Indice {hintsShown+1}/{exercise.hints.length}</button>}
              </div>
              {exercise.hints.slice(0,hintsShown).map((h:string,i:number)=><p key={i} style={{fontSize:12,color:"#633806",marginBottom:3}}>• {h}</p>)}
              {hintsShown===0 && <p style={{fontSize:11,color:"#854F0B",opacity:.7}}>Clique sur "Indice" si tu bloques</p>}
            </div>
          )}

          <div style={{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-secondary)",borderRadius:11,padding:18}}>
            <h3 style={{fontSize:13,marginBottom:9}}>✏️ Ta réponse</h3>
            <textarea value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Écris ta réponse ici. Montre bien ta démarche étape par étape…" rows={6} style={{width:"100%",padding:"11px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",fontSize:13,color:"var(--color-text-primary)",fontFamily:"inherit",resize:"vertical",outline:"none",boxSizing:"border-box"}}/>
            <div style={{display:"flex",gap:9,marginTop:10}}>
              <button onClick={()=>submit(answer)} disabled={!answer.trim()||isSubmitting} style={{padding:"9px 22px",borderRadius:50,background:answer.trim()&&!isSubmitting?color:"var(--color-border-secondary)",border:"none",color:"#fff",fontSize:13,cursor:answer.trim()&&!isSubmitting?"pointer":"default",fontFamily:"inherit",fontWeight:500}}>
                {isSubmitting?"⏳ Correction…":"✅ Soumettre"}
              </button>
              <button onClick={reset} style={{padding:"9px 16px",borderRadius:50,background:"transparent",border:"0.5px solid var(--color-border-secondary)",fontSize:13,cursor:"pointer",color:"var(--color-text-secondary)",fontFamily:"inherit"}}>Nouvel exercice</button>
            </div>
          </div>
        </div>
      )}

      {result && (
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div style={{background:"var(--color-background-secondary)",border:`2px solid ${scoreColor}`,borderRadius:12,padding:22,textAlign:"center"}}>
            <div style={{fontSize:46,fontWeight:500,color:scoreColor}}>{Math.round(result.score*100)}%</div>
            <div style={{fontSize:17,marginTop:5}}>{result.correct?"✅ Correct !":result.partial?"⚠️ Partiellement correct":"❌ À retravailler"}</div>
          </div>
          <div style={{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:18}}>
            <h3 style={{fontSize:13,marginBottom:9}}>💬 Feedback du tuteur IA</h3>
            <p style={{fontSize:13,lineHeight:1.7}}>{result.feedback}</p>
            {result.positive_points.length>0 && <div style={{marginTop:10}}><p style={{fontSize:11,fontWeight:500,color:"#1D9E75",marginBottom:5}}>Points positifs :</p>{result.positive_points.map((p:string,i:number)=><p key={i} style={{fontSize:12,color:"#1D9E75"}}>✓ {p}</p>)}</div>}
            {result.errors.length>0 && <div style={{marginTop:10}}><p style={{fontSize:11,fontWeight:500,color:"#D85A30",marginBottom:5}}>Erreurs :</p>{result.errors.map((e:string,i:number)=><p key={i} style={{fontSize:12,color:"#D85A30"}}>✗ {e}</p>)}</div>}
            {result.concepts_to_review.length>0 && <div style={{marginTop:10,padding:10,background:"#FAEEDA",borderRadius:8}}><p style={{fontSize:11,color:"#633806"}}>À retravailler : {result.concepts_to_review.join(", ")}</p></div>}
          </div>
          <button onClick={()=>{reset();generate(subject,level,topic||topics[0]);}} style={{padding:"10px 22px",borderRadius:50,background:color,border:"none",color:"#fff",fontSize:13,cursor:"pointer",fontFamily:"inherit",fontWeight:500,alignSelf:"flex-start"}}>✨ Nouvel exercice</button>
        </div>
      )}
    </div>
  );
}
