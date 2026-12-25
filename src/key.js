const API_ENDPOINT =
  import.meta.env.API_BASE_URL ||
  (import.meta.env.PROD ? "https://api.quizzmaster.in/" : "");
const WS_ENDPOINT =
  import.meta.env.WS_BASE_URL ||
  (import.meta.env.PROD ? "wss://api.quizzmaster.in/" : "");

export { API_ENDPOINT, WS_ENDPOINT };