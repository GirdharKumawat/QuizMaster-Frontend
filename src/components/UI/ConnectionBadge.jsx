import { useGlobalWebSocket } from "../../context/WebSocketContext";

function ConnectionBadge() {
  const { isWebSocketConnected } = useGlobalWebSocket() || {};

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold uppercase border border-gray-900 ${
        isWebSocketConnected ? "bg-[#DCFCE7] text-green-900" : "bg-[#FEF3C7] text-amber-900"
      }`}
      title={isWebSocketConnected ? "Connected for live updates" : "Reconnecting..."}
    >
      <span
        className={`w-2 h-2 rounded-full ${
          isWebSocketConnected ? "bg-green-600" : "bg-amber-500 animate-pulse"
        }`}
      />
      {isWebSocketConnected ? "Live" : "Reconnecting"}
    </span>
  );
}

export default ConnectionBadge;
