import React, { useEffect, useState } from "react";
import {
  DashboardWindow,
  HostedQuizzesWindow,
  EnrolledQuizzesWindow,
  HistoryWindow,
  CreateQuizWindow,
  JoinQuizWindow,
} from "../components/layout/Layout";
import { useNavigate } from "react-router-dom";
import {
  Crown,
  Zap,
  PlusSquare,
  DoorOpen,
  Gamepad2,
  Trophy,
  LogOut,
  Menu,
} from "lucide-react";
import { useQuiz } from "../features/quiz/useQuiz";
import { useQuizSession } from "../features/quiz/useQuizSession";
import { useAuth } from "../features/auth/useAuth";

const navItems = [
  { id: "home", label: "Dashboard", icon: Gamepad2, color: "bg-[#FFD028]" },
  { id: "created", label: "Hosted", icon: Crown, color: "bg-[#A78BFA]" },
  { id: "enrolled", label: "Enrolled", icon: Zap, color: "bg-[#22D3EE]" },
  { id: "history", label: "History", icon: Trophy, color: "bg-[#F472B6]" },
  { id: "create", label: "Create", icon: PlusSquare, color: "bg-[#FB923C]" },
  { id: "join", label: "Join", icon: DoorOpen, color: "bg-[#4ADE80]" },
];

