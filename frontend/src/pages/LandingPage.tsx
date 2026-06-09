export default function LandingPage({ onStart }: { onStart: () => void }) {
  const feats = [
    {ico:"🧠",t:"Adaptatif",d:"S'ajuste à ton niveau, style cognitif et lacunes détectées"},
    {ico:"💬",t:"Dialogue naturel",d:"Pose tes questions en français naturel"},
    {ico:"✏️",t:"Exercices IA",d:"Générés selon ta Zone Proximale de Développement"},
    {ico:"📊",t:"Progression",d:"Scores par matière, badges et recommandations"},
    {ico:"🎯",t:"Quiz QCM",d:"Questions générées par GPT-4o-mini avec feedback"},
    {ico:"🤔",t:"Méthode Socrate",d:"Guide par questions, jamais de réponses directes"},
  ];
  const stack = [
    {l:"Frontend",t:"React + TypeScript",d:"Interface responsive, rendu markdown, animations"},
    {l:"Backend",t:"FastAPI (Python)",d:"API REST, streaming SSE, auth JWT"},
    {l:"IA / LLM",t:"GPT-4o-mini (OpenAI)",d:"Prompts adaptatifs, historique contextualisé"},
    {l:"Pédagogie",t:"BKT + ZPD",d:"Bayesian Knowledge Tracing, courbe d'Ebbinghaus"},
    {l:"Base de données",t:"PostgreSQL + Redis",d:"Profils apprenants, sessions, badges"},
    {l:"Déploiement",t:"Docker Compose",d:"Conteneurisation complète, prêt à déployer"},
  ];
  return (
    <div style={{maxWidth:1000,margin:"0 auto",padding:"40px 28px"}}>
      <div style={{textAlign:"center",padding:"50px 0 44px"}}>
        <div style={{width:70,height:70,borderRadius:18,background:"#1D9E75",display:"flex",alignItems:"center",justifyContent:"center",fontSize:34,margin:"0 auto 20px"}}>🎓</div>
        <h1 style={{fontSize:44,fontWeight:500,lineHeight:1.15,marginBottom:14}}>Le tuteur <span style={{color:"#1D9E75"}}>intelligent</span><br/>qui s'adapte à toi</h1>
        <p style={{fontSize:16,color:"var(--color-text-secondary)",maxWidth:540,margin:"0 auto 28px",lineHeight:1.7}}>EduIA combine GPT-4o-mini, le RAG pédagogique et les sciences cognitives pour un tutorat personnalisé du primaire à l'université.</p>
        <div style={{display:"flex",gap:11,justifyContent:"center",flexWrap:"wrap"}}>
          <button onClick={onStart} style={{padding:"13px 30px",borderRadius:50,background:"#1D9E75",border:"none",color:"#fff",fontSize:14,cursor:"pointer",fontFamily:"inherit",fontWeight:500}}>Commencer gratuitement →</button>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:11,marginBottom:52}}>
        {[{n:"4",l:"Niveaux scolaires",c:"#1D9E75"},{n:"8+",l:"Matières",c:"#3B8BD4"},{n:"24/7",l:"Disponibilité",c:"#BA7517"},{n:"∞",l:"Questions",c:"#D85A30"}].map(({n,l,c})=>(
          <div key={l} style={{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:"18px 12px",textAlign:"center"}}>
            <div style={{fontSize:34,fontWeight:500,color:c}}>{n}</div>
            <div style={{fontSize:11,color:"var(--color-text-secondary)",marginTop:5}}>{l}</div>
          </div>
        ))}
      </div>

      <h2 style={{fontSize:20,fontWeight:500,textAlign:"center",marginBottom:20}}>Fonctionnalités</h2>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:13,marginBottom:52}}>
        {feats.map(({ico,t,d})=>(
          <div key={t} style={{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:18}}>
            <div style={{width:40,height:40,borderRadius:10,background:"var(--color-background-tertiary)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,marginBottom:11}}>{ico}</div>
            <div style={{fontWeight:500,fontSize:13,marginBottom:6}}>{t}</div>
            <div style={{fontSize:12,color:"var(--color-text-secondary)",lineHeight:1.6}}>{d}</div>
          </div>
        ))}
      </div>

      <h2 style={{fontSize:20,fontWeight:500,textAlign:"center",marginBottom:8}}>Architecture Technique</h2>
      <p style={{textAlign:"center",color:"var(--color-text-secondary)",fontSize:13,marginBottom:20}}>Stack moderne, scalable et prête pour la production</p>
      <div style={{display:"flex",alignItems:"center",overflowX:"auto",gap:0,marginBottom:28,padding:"4px 0"}}>
        {["Saisie élève","NLP & Intent","GPT-4o-mini + RAG","Pédagogie ZPD","Réponse structurée","Feedback & profil"].map((step,i,arr)=>(
          <div key={step} style={{display:"flex",alignItems:"center",flexShrink:0}}>
            <div style={{padding:"10px 14px",background:i===2?"#1D9E75":"var(--color-background-secondary)",border:`0.5px solid ${i===2?"#1D9E75":"var(--color-border-tertiary)"}`,borderRadius:8,fontSize:11,textAlign:"center",color:i===2?"#fff":"var(--color-text-primary)",minWidth:100}}>
              <div style={{fontSize:10,opacity:.65,marginBottom:2}}>0{i+1}</div>{step}
            </div>
            {i<arr.length-1 && <span style={{color:"var(--color-text-secondary)",padding:"0 5px",fontSize:14}}>→</span>}
          </div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:11,marginBottom:52}}>
        {stack.map(({l,t,d})=>(
          <div key={l} style={{background:"var(--color-background-secondary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:10,padding:14}}>
            <div style={{fontSize:10,textTransform:"uppercase",letterSpacing:".07em",color:"var(--color-text-secondary)",fontWeight:500,marginBottom:3}}>{l}</div>
            <div style={{fontWeight:500,fontSize:13,marginBottom:4}}>{t}</div>
            <div style={{fontSize:11,color:"var(--color-text-secondary)",lineHeight:1.55}}>{d}</div>
          </div>
        ))}
      </div>

      <div style={{textAlign:"center",padding:"36px 0 12px",borderTop:"0.5px solid var(--color-border-tertiary)"}}>
        <h2 style={{fontSize:26,fontWeight:500,marginBottom:11}}>Prêt à apprendre ?</h2>
        <p style={{color:"var(--color-text-secondary)",marginBottom:22,fontSize:14}}>Lance ta première session de tutorat maintenant.</p>
        <button onClick={onStart} style={{padding:"13px 38px",borderRadius:50,background:"#1D9E75",border:"none",color:"#fff",fontSize:15,cursor:"pointer",fontFamily:"inherit",fontWeight:500}}>Démarrer →</button>
      </div>
    </div>
  );
}
