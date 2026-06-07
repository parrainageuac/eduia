import { useState, useCallback, useEffect } from "react";
import TutorPage    from "./pages/TutorPage";
import ProgressPage from "./pages/ProgressPage";
import ExercisePage from "./pages/ExercisePage";
import QuizPage     from "./pages/QuizPage";
import LandingPage  from "./pages/LandingPage";
import LoginPage    from "./pages/LoginPage";
import Navbar       from "./components/Navbar";

const BASE_URL = "http://localhost:8000/api";

export default function App() {
  const [page, setPage]             = useState("landing");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [checking, setChecking]     = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("eduia_token");
    if (!token) { setChecking(false); return; }
    fetch(`${BASE_URL}/auth/verify`, { headers: { "Authorization": `Bearer ${token}` } })
      .then(r => { if (r.ok) { setIsLoggedIn(true); setPage("tutor"); } else { localStorage.removeItem("eduia_token"); } })
      .catch(() => { localStorage.removeItem("eduia_token"); })
      .finally(() => setChecking(false));
  }, []);

  const nav = useCallback((p: string) => {
    if (!isLoggedIn && p !== "landing" && p !== "login") { setPage("login"); return; }
    setPage(p); window.scrollTo(0, 0);
  }, [isLoggedIn]);

  const handleLogin  = () => { setIsLoggedIn(true); setPage("tutor"); };
  const handleLogout = () => { localStorage.removeItem("eduia_token"); setIsLoggedIn(false); setPage("landing"); };

  if (checking) return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:16}}>
      <div style={{width:50,height:50,borderRadius:13,background:"#1D9E75",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26}}>🎓</div>
      <p style={{fontSize:14,color:"var(--color-text-secondary)"}}>Chargement d'EduIA…</p>
    </div>
  );

  if (page === "login") return <LoginPage onLogin={handleLogin}/>;

  return (
    <div>
      {page !== "landing" && isLoggedIn && <Navbar currentPage={page} onNavigate={nav} onLogout={handleLogout}/>}
      {page === "landing"  && <LandingPage onStart={() => isLoggedIn ? nav("tutor") : nav("login")}/>}
      {page === "tutor"    && isLoggedIn && <TutorPage onNavigate={nav}/>}
      {page === "progress" && isLoggedIn && <ProgressPage onNavigate={nav}/>}
      {page === "exercise" && isLoggedIn && <ExercisePage/>}
      {page === "quiz"     && isLoggedIn && <QuizPage/>}
    </div>
  );
}