const HomePage = () => {
  const navigate = useNavigate();

  const { quizState, getAllQuizzes } = useQuiz();
  const { resetSession } = useQuizSession();
  const { authState, logoutUser } = useAuth();
  const { username } = authState;
  const { createdQuizzes, enrolledQuizzes } = quizState;

  const [activeWindow, setActiveWindow] = useState("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    resetSession();
    getAllQuizzes();
  }, []);

  // Filter Logic
  const activeEnrolled = enrolledQuizzes?.filter((q) => q.status !== "completed") || [];
  const completedEnrolled = enrolledQuizzes?.filter((q) => q.status === "completed") || [];
  const completedCreated = createdQuizzes?.filter((q) => q.status === "completed") || [];
  const counts = {
    created: createdQuizzes?.length || 0,
    enrolled: activeEnrolled.length,
    history: completedEnrolled.length + completedCreated.length,
  };

  const handleNavClick = (id) => {
    setActiveWindow(id);
    setSidebarOpen(false);
  };

  const activeItem = navItems.find((n) => n.id === activeWindow);
  const initial = username?.charAt(0)?.toUpperCase() || "Q";

  return (
    <div className="flex h-screen bg-dot-grid font-sans overflow-hidden selection:bg-[#FFD028] selection:text-black">
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden backdrop-blur-[1px]"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ========== SIDEBAR ========== */}
      <aside
        className={`
          fixed md:static inset-y-0 left-0 z-40
          w-64 md:w-68 flex flex-col
          bg-white border-r-[1.5px] border-gray-900
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        {/* User Profile Card */}
        <div className="p-4 border-b-[1.5px] border-gray-900">
          <div className="flex items-center gap-3 bg-[#FFFBEB] border-[1.5px] border-gray-900 px-3 py-2.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.85)]">
            <div className="w-9 h-9 bg-[#FFD028] border-[1.5px] border-gray-900 flex items-center justify-center font-black text-base shrink-0">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 leading-none">
                Player
              </p>
              <h2 className="text-sm font-black uppercase tracking-tight truncate mt-0.5">
                {username || "Quizzer"}
              </h2>
            </div>
          </div>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {navItems.map(({ id, label, icon: Icon, color }) => {
            const isActive = activeWindow === id;
            const badgeCount = counts[id];
            return (
              <button
                key={id}
                onClick={() => handleNavClick(id)}
                className={`
                  group w-full flex items-center justify-between gap-3 px-3 py-2.5
                  font-bold text-xs uppercase tracking-wider
                  transition-all duration-150 text-left cursor-pointer
                  ${
                    isActive
                      ? `${color} border-[1.5px] border-gray-900 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.85)] -translate-y-[1px]`
                      : "bg-transparent border-[1.5px] border-transparent text-gray-700 hover:bg-gray-100 hover:text-black"
                  }
                `}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={`w-7 h-7 flex items-center justify-center transition-transform duration-150 group-hover:scale-110 ${
                      isActive ? "bg-white border border-gray-900" : "text-gray-600"
                    }`}
                  >
                    <Icon size={15} strokeWidth={2.25} />
                  </span>
                  {label}
                </span>
                {badgeCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] font-black border border-gray-900 leading-none ${
                      isActive ? "bg-white text-black" : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t-[1.5px] border-gray-900">
          <button
            onClick={logoutUser}
            className="
              w-full flex items-center gap-3 px-3 py-2.5
              bg-white hover:bg-[#FEE2E2] text-gray-800 hover:text-red-900
              border-[1.5px] border-gray-900 font-bold text-xs uppercase tracking-wider
              shadow-[2px_2px_0px_0px_rgba(0,0,0,0.85)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]
              transition-all cursor-pointer
            "
          >
            <span className="w-7 h-7 flex items-center justify-center bg-[#FF6B6B] text-white border border-gray-900">
              <LogOut size={14} strokeWidth={2.25} />
            </span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ========== MAIN CONTENT ========== */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar (compact on desktop, drawer toggle on mobile) */}
        <header className="flex items-center justify-between px-4 md:px-8 py-2.5 border-b-[1.5px] border-gray-900 bg-white/95 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="md:hidden p-2 border-[1.5px] border-gray-900 bg-[#FFD028] shadow-[2px_2px_0px_0px_rgba(0,0,0,0.85)] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-all cursor-pointer"
            >
              <Menu size={18} strokeWidth={2.25} />
            </button>
            {activeItem && (
              <div className="flex items-center gap-2">
                <span className={`w-6 h-6 ${activeItem.color} border border-gray-900 flex items-center justify-center`}>
                  <activeItem.icon size={13} strokeWidth={2.25} />
                </span>
                <h1 className="text-base font-black uppercase tracking-tight">
                  {activeItem.label}
                </h1>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleNavClick("join")}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#4ADE80] border border-gray-900 text-xs font-bold uppercase hover:-translate-y-[1px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.85)] transition-all cursor-pointer"
            >
              <DoorOpen size={13} strokeWidth={2.5} /> Join
            </button>
            <button
              type="button"
              onClick={() => handleNavClick("create")}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FB923C] border border-gray-900 text-xs font-bold uppercase hover:-translate-y-[1px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.85)] transition-all cursor-pointer"
            >
              <PlusSquare size={13} strokeWidth={2.5} /> Create
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <div className="max-w-5xl mx-auto">
            {activeWindow === "home" && (
              <DashboardWindow
                username={username}
                createdQuizzes={createdQuizzes}
                enrolledQuizzes={enrolledQuizzes}
                onCreateClick={() => handleNavClick("create")}
                onJoinClick={() => handleNavClick("join")}
                onNavigateTab={handleNavClick}
              />
            )}

            {activeWindow === "created" && (
              <HostedQuizzesWindow
                createdQuizzes={createdQuizzes}
                onNavigate={navigate}
                onCreateClick={() => handleNavClick("create")}
                onClose={() => handleNavClick("home")}
              />
            )}

            {activeWindow === "enrolled" && (
              <EnrolledQuizzesWindow
                activeEnrolled={activeEnrolled}
                onNavigate={navigate}
                onClose={() => handleNavClick("home")}
              />
            )}

            {activeWindow === "history" && (
              <HistoryWindow
                completedEnrolled={completedEnrolled}
                completedHosted={completedCreated}
                onNavigate={navigate}
                onClose={() => handleNavClick("home")}
              />
            )}

            {activeWindow === "create" && (
              <CreateQuizWindow onClose={() => handleNavClick("home")} />
            )}

            {activeWindow === "join" && (
              <JoinQuizWindow onClose={() => handleNavClick("home")} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default HomePage;
