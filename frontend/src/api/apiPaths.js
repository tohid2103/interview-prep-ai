export const API_PATHS = {
  AUTH: {
    SIGNUP: "/api/auth/signup",
    LOGIN: "/api/auth/login",
    GET_PROFILE: "/api/auth/profile",
    UPDATE_PROFILE: "/api/auth/profile",
    CHANGE_PASSWORD: "/api/auth/change-password",
    DELETE_ACCOUNT: "/api/auth/account",
  },
  SESSION: {
    CREATE: "/api/sessions",
    GET_ALL: "/api/sessions",
    GET_ONE: (id) => `/api/sessions/${id}`,
    DELETE: (id) => `/api/sessions/${id}`,
    GENERATE_MORE: (id) => `/api/sessions/${id}/generate`,
    EXPLAIN_QUESTION: (id, qId) => `/api/sessions/${id}/questions/${qId}/explain`,
    TOGGLE_PIN: (id, qId) => `/api/sessions/${id}/questions/${qId}/pin`,
    QUIZ_GENERATE: (id) => `/api/sessions/${id}/quiz/generate`,
    QUIZ_SUBMIT: (id) => `/api/sessions/${id}/quiz/submit`,
  },
  STATS: {
    OVERVIEW: "/api/stats/overview",
    QUIZ_HISTORY: "/api/stats/quiz-history",
  },
};