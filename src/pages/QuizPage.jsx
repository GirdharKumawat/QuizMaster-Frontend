import React, { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Clock, CheckCircle, Play, Zap, HelpCircle, AlertTriangle, ChevronRight } from "lucide-react";
import { Button } from "../components/UI/ui";
import ConnectionBadge from "../components/UI/ConnectionBadge";
import { useQuizSession } from "../features/quiz/useQuizSession";
import { useQuizWebSocket } from "../hooks/useQuizWebSocket";
import { useAuth } from "../features/auth/useAuth";
import { setCurrentQuestionIndex } from "../features/quiz/quizSessionSlice";
import {
  getRandomDemoQuestions,
  getDemoTopics,
  getDemoTopicCount,
} from "../data/demoQuestions";

import { useDispatch } from "react-redux";

function QuizPage() {
  const { session_id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { authState } = useAuth();  
  const { id, role } = authState;
  const isGuest = role === "guest";

  const {
    quizSession,
    getQuestions,
    submitAnswer,
    markCompleted,
    startQuizForParticipant,
    getQuizDetails,
  } = useQuizSession();

  const {
    status,
    title,
    playerStatus,
    questions,
    currentQuestionIndex,
    participants,
    duration,
    isInitialState,
    session_id: storedSessionId,
  } = quizSession;

  useQuizWebSocket(session_id);
  const [timeLeft, setTimeLeft] = useState(0);

  // Sync timeLeft from session state when data loads/refreshes
  useEffect(() => {
    const participant = participants.find((p) => p.user_id === id);
    if (participant?.timeLeft != null && participant.status === "active") {
      setTimeLeft(participant.timeLeft);
      setTimerStarted(true);
    } else if (duration > 0) {
      setTimeLeft(duration * 60);
    }
  }, [participants, id, duration]);

  const [selectedOption, setSelectedOption] = useState("");
  const [timerStarted, setTimerStarted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [demoIndex, setDemoIndex] = useState(0);
  const [demoSelected, setDemoSelected] = useState("");
  const [demoScore, setDemoScore] = useState(0);
  const [demoTimeLeft, setDemoTimeLeft] = useState(300);
  const [demoStarted, setDemoStarted] = useState(false);
  const [demoSet, setDemoSet] = useState([]);
  const [demoTopic, setDemoTopic] = useState("All");
  const demoTopics = getDemoTopics();
  // Derived values
  const totalQuestions = questions.length;
  const currentQuestion = questions[currentQuestionIndex] || null;
  const progress = totalQuestions
    ? ((currentQuestionIndex + 1) / totalQuestions) * 100
    : 0;
  const isLast = currentQuestionIndex === totalQuestions - 1;

  useEffect(() => {
    let isActive = true;

    const loadQuiz = async () => {
      if (isGuest) return;

      if (!id) {
        return; // Don't fetch until id is available
      }

      if (isInitialState || storedSessionId !== session_id) {
        const data = await getQuizDetails(session_id, id);
        if (!data && isActive) {
          navigate("/404", { replace: true });
          return;
        }
      }

      if(questions.length === 0) {
        const res = await getQuestions(session_id);
        if (!res && isActive) {
          navigate("/404", { replace: true });
          return;
        }
      }

    };

    loadQuiz();

    return () => {
      isActive = false;
    };
  }, [isGuest, isInitialState, storedSessionId, session_id, id,  getQuizDetails, getQuestions]);

  // Timer countdown (only once participant starts the quiz)
  useEffect(() => {
    if (isGuest || !timerStarted || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isGuest, timerStarted, timeLeft]);

  const handleQuizComplete = useCallback(async () => {
    await markCompleted(session_id);
    navigate(`/leaderboard/${session_id}`);
  }, [markCompleted, navigate, session_id]);

  // Handle time up only after timer has actually started
  useEffect(() => {
    if (isGuest || !timerStarted || !totalQuestions) return;

    if (timeLeft <= 0) {
      handleQuizComplete();
    }
  }, [isGuest, timerStarted, totalQuestions, timeLeft, handleQuizComplete]);

  // Navigate to leaderboard when quiz ends via WebSocket
  useEffect(() => {
    if (isGuest) return;
    if (status === "completed") {
      navigate(`/leaderboard/${session_id}`);
    }
  }, [status, session_id]);

  useEffect(() => {
    if (!isGuest || !demoStarted || demoTimeLeft <= 0) return;

    const timer = setInterval(() => {
      setDemoTimeLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [isGuest, demoStarted, demoTimeLeft]);

  useEffect(() => {
    if (!isGuest || !demoStarted) return;

    if (demoTimeLeft <= 0) {
      navigate("/score", {
        state: { score: demoScore, total: demoSet.length },
      });
    }
  }, [isGuest, demoStarted, demoTimeLeft, demoScore, navigate, demoSet.length]);

  const beginQuiz = async () => {
    // Fullscreen is optional — ignore rejections on mobile/Safari
    try {
      if (document.documentElement.requestFullscreen) {
        const res = document.documentElement.requestFullscreen();
        if (res && typeof res.catch === "function") {
          res.catch(() => {});
        }
      }
    } catch {
      // Ignore fullscreen errors
    }
    await startQuizForParticipant(session_id);
    setTimerStarted(true);
  };

  const beginDemo = () => {
    const topicTotal = getDemoTopicCount(demoTopic);
    const total = topicTotal > 0 ? Math.min(5, topicTotal) : 5;
    const nextSet = getRandomDemoQuestions(demoTopic, total);

    if (!nextSet.length) {
      setDemoTopic("All");
      setDemoSet(getRandomDemoQuestions("All", 5));
    } else {
      setDemoSet(nextSet);
    }

    setDemoIndex(0);
    setDemoSelected("");
    setDemoScore(0);
    setDemoTimeLeft(300);
    setDemoStarted(true);
  };

  const handleNext = useCallback(async () => {
    if (!selectedOption || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await submitAnswer({
        session_id: session_id,
        question_index: currentQuestionIndex,
        answer: selectedOption,
      });

      setSelectedOption("");

      if (isLast) {
        await handleQuizComplete();
      } else {
        dispatch(setCurrentQuestionIndex(currentQuestionIndex + 1));
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [selectedOption, isSubmitting, submitAnswer, session_id, currentQuestionIndex, isLast, handleQuizComplete, dispatch]);

  // Keyboard shortcuts: 1-4 or A-D to select option, Enter to advance
  useEffect(() => {
    if (isGuest || playerStatus === "lobby" || !currentQuestion) return;
    const onKeyDown = (e) => {
      const options = currentQuestion.options || [];
      const key = e.key.toLowerCase();
      const idx = ["1", "2", "3", "4"].indexOf(key);
      const alphaIdx = ["a", "b", "c", "d"].indexOf(key);
      const chosenIdx = idx !== -1 ? idx : alphaIdx;
      if (chosenIdx !== -1 && options[chosenIdx]) {
        setSelectedOption(options[chosenIdx]);
      } else if (key === "enter" && selectedOption && !isSubmitting) {
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isGuest, playerStatus, currentQuestion, selectedOption, isSubmitting, handleNext]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleDemoNext = () => {
    if (!demoSelected) return;

    const current = demoSet[demoIndex];
    const isCorrect = demoSelected === current.answer;
    const nextScore = isCorrect ? demoScore + 1 : demoScore;

    setDemoScore(nextScore);
    setDemoSelected("");

    if (demoIndex >= demoSet.length - 1) {
      navigate("/score", {
        state: { score: nextScore, total: demoSet.length },
      });
      return;
    }

    setDemoIndex((prev) => prev + 1);
  };

  if (isGuest && !demoStarted) {
    const topicCount = getDemoTopicCount(demoTopic);
    const displayCount = topicCount ? Math.min(5, topicCount) : 5;
    return (
      <div className="min-h-screen bg-[#F0F2F5] flex items-center justify-center p-4">
        <div className="max-w-lg w-full border-[1.5px] border-gray-900 bg-white p-8 shadow-[5px_5px_0px_0px_rgba(0,0,0,0.6)] space-y-6">
          <div className="w-18 h-18 mx-auto bg-[#4ADE80] border-[1.5px] border-gray-900 flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)]">
            <Play size={36} strokeWidth={2.5} className="text-black ml-1" />
          </div>

          <div className="text-center space-y-2">
            <h1 className="text-2xl md:text-3xl font-bold uppercase">
              Demo Quiz
            </h1>
            <p className="font-medium text-gray-600">Play as Guest</p>
          </div>

          <div className="border-[1.5px] border-gray-900 bg-gray-50 p-4 space-y-3">
            <div className="flex justify-between">
              <span className="font-semibold uppercase text-sm">Questions</span>
              <span className="font-bold bg-black text-white px-2">
                {displayCount}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold uppercase text-sm">Time Limit</span>
              <span className="font-bold bg-black text-white px-2">5 MIN</span>
            </div>
          </div>

          <div className="border-[1.5px] border-gray-900 bg-white p-4">
            <p className="font-bold uppercase text-sm mb-3">Choose Topic</p>
            <div className="flex flex-wrap gap-2">
              {demoTopics.map((topic) => (
                <button
                  key={topic}
                  onClick={() => setDemoTopic(topic)}
                  className={`px-3 py-2 border-[1.5px] border-gray-900 text-sm font-bold uppercase transition-all ${
                    demoTopic === topic
                      ? "bg-black text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)]"
                      : "bg-white hover:bg-gray-50"
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <div className="border-[1.5px] border-gray-900 bg-[#FFD028] p-4 flex items-start gap-3">
            <AlertTriangle size={18} strokeWidth={2.5} className="shrink-0 mt-0.5" />
            <p className="text-sm font-bold">
              This is a demo. Sign up to save your results on the leaderboard.
            </p>
          </div>

          <Button
            onClick={beginDemo}
            className="w-full py-3.5 bg-[#4ADE80] text-black border-[1.5px] border-gray-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)] hover:shadow-none hover:translate-x-[3px] hover:translate-y-[3px] transition-all rounded-none font-bold text-xl uppercase flex items-center justify-center gap-2"
          >
            <Zap size={22} strokeWidth={2.5} />
            Start Demo
          </Button>
        </div>
      </div>
    );
  }

  if (isGuest) {
    const currentDemoQuestion = demoSet[demoIndex] || null;
    const demoProgress = demoSet.length
      ? ((demoIndex + 1) / demoSet.length) * 100
      : 0;
    const demoIsLast = demoIndex >= demoSet.length - 1;

    return (
      <div className="min-h-screen bg-[#F0F2F5] p-4 md:p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-3">
              <div
                className={`px-5 py-3 border-[1.5px] border-gray-900 flex items-center gap-3 shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)] ${
                  demoTimeLeft <= 60 ? "bg-red-500 text-white" : "bg-white"
                }`}
              >
                <Clock size={18} strokeWidth={2.5} />
                <span className="font-mono text-xl font-bold">
                  {formatTime(demoTimeLeft)}
                </span>
              </div>

              <div className="px-4 py-3 border-[1.5px] border-gray-900 bg-[#A78BFA] flex items-center gap-2 shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)]">
                <HelpCircle size={16} strokeWidth={2.5} />
                <span className="font-bold">
                  {demoIndex + 1} / {demoSet.length}
                </span>
              </div>
            </div>

            <div className="w-full md:w-1/3 h-4 bg-white border-[1.5px] border-gray-900 overflow-hidden">
              <div
                className="h-full bg-[#4ADE80] transition-all duration-500 ease-out"
                style={{ width: `${demoProgress}%` }}
              />
            </div>
          </div>

          <div className="border-[1.5px] border-gray-900 bg-white p-6 md:p-8 shadow-[5px_5px_0px_0px_rgba(0,0,0,0.6)] flex flex-col min-h-[500px]">
            {currentDemoQuestion ? (
              <>
                <div className="space-y-4 min-h-[120px]">
                  <div className="inline-block bg-black text-white px-3 py-1 font-bold text-sm uppercase">
                    Question {demoIndex + 1}
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold leading-snug line-clamp-3">
                    {currentDemoQuestion.question}
                  </h2>
                </div>

                <div className="grid gap-3 flex-1 content-start mt-6">
                  {(currentDemoQuestion.options || []).map((opt, idx) => {
                    const isSelected = demoSelected === opt;
                    return (
                      <button
                        key={idx}
                        onClick={() => setDemoSelected(opt)}
                        className={`w-full text-left p-4 border-[1.5px] border-gray-900 transition-all flex items-center gap-4 min-h-[64px] ${
                          isSelected
                            ? "bg-[#4ADE80] shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)] translate-x-[-1.5px] translate-y-[-1.5px]"
                            : "bg-white hover:bg-gray-50"
                        }`}
                      >
                        <div
                          className={`w-9 h-9 shrink-0 border-[1.5px] border-gray-900 flex items-center justify-center font-bold text-lg ${
                            isSelected
                              ? "bg-black text-white"
                              : "bg-gray-100"
                          }`}
                        >
                          {isSelected ? (
                            <CheckCircle size={18} strokeWidth={2.5} />
                          ) : (
                            String.fromCharCode(65 + idx)
                          )}
                        </div>
                        <span className="font-medium text-lg line-clamp-2 break-words">
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-6 mt-auto border-t-[1.5px] border-gray-900 flex justify-end">
                  <Button
                    onClick={handleDemoNext}
                    disabled={!demoSelected}
                    className={`px-8 py-3 border-[1.5px] border-gray-900 font-bold text-lg uppercase flex items-center gap-2 transition-all rounded-none ${
                      !demoSelected
                        ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                        : "bg-[#FB923C] text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)] hover:shadow-none hover:translate-x-[3px] hover:translate-y-[3px]"
                    }`}
                  >
                    {demoIsLast ? "Finish Quiz" : "Next"}
                    <ChevronRight size={18} strokeWidth={2.5} />
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-20 font-bold text-gray-500 uppercase">
                No question data available.
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-[#F0F2F5] flex items-center justify-center">
        <div className="border-[1.5px] border-gray-900 bg-white p-8 shadow-[5px_5px_0px_0px_rgba(0,0,0,0.6)] animate-pulse">
          <span className="font-bold text-xl uppercase">Loading Question...</span>
        </div>
      </div>
    );
  }

  // Start Quiz screen
  if (currentQuestion && playerStatus === "lobby") {
    return (
      <div className="min-h-screen bg-dot-grid flex items-center justify-center p-4">
        <div className="max-w-lg w-full border-[1.5px] border-gray-900 bg-white p-8 shadow-[5px_5px_0px_0px_rgba(0,0,0,0.9)] space-y-6 animate-pop-in">
          <div className="w-20 h-20 mx-auto bg-[#4ADE80] border-[1.5px] border-gray-900 flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,0.85)] animate-float-slow">
            <Play size={38} strokeWidth={2.5} className="text-black ml-1" />
          </div>

          <div className="text-center space-y-1.5">
            <h1 className="text-3xl font-black uppercase tracking-tight">
              Ready to Battle?
            </h1>
            <p className="font-semibold text-gray-600">{title || "Quiz Session"}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#EDE9FE] border-[1.5px] border-gray-900 p-4 text-center">
              <p className="text-2xl font-black leading-none">{totalQuestions}</p>
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-700 mt-1">
                Questions
              </p>
            </div>
            <div className="bg-[#FEF3C7] border-[1.5px] border-gray-900 p-4 text-center">
              <p className="text-2xl font-black leading-none">{duration}m</p>
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-700 mt-1">
                Time Limit
              </p>
            </div>
          </div>

          <div className="border-[1.5px] border-gray-900 bg-[#FFFBEB] p-3.5 flex items-start gap-2.5 text-sm">
            <AlertTriangle size={18} strokeWidth={2.5} className="shrink-0 mt-0.5 text-[#D97706]" />
            <p className="font-medium text-gray-800">
              Timer starts immediately after clicking below. Tip: use keys{" "}
              <kbd className="px-1.5 py-0.5 text-xs font-bold bg-white border border-gray-900">A–D</kbd> &{" "}
              <kbd className="px-1.5 py-0.5 text-xs font-bold bg-white border border-gray-900">Enter</kbd>.
            </p>
          </div>

          <Button
            onClick={beginQuiz}
            className="w-full py-4 bg-[#4ADE80] enabled:hover:bg-[#34D399] text-black font-black text-xl uppercase"
          >
            <Zap size={22} strokeWidth={2.5} />
            Start Quiz
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dot-grid p-4 md:p-6">
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Top Bar (HUD) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Timer */}
            <div
              className={`px-4 py-2.5 border-[1.5px] border-gray-900 flex items-center gap-2.5 shadow-[3px_3px_0px_0px_rgba(0,0,0,0.85)] transition-colors ${
                timeLeft <= 60
                  ? "bg-[#EF4444] text-white animate-pulse"
                  : timeLeft <= 120
                  ? "bg-[#FFD028] text-black"
                  : "bg-white text-black"
              }`}
            >
              <Clock size={18} strokeWidth={2.5} />
              <span className="font-mono text-xl font-black">
                {formatTime(timeLeft)}
              </span>
            </div>

            {/* Question Counter */}
            <div className="px-4 py-2.5 border-[1.5px] border-gray-900 bg-white shadow-[3px_3px_0px_0px_rgba(0,0,0,0.85)] flex items-center gap-2">
              <HelpCircle size={16} strokeWidth={2.5} className="text-[#8B5CF6]" />
              <span className="font-black text-sm">
                Q{currentQuestionIndex + 1} <span className="text-gray-400 font-bold">/ {totalQuestions}</span>
              </span>
            </div>

            <ConnectionBadge />
          </div>

          {/* Progress Bar */}
          <div className="w-full md:w-1/3">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-gray-600 mb-1">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-3.5 bg-white border-[1.5px] border-gray-900 overflow-hidden shadow-[2px_2px_0px_0px_rgba(0,0,0,0.85)]">
              <div
                className="h-full bg-[#4ADE80] transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Question Card */}
        <div
          key={currentQuestionIndex}
          className="animate-slide-fade-up border-[1.5px] border-gray-900 bg-white p-6 md:p-8 shadow-[5px_5px_0px_0px_rgba(0,0,0,0.9)] flex flex-col min-h-[480px]"
        >
          {currentQuestion ? (
            <>
              {/* Question Text */}
              <div className="space-y-3 min-h-[110px]">
                <div className="inline-flex items-center gap-1.5 bg-[#8B5CF6] text-white px-3 py-1 border border-gray-900 font-black text-xs uppercase tracking-wider">
                  Question {currentQuestionIndex + 1}
                </div>
                <h2 className="text-xl md:text-2xl font-black leading-snug tracking-tight">
                  {currentQuestion.question}
                </h2>
              </div>

              {/* Tactile Options */}
              <div className="grid gap-3 flex-1 content-start mt-6">
                {(currentQuestion.options || []).map((opt, idx) => {
                  const isSelected = selectedOption === opt;
                  const keyCapColors = [
                    "bg-[#FFD028]",
                    "bg-[#A78BFA] text-white",
                    "bg-[#22D3EE]",
                    "bg-[#FB923C]",
                  ];
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedOption(opt)}
                      className={`group w-full text-left p-4 border-[1.5px] border-gray-900 transition-all duration-150 flex items-center gap-4 min-h-[64px] cursor-pointer ${
                        isSelected
                          ? "bg-[#4ADE80] shadow-[4px_4px_0px_0px_rgba(0,0,0,0.9)] -translate-x-[2px] -translate-y-[2px]"
                          : "bg-white hover:bg-gray-50 hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.85)]"
                      }`}
                    >
                      <div
                        className={`w-10 h-10 shrink-0 border-[1.5px] border-gray-900 flex items-center justify-center font-black text-base transition-transform group-hover:scale-105 ${
                          isSelected
                            ? "bg-black text-white"
                            : keyCapColors[idx % keyCapColors.length]
                        }`}
                      >
                        {isSelected ? <CheckCircle size={18} strokeWidth={2.5} /> : String.fromCharCode(65 + idx)}
                      </div>
                      <span className="font-semibold text-base md:text-lg break-words flex-1">
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Next Button */}
              <div className="pt-6 mt-auto border-t-[1.5px] border-gray-900 flex items-center justify-between gap-4">
                <span className="hidden sm:inline text-xs font-medium text-gray-500">
                  Tip: press A–D (or 1–4) to pick, Enter for next
                </span>
                <Button
                  onClick={handleNext}
                  disabled={!selectedOption || isSubmitting}
                  isLoading={isSubmitting}
                  className={`px-8 py-3 border-[1.5px] border-gray-900 font-bold text-lg uppercase flex items-center gap-2 transition-all rounded-none ${
                    !selectedOption || isSubmitting
                      ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                      : "bg-[#FB923C] text-black shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)] hover:shadow-none hover:translate-x-[3px] hover:translate-y-[3px]"
                  }`}
                >
                  {isLast ? "Finish Quiz" : "Next"}
                  <ChevronRight size={18} strokeWidth={2.5} />
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center py-20 font-bold text-gray-500 uppercase">
              No question data available.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default QuizPage;
