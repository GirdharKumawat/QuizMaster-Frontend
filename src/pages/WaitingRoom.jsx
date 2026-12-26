import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Play,
  Copy,
  Check,
  Users,
  Clock,
  HelpCircle,
  Zap,
  Home,
  Sparkles,
  Loader2,
} from "lucide-react";
import { Button, toast } from "../components/UI/ui";
import ConnectionBadge from "../components/UI/ConnectionBadge";
import { useAuth } from "../features/auth/useAuth";
import { useQuizSession } from "../features/quiz/useQuizSession";
import { useQuizWebSocket } from "../hooks/useQuizWebSocket";

const AVATAR_COLORS = [
  "bg-[#FFD028]",
  "bg-[#A78BFA]",
  "bg-[#4ADE80]",
  "bg-[#22D3EE]",
  "bg-[#FB923C]",
  "bg-[#F472B6]",
];

const getAvatarColor = (seed = "") => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % AVATAR_COLORS.length;
  }
  return AVATAR_COLORS[Math.abs(hash)];
};

function WaitingRoomPage() {
  const navigate = useNavigate();
  const { session_id } = useParams();
  const [copied, setCopied] = useState(false);

  const { authState } = useAuth();
  const { id: userId } = authState;

  const { quizSession, startQuizSession, getQuizDetails } = useQuizSession();
  const {
    status,
    participants,
    title,
    duration,
    pointsPerCorrect,
    host_id,
    question_count,
    join_code,
    playerStatus,
    isInitialState,
    session_id: storedSessionId,
  } = quizSession;

  useQuizWebSocket(session_id);

  const isHost = host_id === userId;

  useEffect(() => {
    let isActive = true;

    const loadQuizDetails = async () => {
      if (!userId) return;
      if (isInitialState || storedSessionId !== session_id) {
        const data = await getQuizDetails(session_id, userId);
        if (!data && isActive) {
          navigate("/404", { replace: true });
        }
      }
    };

    loadQuizDetails();
    return () => {
      isActive = false;
    };
  }, [session_id, isInitialState, storedSessionId, userId, navigate, getQuizDetails]);

  useEffect(() => {
    if (isInitialState || storedSessionId !== session_id) return;

    if (playerStatus === "active" && !isHost) {
      toast.success({ title: "Quiz Started", detail: "Good luck!" });
      navigate(`/quiz/${session_id}`);
    }
    if (status === "completed" || playerStatus === "completed") {
      toast.info({
        title: "Quiz Ended",
        detail: "Redirecting to leaderboard...",
      });
      navigate(`/leaderboard/${session_id}`);
    }
    if (status === "active" && isHost) {
      navigate(`/leaderboard/${session_id}`);
    }
  }, [isHost, session_id, status, playerStatus, navigate, isInitialState, storedSessionId]);

  const handleStart = async () => {
    if (isHost) {
      if (participants.length === 0) {
        toast.error({
          title: "No Participants",
          detail: "At least one participant is required to start the quiz",
        });
        return;
      }
      await startQuizSession(session_id);
      navigate(`/leaderboard/${session_id}`);
    } else if (status === "active" && !isHost) {
      navigate(`/quiz/${session_id}`);
    } else {
      toast.error({
        title: "Permission Denied",
        detail: "Only the host can start the quiz",
      });
    }
  };

  const markCopied = () => {
    setCopied(true);
    toast.success({ title: "Copied!", detail: "Share this code with players" });
    setTimeout(() => setCopied(false), 2000);
  };

  const fallbackCopy = () => {
    const textarea = document.createElement("textarea");
    textarea.value = join_code || "";
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
      markCopied();
    } catch {
      toast.error({ title: "Failed", detail: "Could not copy code" });
    }
    document.body.removeChild(textarea);
  };

  const copyCode = () => {
    if (!join_code) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(join_code).then(markCopied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };

  if (isInitialState) {
    return (
      <div className="min-h-screen bg-dot-grid flex items-center justify-center p-4">
        <div className="border-[1.5px] border-gray-900 bg-white px-8 py-6 shadow-[5px_5px_0px_0px_rgba(0,0,0,0.85)] flex items-center gap-3">
          <Loader2 size={22} className="animate-spin" />
          <span className="font-black text-lg uppercase">Loading Room...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dot-grid p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6 animate-slide-fade-up">
        {/* Top Utility Row */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white neo-card-interactive font-bold text-xs uppercase"
          >
            <Home size={15} strokeWidth={2.5} />
            Home
          </button>
          <ConnectionBadge />
        </div>

        {/* Hero Room Banner */}
        <section className="border-[1.5px] border-gray-900 bg-[#FFD028] p-6 md:p-7 shadow-[5px_5px_0px_0px_rgba(0,0,0,0.9)]">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-4 min-w-0">
              <div className="inline-flex items-center gap-1.5 bg-black text-white px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
                <Sparkles size={12} /> {isHost ? "Host Lobby" : "Player Lobby"}
              </div>
              <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight leading-tight break-words">
                {title || "Quiz Lobby"}
              </h1>

              {/* Compact Info Pills */}
              <div className="flex flex-wrap gap-2.5">
                <span className="inline-flex items-center gap-1.5 bg-white border-[1.5px] border-gray-900 px-3 py-1.5 text-xs font-bold uppercase">
                  <HelpCircle size={14} strokeWidth={2.5} />
                  {question_count || 0} Questions
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white border-[1.5px] border-gray-900 px-3 py-1.5 text-xs font-bold uppercase">
                  <Clock size={14} strokeWidth={2.5} />
                  {duration} Min
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white border-[1.5px] border-gray-900 px-3 py-1.5 text-xs font-bold uppercase">
                  <Zap size={14} strokeWidth={2.5} />
                  {pointsPerCorrect || 1} Pt / Correct
                </span>
              </div>
            </div>

            {/* Tactile Join Code Ticket */}
            <button
              type="button"
              onClick={copyCode}
              title="Click to copy room code"
              className={`group shrink-0 min-w-[210px] p-4 text-left neo-card-interactive ${
                copied ? "bg-[#4ADE80]" : "bg-white"
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                <span>Room Code</span>
                <span className="inline-flex items-center gap-1 text-black">
                  {copied ? <Check size={13} strokeWidth={3} /> : <Copy size={13} strokeWidth={2.5} />}
                  {copied ? "Copied!" : "Copy"}
                </span>
              </div>
              <div className="font-mono text-3xl font-black tracking-[0.18em] text-center py-1">
                {join_code || "------"}
              </div>
            </button>
          </div>
        </section>

        {/* Live Action Strip */}
        {isHost && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border-[1.5px] border-gray-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.85)] p-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 bg-[#A78BFA] border-[1.5px] border-gray-900 flex items-center justify-center shrink-0">
                <Users size={18} strokeWidth={2.5} />
              </span>
              <div>
                <p className="font-black text-sm uppercase">
                  {participants.length === 0
                    ? "Waiting for players to join..."
                    : `${participants.length} player${participants.length > 1 ? "s" : ""} ready in the lobby`}
                </p>
                <p className="text-xs font-medium text-gray-600">
                  Share the code above, then launch when everyone is in.
                </p>
              </div>
            </div>
            <Button
              variant="secondary"
              onClick={handleStart}
              className="px-7 py-3 bg-[#4ADE80] enabled:hover:bg-[#34D399] text-black font-black text-sm uppercase shrink-0"
            >
              <Play size={18} strokeWidth={2.5} />
              Start Quiz
            </Button>
          </div>
        )}

        {!isHost && status === "active" && playerStatus === "lobby" && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#DCFCE7] border-[1.5px] border-gray-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.85)] p-4 animate-pop-in">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-green-600 animate-ping" />
              <div>
                <p className="font-black text-base uppercase">The quiz is live!</p>
                <p className="text-xs font-semibold text-green-900">
                  Hit the button to jump into the arena.
                </p>
              </div>
            </div>
            <Button
              onClick={handleStart}
              className="px-7 py-3 bg-[#4ADE80] enabled:hover:bg-[#34D399] text-black font-black text-sm uppercase shrink-0"
            >
              <Zap size={18} strokeWidth={2.5} />
              Join Competition
            </Button>
          </div>
        )}

        {!isHost && status !== "active" && (
          <div className="flex items-center gap-3 bg-white border-[1.5px] border-gray-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.85)] p-4">
            <span className="w-9 h-9 bg-[#FFD028] border-[1.5px] border-gray-900 flex items-center justify-center shrink-0">
              <Loader2 size={18} className="animate-spin" />
            </span>
            <div>
              <p className="font-black text-sm uppercase">Waiting for host to start...</p>
              <p className="text-xs font-medium text-gray-600">
                Keep this tab open — the button will pop up automatically.
              </p>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Animated Participants Grid */}
          <div className="lg:col-span-2 border-[1.5px] border-gray-900 bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,0.85)] p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-black text-base uppercase flex items-center gap-2">
                <Users size={18} strokeWidth={2.5} />
                Players
                <span className="bg-black text-white px-2 py-0.5 text-xs font-black">
                  {participants.length}
                </span>
              </h2>
            </div>

            {participants.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto custom-scrollbar pr-1">
                {participants.map((p, idx) => {
                  const isMe = p.user_id === userId;
                  return (
                    <div
                      key={p.user_id}
                      style={{ animationDelay: `${Math.min(idx * 40, 300)}ms` }}
                      className={`animate-pop-in flex items-center gap-3 p-3 border-[1.5px] border-gray-900 transition-transform hover:-translate-y-0.5 ${
                        isMe ? "bg-[#EDE9FE] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.85)]" : "bg-gray-50"
                      }`}
                    >
                      <div
                        className={`w-10 h-10 border-[1.5px] border-gray-900 flex items-center justify-center text-sm font-black shrink-0 ${getAvatarColor(
                          p.name || p.user_id
                        )}`}
                      >
                        {p.name?.charAt(0).toUpperCase() || "?"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm uppercase truncate">
                          {p.name}
                        </p>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                          {isMe ? "You • Ready" : "Ready"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 border-2 border-dashed border-gray-300">
                <Users size={34} className="mx-auto text-gray-300 mb-2" />
                <p className="font-bold text-sm uppercase text-gray-500">
                  No players yet
                </p>
                <p className="text-xs font-medium text-gray-400 mt-1">
                  Click the Room Code ticket above to copy & invite friends!
                </p>
              </div>
            )}
          </div>

          {/* Quick Tips Panel */}
          <div className="border-[1.5px] border-gray-900 bg-white shadow-[4px_4px_0px_0px_rgba(0,0,0,0.85)] p-5 h-fit">
            <h3 className="font-black text-sm uppercase mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-[#FB923C] border border-gray-900 flex items-center justify-center">
                <Zap size={13} strokeWidth={2.5} />
              </span>
              How it works
            </h3>
            <ul className="space-y-3 text-sm font-medium text-gray-700">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 bg-black text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>Use keys <kbd className="px-1.5 py-0.5 text-xs font-bold bg-gray-100 border border-gray-900">A–D</kbd> or click to pick an answer.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 bg-black text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>Press <kbd className="px-1.5 py-0.5 text-xs font-bold bg-gray-100 border border-gray-900">Enter</kbd> to jump straight to the next question.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 bg-black text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>Don't refresh once the timer starts — scores update live!</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WaitingRoomPage;
