export default function Navbar({ currentPage, onNavigate, onLogout }: { currentPage: string; onNavigate: (p: string) => void; onLogout: () => void; }) {
  const items = [{p:"tutor",l:"Tuteur IA",i:"💬"},{p:"exercise",l:"Exercices",i:"✏️"},{p:"quiz",l:"Quiz",i:"🎯"},{p:"progress",l:"Progression",i:"📊"}];
  return (
    <nav style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 22px",height:54,borderBottom:"0.5px solid var(--color-border-tertiary)",background:"var(--color-background-primary)",position:"sticky",top:0,zIndex:100}}>
      <button onClick={()=>onNavigate("landing")} style={{display:"flex",alignItems:"center",gap:9,background:"none",border:"none",cursor:"pointer",color:"var(--color-text-primary)",fontFamily:"inherit"}}>
        <div style={{width:30,height:30,borderRadius:8,background:"#1D9E75",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>🎓</div>
        <span style={{fontSize:17,fontWeight:500}}>EduIA</span>
      </button>
      <div style={{display:"flex",gap:3}}>
        {items.map(({p,l,i})=>(
          <button key={p} onClick={()=>onNavigate(p)} style={{padding:"5px 14px",borderRadius:20,border:"none",background:currentPage===p?"#1D9E75":"transparent",color:currentPage===p?"#fff":"var(--color-text-secondary)",fontSize:12,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:5,transition:"all .15s"}}>
            <span style={{fontSize:13}}>{i}</span>{l}
          </button>
        ))}
      </div>
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:"var(--color-text-secondary)"}}>
          <span style={{width:7,height:7,borderRadius:"50%",background:"#1D9E75",display:"inline-block"}}/>GPT-4o-mini
        </div>
        <button onClick={onLogout} style={{padding:"5px 12px",borderRadius:20,border:"0.5px solid var(--color-border-secondary)",background:"transparent",fontSize:11,cursor:"pointer",color:"var(--color-text-secondary)",fontFamily:"inherit"}}>Déconnexion</button>
      </div>
    </nav>
  );
}
