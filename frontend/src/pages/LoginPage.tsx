import { useState } from "react";
import { authApi } from "../services/api";

export default function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [mode, setMode]         = useState<"login"|"register">("login");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async () => {
    setError(""); setLoading(true);
    try {
      if (mode === "login") {
        await authApi.login({ email, password });
      } else {
        await authApi.register({ email, username, password, full_name: fullName });
        await authApi.login({ email, password });
      }
      onLogin();
    } catch (e: any) {
      setError(e.message || "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const inp = { width:"100%", padding:"10px 14px", borderRadius:9, border:"0.5px solid var(--color-border-secondary)", background:"var(--color-background-primary)", color:"var(--color-text-primary)", fontSize:14, fontFamily:"inherit", outline:"none", marginBottom:12 } as React.CSSProperties;

  return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"var(--color-background-tertiary)",padding:20}}>
      <div style={{width:"100%",maxWidth:420}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{width:60,height:60,borderRadius:16,background:"#1D9E75",display:"flex",alignItems:"center",justifyContent:"center",fontSize:30,margin:"0 auto 14px"}}>🎓</div>
          <h1 style={{fontSize:24,fontWeight:500}}>EduIA</h1>
          <p style={{fontSize:13,color:"var(--color-text-secondary)",marginTop:4}}>Tuteur Intelligent — GPT-4o-mini</p>
        </div>
        <div style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:14,padding:"28px 28px 24px"}}>
          <div style={{display:"flex",background:"var(--color-background-secondary)",borderRadius:9,padding:3,marginBottom:22}}>
            {(["login","register"] as const).map(m => (
              <button key={m} onClick={()=>{setMode(m);setError("");}} style={{flex:1,padding:"7px 0",borderRadius:7,border:"none",fontSize:13,cursor:"pointer",fontFamily:"inherit",fontWeight:mode===m?500:400,background:mode===m?"var(--color-background-primary)":"transparent",color:mode===m?"var(--color-text-primary)":"var(--color-text-secondary)",transition:"all .15s"}}>
                {m==="login"?"Se connecter":"S'inscrire"}
              </button>
            ))}
          </div>
          {mode==="register" && (
            <>
              <label style={{fontSize:12,color:"var(--color-text-secondary)",display:"block",marginBottom:5}}>Nom complet</label>
              <input style={inp} type="text" placeholder="Jean Dupont" value={fullName} onChange={e=>setFullName(e.target.value)}/>
              <label style={{fontSize:12,color:"var(--color-text-secondary)",display:"block",marginBottom:5}}>Nom d'utilisateur</label>
              <input style={inp} type="text" placeholder="jean_dupont" value={username} onChange={e=>setUsername(e.target.value)}/>
            </>
          )}
          <label style={{fontSize:12,color:"var(--color-text-secondary)",display:"block",marginBottom:5}}>Email</label>
          <input style={inp} type="email" placeholder="votre@email.com" value={email} onChange={e=>setEmail(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleSubmit()}/>
          <label style={{fontSize:12,color:"var(--color-text-secondary)",display:"block",marginBottom:5}}>Mot de passe {mode==="register"&&<span style={{color:"var(--color-text-secondary)"}}>(min. 8 car., 1 maj., 1 chiffre)</span>}</label>
          <input style={{...inp,marginBottom:0}} type="password" placeholder="••••••••" value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleSubmit()}/>
          {error && <div style={{marginTop:12,padding:"9px 12px",background:"#FAECE7",border:"0.5px solid #D85A3040",borderRadius:8,fontSize:12,color:"#712B13"}}>⚠️ {error}</div>}
          <button onClick={handleSubmit} disabled={loading||!email||!password} style={{width:"100%",marginTop:16,padding:"11px 0",borderRadius:50,background:(!email||!password||loading)?"var(--color-border-secondary)":"#1D9E75",border:"none",color:"#fff",fontSize:14,cursor:(!email||!password||loading)?"default":"pointer",fontFamily:"inherit",fontWeight:500,transition:"background .2s"}}>
            {loading?"⏳ Connexion…":mode==="login"?"Se connecter →":"Créer mon compte →"}
          </button>
          <div style={{marginTop:18,padding:"12px 14px",background:"var(--color-background-secondary)",borderRadius:9,border:"0.5px solid var(--color-border-tertiary)"}}>
            <p style={{fontSize:11,color:"var(--color-text-secondary)",marginBottom:8,fontWeight:500}}>🚀 Compte de démonstration</p>
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>{setEmail("demo@eduia.app");setPassword("Demo1234!");setMode("login");}} style={{flex:1,padding:"7px 0",borderRadius:7,border:"0.5px solid #1D9E7540",background:"#1D9E7510",color:"#085041",fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>Remplir les champs</button>
              <button onClick={async()=>{setLoading(true);setError("");try{await authApi.login({email:"demo@eduia.app",password:"Demo1234!"});onLogin();}catch(e:any){setError(e.message);}finally{setLoading(false);}}} style={{flex:1,padding:"7px 0",borderRadius:7,border:"none",background:"#1D9E75",color:"#fff",fontSize:12,cursor:"pointer",fontFamily:"inherit",fontWeight:500}}>
                Connexion directe ✓
              </button>
            </div>
            <p style={{fontSize:10,color:"var(--color-text-secondary)",marginTop:6}}>demo@eduia.app / Demo1234!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
