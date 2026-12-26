import React from "react";
import {
  Trophy,
  Zap,
  Crown,
  Clock,
  Target,
  PlusSquare,
  DoorOpen,
  ArrowRight,
  Sparkles,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const getDiffBadge = (diff) => {
  switch (diff) {
    case "easy":
      return "bg-[#4ADE80] text-black";
    case "medium":
      return "bg-[#FFD028] text-black";
    case "hard":
      return "bg-[#F87171] text-white";
    default:
      return "bg-gray-200 text-black";
  }
};

const getQuizRoute = (quiz) =>
  quiz.status === "completed"
    ? `/leaderboard/${quiz.session_id}`
    : `/waiting/${quiz.session_id}`;

const StatCard = ({ icon: Icon, label, value, color, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`group text-left bg-white p-4 neo-card-interactive flex items-center gap-3.5`}
  >
    <div
      className={`w-11 h-11 ${color} border-[1.5px] border-gray-900 flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 group-hover:-rotate-3`}
    >
      <Icon size={20} strokeWidth={2.25} />
    </div>
    <div className="min-w-0">
      <p className="text-2xl font-black leading-none tracking-tight">{value}</p>
      <p className="text-[11px] font-bold text-gray-600 uppercase tracking-wider mt-1">
        {label}
      </p>
    </div>
  </button>
);

const DashboardWindow = ({
  username,
  createdQuizzes,
  enrolledQuizzes,
  onCreateClick,
  onJoinClick,
  onNavigateTab,
}) => {
  const navigate = useNavigate();
  const completedQuizzes = enrolledQuizzes?.filter((q) => q.status === "completed") || [];
  const activeQuizzes = enrolledQuizzes?.filter((q) => q.status !== "completed") || [];

  const recentHosted = createdQuizzes?.slice(0, 3) || [];
  const recentEnrolled = activeQuizzes?.slice(0, 3) || [];

  return (
    <div className="space-y-6 animate-slide-fade-up">
      {/* ========== HERO GREETING ========== */}
      <section className="relative overflow-hidden bg-[#FFD028] border-[1.5px] border-gray-900 shadow-[5px_5px_0px_0px_rgba(0,0,0,0.9)] p-6 md:p-7">
        {/* Decorative floating badge */}
        <div className="hidden sm:flex absolute right-6 top-6 w-14 h-14 bg-white border-[1.5px] border-gray-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,0.85)] items-center justify-center animate-float-slow">
          <Trophy size={28} strokeWidth={2.25} className="text-[#FB923C]" />
        </div>

        <div className="max-w-xl space-y-2 relative z-10">
          <span className="inline-flex items-center gap-1.5 bg-black text-white px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
            <Sparkles size={12} /> Ready to play?
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black uppercase tracking-tight leading-tight">
            Hey, {username || "Quizzer"}!
          </h2>
          <p className="text-sm sm:text-base font-medium text-black/80">
            Host a live battle in seconds or jump into a room with a code.
          </p>
        </div>

        {/* Two bold interactive action cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-6 relative z-10">
          <button
            type="button"
            onClick={onCreateClick}
            className="group bg-[#FB923C] p-4 neo-card-interactive flex items-center justify-between gap-4 text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 bg-white border-[1.5px] border-gray-900 flex items-center justify-center shrink-0 transition-transform group-hover:-rotate-6">
                <PlusSquare size={22} strokeWidth={2.5} />
              </div>
              <div>
                <div className="font-black text-base uppercase leading-none">
                  Create Quiz
                </div>
                <p className="text-xs font-semibold text-black/75 mt-1">
                  Manual or AI-generated
                </p>
              </div>
            </div>
            <ArrowRight
              size={20}
              strokeWidth={2.5}
              className="shrink-0 transition-transform duration-150 group-hover:translate-x-1"
            />
          </button>

          <button
            type="button"
            onClick={onJoinClick}
            className="group bg-[#4ADE80] p-4 neo-card-interactive flex items-center justify-between gap-4 text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 bg-white border-[1.5px] border-gray-900 flex items-center justify-center shrink-0 transition-transform group-hover:rotate-6">
                <DoorOpen size={22} strokeWidth={2.5} />
              </div>
              <div>
                <div className="font-black text-base uppercase leading-none">
                  Join Quiz
                </div>
                <p className="text-xs font-semibold text-black/75 mt-1">
                  Enter a 6-character code
                </p>
              </div>
            </div>
            <ArrowRight
              size={20}
              strokeWidth={2.5}
              className="shrink-0 transition-transform duration-150 group-hover:translate-x-1"
            />
          </button>
        </div>
      </section>

      {/* ========== INTERACTIVE STATS ========== */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard
          icon={Crown}
          label="Hosted"
          value={createdQuizzes?.length || 0}
          color="bg-[#C4B5FD]"
          onClick={() => onNavigateTab?.("created")}
        />
        <StatCard
          icon={Zap}
          label="Live Now"
          value={activeQuizzes.length}
          color="bg-[#67E8F9]"
          onClick={() => onNavigateTab?.("enrolled")}
        />
        <StatCard
          icon={Trophy}
          label="Completed"
          value={completedQuizzes.length}
          color="bg-[#86EFAC]"
          onClick={() => onNavigateTab?.("history")}
        />
        <StatCard
          icon={Target}
          label="Total Played"
          value={enrolledQuizzes?.length || 0}
          color="bg-[#F9A8D4]"
          onClick={() => onNavigateTab?.("history")}
        />
      </section>

      {/* ========== RECENT ACTIVITY ========== */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recently Hosted */}
        <div className="bg-white border-[1.5px] border-gray-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.85)] p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-sm uppercase tracking-wide flex items-center gap-2">
              <span className="w-6 h-6 bg-[#A78BFA] border border-gray-900 flex items-center justify-center">
                <Crown size={13} strokeWidth={2.5} />
              </span>
              Your Quizzes
            </h3>
            {createdQuizzes?.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigateTab?.("created")}
                className="text-xs font-bold uppercase text-gray-600 hover:text-black underline underline-offset-2 cursor-pointer"
              >
                View all
              </button>
            )}
          </div>

          {recentHosted.length > 0 ? (
            <div className="space-y-2.5">
              {recentHosted.map((quiz, idx) => (
                <button
                  key={quiz.session_id || quiz._id || idx}
                  type="button"
                  onClick={() => navigate(getQuizRoute(quiz))}
                  className="group w-full flex items-center justify-between gap-3 p-3 bg-[#FAF5FF] border-[1.5px] border-gray-900 hover:bg-[#EDE9FE] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.85)] transition-all cursor-pointer text-left"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">{quiz.title}</p>
                    <p className="text-[11px] font-medium text-gray-600 flex items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Users size={11} /> {quiz.participant_count ?? quiz.participants?.length ?? 0}
                      </span>
                      {quiz.join_code && (
                        <span className="font-mono font-bold text-black">
                          #{quiz.join_code}
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 border border-gray-900 ${
                        quiz.status === "completed"
                          ? "bg-[#4ADE80] text-black"
                          : getDiffBadge(quiz.difficulty)
                      }`}
                    >
                      {quiz.status === "completed" ? "Results" : quiz.difficulty}
                    </span>
                    <ArrowRight
                      size={15}
                      className="text-gray-500 transition-transform group-hover:translate-x-1 group-hover:text-black"
                    />
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center border-2 border-dashed border-gray-300">
              <Crown size={28} className="text-gray-300 mb-2" />
              <p className="font-bold text-sm text-gray-600">No quizzes hosted yet</p>
              <button
                type="button"
                onClick={onCreateClick}
                className="mt-3 px-4 py-1.5 bg-[#FB923C] border border-gray-900 text-xs font-bold uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,0.85)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all cursor-pointer"
              >
                Create First Quiz
              </button>
            </div>
          )}
        </div>

        {/* Active Enrollments */}
        <div className="bg-white border-[1.5px] border-gray-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.85)] p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-sm uppercase tracking-wide flex items-center gap-2">
              <span className="w-6 h-6 bg-[#22D3EE] border border-gray-900 flex items-center justify-center">
                <Zap size={13} strokeWidth={2.5} />
              </span>
              Active Sessions
            </h3>
            {activeQuizzes.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigateTab?.("enrolled")}
                className="text-xs font-bold uppercase text-gray-600 hover:text-black underline underline-offset-2 cursor-pointer"
              >
                View all
              </button>
            )}
          </div>

          {recentEnrolled.length > 0 ? (
            <div className="space-y-2.5">
              {recentEnrolled.map((quiz, idx) => (
                <button
                  key={quiz.session_id || quiz._id || idx}
                  type="button"
                  onClick={() => navigate(getQuizRoute(quiz))}
                  className="group w-full flex items-center justify-between gap-3 p-3 bg-[#ECFEFF] border-[1.5px] border-gray-900 hover:bg-[#CFFAFE] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.85)] transition-all cursor-pointer text-left"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">{quiz.title}</p>
                    <p className="text-[11px] font-medium text-gray-600 flex items-center gap-1.5 mt-0.5">
                      <Clock size={11} />
                      {quiz.duration ? `${quiz.duration} min` : "Live session"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 border border-gray-900 ${
                        quiz.status === "active"
                          ? "bg-[#4ADE80] text-black"
                          : "bg-[#FFD028] text-black"
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full bg-black ${quiz.status === "active" ? "animate-ping" : ""}`} />
                      {quiz.status === "active" ? "Live" : "Waiting"}
                    </span>
                    <ArrowRight
                      size={15}
                      className="text-gray-500 transition-transform group-hover:translate-x-1 group-hover:text-black"
                    />
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center border-2 border-dashed border-gray-300">
              <Zap size={28} className="text-gray-300 mb-2" />
              <p className="font-bold text-sm text-gray-600">No active battles right now</p>
              <button
                type="button"
                onClick={onJoinClick}
                className="mt-3 px-4 py-1.5 bg-[#4ADE80] border border-gray-900 text-xs font-bold uppercase shadow-[2px_2px_0px_0px_rgba(0,0,0,0.85)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all cursor-pointer"
              >
                Join with Code
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default DashboardWindow;
