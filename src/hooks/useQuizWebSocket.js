import { useEffect } from "react";
import { useGlobalWebSocket } from "../context/WebSocketContext.jsx";

export const useQuizWebSocket = (sessionId) => {
  const { connect } = useGlobalWebSocket();

  useEffect(() => {
    if (!sessionId) return;
    connect(sessionId);
  }, [sessionId, connect]);
};
