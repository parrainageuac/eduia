const BASE_URL = "http://localhost:8000/api";

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("eduia_token");
  const headers: Record<string, string> = { "Content-Type": "application/json", ...(options.headers as Record<string, string>) };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Erreur réseau" }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }
  if (response.status === 204) return {} as T;
  return response.json();
}

export const authApi = {
  register: (data: { email: string; username: string; password: string; full_name?: string }) =>
    request<{ id: string; email: string; username: string }>("/auth/register", { method: "POST", body: JSON.stringify(data) }),
  login: async (data: { email: string; password: string }) => {
    const result = await request<{ access_token: string; token_type: string; expires_in: number }>("/auth/login", { method: "POST", body: JSON.stringify(data) });
    localStorage.setItem("eduia_token", result.access_token);
    return result;
  },
  logout: () => localStorage.removeItem("eduia_token"),
  isAuthenticated: () => !!localStorage.getItem("eduia_token"),
};

export const chatApi = {
  startSession: (data: { subject: string; level: string; mode: string }) =>
    request<{ session_id: string; subject: string; level: string; mode: string; started_at: string }>("/chat/session", { method: "POST", body: JSON.stringify(data) }),
  sendMessage: (data: { session_id: string; message: string; subject: string; level: string; mode: string }) =>
    request<{ session_id: string; message: string; subject: string; level: string; mode: string }>("/chat/message", { method: "POST", body: JSON.stringify(data) }),
  getHistory: (sessionId: string) =>
    request<{ id: string; role: string; content: string; created_at: string }[]>(`/chat/history/${sessionId}`),
  endSession: (sessionId: string, satisfaction?: number) => {
    const params = satisfaction ? `?satisfaction=${satisfaction}` : "";
    return request(`/chat/session/${sessionId}${params}`, { method: "DELETE" });
  },
};

export const exerciseApi = {
  generate: (data: { subject: string; level: string; topic: string; difficulty?: string }) =>
    request<{ id: string; subject: string; level: string; difficulty: string; topic: string; statement: string; hints: string[]; concepts: string[]; estimated_min: number }>("/exercises/generate", { method: "POST", body: JSON.stringify(data) }),
  submit: (data: { exercise_id: string; answer: string }) =>
    request<{ exercise_id: string; score: number; correct: boolean; partial: boolean; feedback: string; errors: string[]; concepts_to_review: string[]; positive_points: string[] }>("/exercises/submit", { method: "POST", body: JSON.stringify(data) }),
};

export const quizApi = {
  generate: (params: { subject: string; level: string; topic: string }) =>
    request<{ id: string; question: string; options: string[]; subject: string; level: string; topic: string }>(`/quiz/generate?subject=${params.subject}&level=${params.level}&topic=${params.topic}`),
  answer: (data: { question_id: string; answer_index: number }) =>
    request<{ question_id: string; correct: boolean; correct_index: number; explanation: string; score_delta: number }>("/quiz/answer", { method: "POST", body: JSON.stringify(data) }),
};

export const progressApi = {
  getDashboard: () => request<any>("/progress/dashboard"),
};
