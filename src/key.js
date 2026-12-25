const API_ENDPOINT =
  import.meta.env.API_BASE_URL ||
  (import.meta.env.PROD ? "https://quizmaster-backend-tttw.onrender.com/" : "");
const WS_ENDPOINT =
  import.meta.env.WS_BASE_URL ||
  (import.meta.env.PROD ? "wss://quizmaster-backend-tttw.onrender.com/" : "");

export { API_ENDPOINT, WS_ENDPOINT };