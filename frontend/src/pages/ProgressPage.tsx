import { useProgress } from "../hooks/useTutor";

const NAMES: Record<string,string> = {mathematiques:"Mathématiques",physique:"Physique",biologie:"Biologie",chimie:"Chimie",francais:"Français",anglais:"Anglais",histoire:"Histoire",informatique:"Informatique"};
const COLORS: Record<string,string> = {mathematiques:"#1D9E75",physique:"#3B8BD4",biologie:"#639922",chimie:"#BA7517",francais:"#D85A30",anglais:"#993556",histoire:"#534AB7",informatique:"#0F6E56"};
const RARITY: Record<string,string> = {common:"#888780",rare:"#3B8BD4",epic:"#7F77DD",legendary:"#EF9F27"};

const MOCK = {
  total_sessions:24, total_questions:312, streak_days:7,
  subject_scores:[{subject:"mathematiques",score:.78,trend:"up"},{subject:"physique",score:.65,trend:"stable"},{subject:"biologie",score:.82,trend:"up"},{subject:"francais",score:.55,trend:"down"},{subject:"anglais",score:.90,trend:"up"}],
  recent_sessions:[],
  recommendations:[{priority:"high",subject:"francais",concept:"participe passé",score:.45,reason:"45% — urgent",action:"Révise le participe passé"},{priority:"high",subject:"physique",concept:"électricité",score:.48,reason:"48% — urgent",action:"Revoir l'électricité"},{priority:"medium",subject:"mathematiques",concept:"intégrales",score:.62,reason:"62% — moyen",action:"Pratiquer les intégrales"}],
  badges:[{code:"first_session",name:"Premier pas",icon:"🚀",description:"Première session",rarity:"common",earned_at:"2024"},{code:"questions_100",name:"Curieux",icon:"💡",description:"100 questions",rarity:"common",earned_at:"2024"},{code:"streak_7",name:"Semaine parfaite",icon:"🔥",description:"7 jours",rarity:"rare",earned_at:"2024"},{code:"math_expert",name:"Expert Maths",icon:"⭐",description:"Score≥90%",rarity:"epic",earned_at:null},{code:"polyglot",name:"Polyglotte",icon:"🌍",description:"FR+EN≥70%",rarity:"rare",earned_at:null},{code:"perfect",name:"Parfait",icon:"💎",description:"100%",rarity:"legendary",earned_at:null}],
  heatmap:Array.from({length:28},(_,i)=>({date:`jour-${i}`,level:Math.floor(Math.random()*4)})),
};

export default function ProgressPage({ onNavigate }: { onNavigate: (p: string) => void }) {
  const { dashboard, isLoading, reload } = useProgress();
  const d = dashboard || MOCK;
  const hm_colors = ["var(--color-background-tertiary)","#9FE1CB","#1D9E75","#0F6E56"];

  if (isLoading) return <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:400,fontSize:14,color:"var(--color-text-secondary)"}}>Chargement…</div>;

  return (
    <div style={{padding:"24px 28px",maxWidth:960,margin:"0 auto"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:22}}>
        <div><h1 style={{fontSize:22,fontWeight:500}}>Ma Progression</h1><p style={{fontSize:12,color:"var(--color-text-secondary)",marginTop:3}}>Mis à jour après chaque session</p></div>
        <button onClick={reload} style={{padding:"6px 14px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"transparent",cursor:"pointer",fontSize:12,color:"var(--color-text-secondary)",fontFamily:"inherit"}}>↻ Actualiser</button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:22}}>
        {[{n:d.total_sessions,l:"Sessions totales",c:"#1D9E75",ico:"📚"},{n:d.total_questions,l:"Questions posées",c:"#3B8BD4",ico:"💬"},{n:d.streak_days,l:"Jours consécutifs",c:"#D85A30",ico:"🔥"}].map(({n,l,c,ico})=>(
          <div key={l} style={{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:"18px 14px",textAlign:"center"}}>
            <div style={{fontSize:22,marginBottom:5}}>{ico}</div>
            <div style={{fontSize:30,fontWeight:500,color:c}}>{n}</div>
            <div style={{fontSize:11,color:"var(--color-text-secondary)",marginTop:4}}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
        <div style={{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:18}}>
          <h3 style={{fontSize:13,fontWeight:500,color:"var(--color-text-secondary)",marginBottom:14}}>📈 Score par matière</h3>
          {d.subject_scores.map(({subject,score,trend}:any)=>(
            <div key={subject} style={{marginBottom:13}}>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:4}}><span>{NAMES[subject]||subject}</span><span style={{color:COLORS[subject]||"#888",fontWeight:500}}>{Math.round(score*100)}% {trend==="up"?"↑":trend==="down"?"↓":"→"}</span></div>
              <div style={{height:5,background:"var(--color-background-tertiary)",borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",width:`${score*100}%`,background:COLORS[subject]||"#888",borderRadius:3}}/></div>
            </div>
          ))}
        </div>
        <div style={{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:18}}>
          <h3 style={{fontSize:13,fontWeight:500,color:"var(--color-text-secondary)",marginBottom:14}}>🏅 Badges</h3>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:9}}>
            {d.badges.map((b:any)=>(
              <div key={b.code} title={b.description} style={{background:"var(--color-background-primary)",border:`0.5px solid ${b.earned_at?RARITY[b.rarity]+"60":"var(--color-border-tertiary)"}`,borderRadius:9,padding:"11px 6px",textAlign:"center",opacity:b.earned_at?1:.3}}>
                <div style={{fontSize:24,marginBottom:4}}>{b.icon}</div>
                <div style={{fontSize:10,color:b.earned_at?RARITY[b.rarity]:"var(--color-text-secondary)",fontWeight:500}}>{b.name}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:18}}>
          <h3 style={{fontSize:13,fontWeight:500,color:"var(--color-text-secondary)",marginBottom:12}}>📅 Activité — 28 jours</h3>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3,marginBottom:8}}>
            {d.heatmap.map((h:any,i:number)=><div key={i} style={{aspectRatio:"1",borderRadius:2,background:hm_colors[h.level]||hm_colors[0]}}/>)}
          </div>
          <div style={{display:"flex",alignItems:"center",gap:5,fontSize:10,color:"var(--color-text-secondary)"}}>
            Moins {hm_colors.map((c,i)=><span key={i} style={{width:9,height:9,borderRadius:2,background:c,display:"inline-block"}}/>)} Plus
          </div>
        </div>
        <div style={{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:18}}>
          <h3 style={{fontSize:13,fontWeight:500,color:"var(--color-text-secondary)",marginBottom:12}}>🎯 Recommandations IA</h3>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {d.recommendations.map((r:any,i:number)=>(
              <div key={i} onClick={()=>onNavigate("exercise")} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 11px",background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:9,cursor:"pointer"}}>
                <span style={{width:9,height:9,borderRadius:"50%",background:r.priority==="high"?"#D85A30":r.priority==="medium"?"#BA7517":"#1D9E75",flexShrink:0}}/>
                <div style={{flex:1}}><div style={{fontWeight:500,fontSize:12}}>{r.action}</div><div style={{fontSize:10,color:"var(--color-text-secondary)",marginTop:2}}>{r.reason}</div></div>
                <span style={{color:"var(--color-text-secondary)",fontSize:11}}>→</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
