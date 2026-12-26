import { createContext, useContext, useRef, useMemo, useState, useCallback, useEffect } from "react";
import { useDispatch } from "react-redux";
import { WS_ENDPOINT } from "../key";
import {
  updateParticipantScore,
  updateParticipantStatus,
  addParticipant,
  setStatus,
  markAllParticipantsCompleted,
} from "../features/quiz/quizSessionSlice";

const WebSocketContext = createContext(null);

const PING_INTERVAL_MS = 25000;
const BASE_RECONNECT_DELAY_MS = 1000;
const MAX_RECONNECT_DELAY_MS = 15000;
const MAX_RECONNECT_ATTEMPTS = 8;

export const WebSocketProvider = ({ children }) => {
  const socketRef = useRef(null);
  const activeSessionRef = useRef(null);
  const shouldReconnectRef = useRef(false);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimerRef = useRef(null);
  const pingTimerRef = useRef(null);
  const connectRef = useRef(null);

  const dispatch = useDispatch();
  const [isWebSocketConnected, setIsWebSocketConnected] = useState(false);

  const clearTimers = useCallback(() => {
    if (pingTimerRef.current) {
      clearInterval(pingTimerRef.current);
      pingTimerRef.current = null;
    }
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  }, []);

  const closeCurrentSocket = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.onopen = null;
      socketRef.current.onclose = null;
      socketRef.current.onmessage = null;
      socketRef.current.onerror = null;
      socketRef.current.close();
      socketRef.current = null;
    }
  }, []);

  const connect = useCallback((sessionId) => {
    if (!sessionId) return;

    const normalizedWsUrl = WS_ENDPOINT
      ? WS_ENDPOINT.endsWith("/") ? WS_ENDPOINT : `${WS_ENDPOINT}/`
      : `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}/`;
    const wsUrl = `${normalizedWsUrl}ws/quiz/${sessionId}/`;

    // 1. Prevent duplicate connections — already open or connecting to the exact same session
    if (
      socketRef.current?.url === wsUrl &&
      (socketRef.current?.readyState === WebSocket.OPEN ||
       socketRef.current?.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    // 2. Close existing connection and clear timers before creating a new one
    const isNewSession = activeSessionRef.current !== sessionId;
    if (isNewSession) {
      reconnectAttemptsRef.current = 0;
    }
    activeSessionRef.current = sessionId;
    shouldReconnectRef.current = true;
    clearTimers();
    closeCurrentSocket();

    const ws = new WebSocket(wsUrl);
    socketRef.current = ws;

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        switch (data.type) {
          case "pong":
            break;

          case "participant_joined":
            dispatch(
              addParticipant({
                user_id: data.user_id,
                name: data.name,
                score: data.score,
                status: data.status,
                start_time: data.start_time,
              })
            );
            break;

          case "quiz_started":
            dispatch(setStatus("active"));
            break;

          case "quiz_ended":
            dispatch(setStatus("completed"));
            dispatch(markAllParticipantsCompleted());
            break;

          case "update_participant_score":
            dispatch(
              updateParticipantScore({
                user_id: data.user_id,
                score: data.score,
              })
            );
            break;

          case "update_participant_status":
            dispatch(
              updateParticipantStatus({
                user_id: data.user_id,
                status: data.status,
                start_time: data.quiz_start_time ?? data.start_time,
              })
            );
            break;

          default:
            break;
        }
      } catch (err) {
        console.error("WS Parse Error", err);
      }
    };

    ws.onopen = () => {
      if (socketRef.current !== ws) return;
      reconnectAttemptsRef.current = 0;
      setIsWebSocketConnected(true);

      // Keepalive heartbeat prevents Cloudflare/Render idle disconnects
      pingTimerRef.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: "ping" }));
        }
      }, PING_INTERVAL_MS);
    };

    ws.onerror = (err) => {
      if (socketRef.current !== ws) return;
      console.error("WebSocket error:", err);
    };

    ws.onclose = (event) => {
      if (socketRef.current !== ws) return;
      clearTimers();
      setIsWebSocketConnected(false);

      // Do not reconnect if explicitly disconnected or rejected for auth failure
      if (!shouldReconnectRef.current || activeSessionRef.current !== sessionId) {
        return;
      }
      if (event.code === 4001) {
        console.warn("WebSocket closed with 4001 (unauthenticated); not reconnecting.");
        shouldReconnectRef.current = false;
        return;
      }
      if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
        console.warn("WebSocket max reconnect attempts reached.");
        return;
      }

      const delay = Math.min(
        BASE_RECONNECT_DELAY_MS * 2 ** reconnectAttemptsRef.current,
        MAX_RECONNECT_DELAY_MS
      );
      reconnectAttemptsRef.current += 1;

      reconnectTimerRef.current = setTimeout(() => {
        if (shouldReconnectRef.current && activeSessionRef.current === sessionId) {
          connectRef.current?.(sessionId);
        }
      }, delay);
    };
  }, [dispatch, clearTimers, closeCurrentSocket]);

  useEffect(() => {
    connectRef.current = connect;
  }, [connect]);

  const disconnect = useCallback(() => {
    shouldReconnectRef.current = false;
    activeSessionRef.current = null;
    reconnectAttemptsRef.current = 0;
    clearTimers();
    closeCurrentSocket();
    setIsWebSocketConnected(false);
  }, [clearTimers, closeCurrentSocket]);

  useEffect(() => {
    return () => {
      shouldReconnectRef.current = false;
      clearTimers();
      closeCurrentSocket();
    };
  }, [clearTimers, closeCurrentSocket]);

  const value = useMemo(
    () => ({ connect, disconnect, isWebSocketConnected }),
    [connect, disconnect, isWebSocketConnected]
  );

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useGlobalWebSocket = () => useContext(WebSocketContext);
