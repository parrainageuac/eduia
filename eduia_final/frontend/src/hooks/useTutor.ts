import { useState, useCallback, useRef, useEffect } from "react";
import { chatApi, exerciseApi, quizApi, progressApi } from "../services/api";

export function useChat() {
  const [messages, setMessages] = useState<{ id: string; role: string; content: string; created_at: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const sessionRef = useRef<{ subject: string; level: string; mode: string } | null>(null);

  const startSession = useCallback(async (subject: string, level: string, mode: string) => {
    const session = await chatApi.startSession({ subject, level, mode });
    setSessionId(session.session_id);
    sessionRef.current = { subject, level, mode };
    setMessages([]);
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    if (!sessionId || !sessionRef.current) return;
    const userMsg = { id: Date.now().toString(), role: "user", content: text, created_at: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setStreamingText("");
    try {
      const response = await chatApi.sendMessage({ session_id: sessionId, message: text, ...sessionRef.current });
      const fullText = response.message;
      let i = 0;
      const interval = setInterval(() => {
        i += 4;
        if (i >= fullText.length) {
          clearInterval(interval);
          setStreamingText("");
          setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: "assistant", content: fullText, created_at: new Date().toISOString() }]);
          setIsLoading(false);
        } else {
          setStreamingText(fullText.slice(0, i));
        }
      }, 18);
    } catch (error) {
      setIsLoading(false);
      setStreamingText("");
    }
  }, [sessionId]);

  const endSession = useCallback(async (satisfaction?: number) => {
    if (sessionId) { await chatApi.endSession(sessionId, satisfaction); setSessionId(null); sessionRef.current = null; }
  }, [sessionId]);

  return { messages, isLoading, sessionId, streamingText, sendMessage, startSession, endSession, clearMessages: () => setMessages([]) };
}

export function useExercise() {
  const [exercise, setExercise] = useState<any>(null);
  const [result, setResult] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);

  const generate = useCallback(async (subject: string, level: string, topic: string) => {
    setIsGenerating(true); setResult(null); setHintsShown(0);
    try { setExercise(await exerciseApi.generate({ subject, level, topic })); }
    finally { setIsGenerating(false); }
  }, []);

  const submit = useCallback(async (answer: string) => {
    if (!exercise) return;
    setIsSubmitting(true);
    try { setResult(await exerciseApi.submit({ exercise_id: exercise.id, answer })); }
    finally { setIsSubmitting(false); }
  }, [exercise]);

  return { exercise, result, isGenerating, isSubmitting, hintsShown, generate, submit, showNextHint: () => { if (exercise && hintsShown < exercise.hints.length) setHintsShown(h => h + 1); }, reset: () => { setExercise(null); setResult(null); setHintsShown(0); } };
}

export function useQuiz() {
  const [question, setQuestion] = useState<any>(null);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [questionCount, setQuestionCount] = useState(0);

  const generate = useCallback(async (subject: string, level: string, topic: string) => {
    setIsLoading(true); setResult(null); setSelectedOption(null);
    try { setQuestion(await quizApi.generate({ subject, level, topic })); setQuestionCount(c => c + 1); }
    finally { setIsLoading(false); }
  }, []);

  const answer = useCallback(async (index: number) => {
    if (!question || result) return;
    setSelectedOption(index); setIsLoading(true);
    try {
      const res = await quizApi.answer({ question_id: question.id, answer_index: index });
      setResult(res); if (res.correct) setScore(s => s + 1);
    } finally { setIsLoading(false); }
  }, [question, result]);

  return { question, result, isLoading, selectedOption, score, questionCount, generate, answer, next: (s: string, l: string, t: string) => generate(s, l, t) };
}

export function useProgress() {
  const [dashboard, setDashboard] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    try { setDashboard(await progressApi.getDashboard()); }
    catch { }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  return { dashboard, isLoading, reload: load };
}

export function useTutorPrefs() {
  const [subject, setSubjectState] = useState(() => localStorage.getItem("pref_subject") || "mathematiques");
  const [level, setLevelState]     = useState(() => localStorage.getItem("pref_level")   || "lycee");
  const [mode, setModeState]       = useState(() => localStorage.getItem("pref_mode")    || "explain");

  const setSubject = (s: string) => { setSubjectState(s); localStorage.setItem("pref_subject", s); };
  const setLevel   = (l: string) => { setLevelState(l);   localStorage.setItem("pref_level",   l); };
  const setMode    = (m: string) => { setModeState(m);    localStorage.setItem("pref_mode",    m); };

  return { subject, level, mode, setSubject, setLevel, setMode };
}
