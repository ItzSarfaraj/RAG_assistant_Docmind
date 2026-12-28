import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Flag, LoaderCircle } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { getQuiz, submitQuiz } from "../services/quizService";

const LETTERS = ["A", "B", "C", "D"];
const MAX_ANSWER_LENGTH = 4000;
const SECONDS_PER_QUESTION = { mcq: 60, written: 240 };

const primary =
  "flex items-center justify-center gap-1.5 rounded-lg bg-[#22201A] px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50";
const secondary =
  "flex items-center justify-center gap-1.5 rounded-lg border border-[#E6E1D3] bg-white px-4 py-2.5 text-xs font-semibold text-[#22201A] disabled:opacity-50";

// Saved in sessionStorage so a page refresh keeps answers and the same deadline
function loadSession(quiz) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(`quiz:${quiz._id}`));
    if (saved?.deadline) return saved;
  } catch {
    // ignore a corrupted entry
  }
  const seconds = quiz.questions.reduce(
    (sum, q) => sum + SECONDS_PER_QUESTION[q.type],
    0,
  );
  return { deadline: Date.now() + seconds * 1000, answers: {}, flags: {} };
}

function formatTime(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function Exam({ quiz }) {
  const navigate = useNavigate();
  const { questions } = quiz;

  const [initial] = useState(() => loadSession(quiz));
  const [answers, setAnswers] = useState(initial.answers);
  const [flags, setFlags] = useState(initial.flags);
  const [current, setCurrent] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const autoSubmitted = useRef(false);

  const remaining = Math.max(0, Math.ceil((initial.deadline - now) / 1000));
  const timeUp = remaining === 0;

  useEffect(() => {
    sessionStorage.setItem(
      `quiz:${quiz._id}`,
      JSON.stringify({ deadline: initial.deadline, answers, flags }),
    );
  }, [quiz._id, initial.deadline, answers, flags]);

  const submit = useCallback(async () => {
    try {
      setSubmitting(true);
      setConfirming(false);
      setError("");

      const payload = questions.map((q) => ({
        questionId: q._id,
        selectedIndex: answers[q._id]?.selectedIndex,
        text: answers[q._id]?.text,
      }));

      const result = await submitQuiz(quiz._id, payload, localStorage.getItem("token"));
      if (!result?.attempt?._id) throw new Error("Your result was not saved.");

      sessionStorage.removeItem(`quiz:${quiz._id}`);
      navigate(`/quiz/result/${result.attempt._id}`, { replace: true });
    } catch (err) {
      setError(err.message || "Failed to submit the quiz.");
      setSubmitting(false);
    }
  }, [answers, navigate, questions, quiz._id]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Submit once when the time runs out
  useEffect(() => {
    if (!timeUp || autoSubmitted.current) return;
    const id = setTimeout(() => {
      autoSubmitted.current = true;
      submit();
    }, 0);
    return () => clearTimeout(id);
  }, [timeUp, submit]);

  const question = questions[current];
  const selected = answers[question._id];

  const isAnswered = (q) =>
    q.type === "mcq"
      ? answers[q._id]?.selectedIndex !== undefined
      : Boolean(answers[q._id]?.text?.trim());

  const answeredCount = questions.filter(isAnswered).length;
  const unanswered = questions.length - answeredCount;
  const flaggedCount = Object.values(flags).filter(Boolean).length;

  const setAnswer = (value) =>
    setAnswers((prev) => ({ ...prev, [question._id]: value }));

  const toggleFlag = () =>
    setFlags((prev) => ({ ...prev, [question._id]: !prev[question._id] }));

  return (
    <div className="relative flex h-full w-full flex-col overflow-y-auto bg-[#F7F4EC] lg:flex-row lg:overflow-hidden">
      {submitting && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#F7F4EC]/90">
          <LoaderCircle size={22} className="animate-spin text-[#BD7B24]" />
          <p className="mt-3 text-xs font-semibold text-[#22201A]">Grading your answers...</p>
        </div>
      )}

      <aside className="shrink-0 space-y-4 border-b border-[#E6E1D3] bg-white p-5 lg:w-64 lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div>
          <p className="truncate text-sm font-semibold text-[#22201A]">{quiz.topic}</p>
          <p className="truncate text-[10px] uppercase tracking-wider text-[#A09A8B]">
            {quiz.subject} · {quiz.level}
          </p>
        </div>

        <p
          role="timer"
          aria-label="Time remaining"
          className={`text-3xl font-semibold tabular-nums ${
            remaining <= 60 ? "text-red-600" : "text-[#22201A]"
          }`}
        >
          {formatTime(remaining)}
        </p>

        <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10 lg:grid-cols-5">
          {questions.map((q, index) => (
            <button
              key={q._id}
              type="button"
              onClick={() => setCurrent(index)}
              aria-label={`Question ${index + 1}${isAnswered(q) ? ", answered" : ""}${flags[q._id] ? ", flagged" : ""}`}
              className={`relative h-9 rounded-md border text-[11px] font-semibold ${
                index === current
                  ? "border-[#22201A] bg-[#22201A] text-white"
                  : isAnswered(q)
                    ? "border-[#F1E2C3] bg-[#F1E2C3] text-[#6E4613]"
                    : "border-[#E6E1D3] bg-white text-[#75705F]"
              }`}
            >
              {index + 1}
              {flags[q._id] && (
                <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-red-500" />
              )}
            </button>
          ))}
        </div>

        <p className="text-[11px] text-[#8A8473]">
          {answeredCount}/{questions.length} answered · {flaggedCount} flagged
        </p>

        {confirming ? (
          <div className="rounded-lg border border-[#E3C98F] bg-[#FBF3E3] p-3">
            <p className="text-[11px] text-[#22201A]">
              {unanswered} unanswered. Submit anyway?
            </p>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={submit} className={primary}>Submit</button>
              <button type="button" onClick={() => setConfirming(false)} className={secondary}>
                Back
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => (unanswered > 0 && !timeUp ? setConfirming(true) : submit())}
            className={`${secondary} w-full`}
          >
            Submit quiz
          </button>
        )}
      </aside>

      <main className="flex-1 px-5 py-6 sm:px-8 lg:overflow-y-auto">
        <div className="mx-auto max-w-2xl">
          {timeUp && (
            <p className="mb-3 text-xs font-semibold text-red-600">Time is up.</p>
          )}

          <div className="rounded-2xl border border-[#E6E1D3] bg-white p-5 sm:p-6">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A09A8B]">
              Question {current + 1} of {questions.length} · {question.points}{" "}
              {question.points === 1 ? "point" : "points"}
            </p>
            <h1 className="mt-3 text-sm font-semibold leading-6 text-[#22201A]">
              {question.prompt}
            </h1>

            {question.type === "mcq" ? (
              <div className="mt-4 space-y-2">
                {question.options.map((option, index) => {
                  const active = selected?.selectedIndex === index;
                  return (
                    <button
                      key={index}
                      type="button"
                      disabled={timeUp}
                      aria-pressed={active}
                      onClick={() => setAnswer({ selectedIndex: index })}
                      className={`flex min-h-11 w-full items-center gap-3 rounded-lg border px-3.5 py-3 text-left text-xs leading-5 text-[#22201A] ${
                        active
                          ? "border-[#BD7B24] bg-[#FBF3E3]"
                          : "border-[#E6E1D3] bg-white hover:border-[#D4C5AA]"
                      }`}
                    >
                      <b>{LETTERS[index]}</b>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <textarea
                value={selected?.text || ""}
                onChange={(e) => setAnswer({ text: e.target.value })}
                disabled={timeUp}
                maxLength={MAX_ANSWER_LENGTH}
                rows={8}
                aria-label="Your answer"
                placeholder="Explain in your own words."
                className="mt-4 w-full resize-y rounded-lg border border-[#E6E1D3] bg-[#FBFAF6] p-3.5 text-xs leading-5 outline-none focus:border-[#BD7B24]"
              />
            )}
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-600">
              {error}
            </div>
          )}

          <div className="mt-4 flex flex-wrap justify-between gap-2">
            <button
              type="button"
              disabled={current === 0}
              onClick={() => setCurrent(current - 1)}
              className={secondary}
            >
              <ArrowLeft size={13} /> Previous
            </button>
            <button type="button" onClick={toggleFlag} className={secondary}>
              <Flag size={13} /> {flags[question._id] ? "Unflag" : "Flag for review"}
            </button>
            <button
              type="button"
              disabled={current === questions.length - 1}
              onClick={() => setCurrent(current + 1)}
              className={primary}
            >
              Next <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function QuizTake() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState({ id: null, quiz: null, error: "" });

  useEffect(() => {
    getQuiz(quizId, localStorage.getItem("token"))
      .then((data) => setState({ id: quizId, quiz: data.quiz, error: "" }))
      .catch((err) => setState({ id: quizId, quiz: null, error: err.message }));
  }, [quizId]);

  if (state.id !== quizId) {
    return (
      <div className="flex h-full items-center justify-center gap-2 bg-[#F7F4EC] text-xs text-[#8A8473]">
        <LoaderCircle size={15} className="animate-spin" /> Loading quiz...
      </div>
    );
  }

  if (!state.quiz) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#F7F4EC] px-6 text-center">
        <p className="text-xs text-red-600">{state.error || "Quiz not found."}</p>
        <button type="button" onClick={() => navigate("/quiz")} className={primary}>
          Back to quizzes
        </button>
      </div>
    );
  }

  return <Exam key={state.quiz._id} quiz={state.quiz} />;
}

export default QuizTake;