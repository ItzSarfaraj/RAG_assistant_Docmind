import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { getQuiz, submitQuiz } from "../services/quizService";

const LETTERS = ["A", "B", "C", "D"];
const MAX_ANSWER_LENGTH = 4000;

function QuizTake() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [answers, setAnswers] = useState({}); // { [questionId]: { selectedIndex?, text? } }
  const [current, setCurrent] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Please login first.");
        const data = await getQuiz(quizId, token);
        setQuiz(data.quiz);
      } catch (err) {
        setError(err.message || "Failed to load the quiz.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [quizId]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-[#F7F4EC]">
        <div className="flex items-center gap-2 text-xs text-[#8A8473]">
          <LoaderCircle size={15} className="animate-spin" />
          Loading quiz...
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#F7F4EC] px-6 text-center">
        <p className="text-xs text-red-600">{error || "Quiz not found."}</p>
        <button
          type="button"
          onClick={() => navigate("/quiz")}
          className="rounded-lg bg-[#22201A] px-4 py-2 text-xs font-semibold text-white"
        >
          Back to quizzes
        </button>
      </div>
    );
  }

  const questions = quiz.questions;
  const question = questions[current];
  const isLast = current === questions.length - 1;

  const isAnswered = (q) => {
    const a = answers[q._id];
    if (!a) return false;
    return q.type === "mcq" ? a.selectedIndex !== undefined : Boolean(a.text?.trim());
  };

  const answeredCount = questions.filter(isAnswered).length;
  const unanswered = questions.length - answeredCount;

  const setMcq = (index) =>
    setAnswers((prev) => ({ ...prev, [question._id]: { selectedIndex: index } }));

  const setText = (text) =>
    setAnswers((prev) => ({
      ...prev,
      [question._id]: { text: text.slice(0, MAX_ANSWER_LENGTH) },
    }));

  const handleSubmit = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Please login first.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const payload = questions.map((q) => ({
        questionId: q._id,
        selectedIndex: answers[q._id]?.selectedIndex,
        text: answers[q._id]?.text,
      }));

      const result = await submitQuiz(quiz._id, payload, token);
      if (!result?.attempt?._id) throw new Error("Your result was not saved.");
      navigate(`/quiz/result/${result.attempt._id}`, { replace: true });
    } catch (err) {
      setError(err.message || "Failed to submit the quiz.");
      setSubmitting(false);
      setConfirming(false);
    }
  };

  const requestSubmit = () => {
    if (unanswered > 0) setConfirming(true);
    else handleSubmit();
  };

  const selected = answers[question._id];

  return (
    <div className="relative h-full w-full overflow-y-auto bg-[#F7F4EC]">
      {submitting && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#F7F4EC]/90">
          <div className="text-center">
            <LoaderCircle size={22} className="mx-auto animate-spin text-[#BD7B24]" />
            <p className="mt-3 text-xs font-semibold text-[#22201A]">Grading your answers...</p>
            <p className="mt-1 text-[10px] text-[#8A8473]">Written answers can take a little while.</p>
          </div>
        </div>
      )}

      <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.15em] text-[#BD7B24]">
              {quiz.subject} · {quiz.level}
            </p>
            <h1 className="mt-1 truncate text-lg font-semibold text-[#22201A]">{quiz.topic}</h1>
          </div>
          <p className="shrink-0 text-[11px] text-[#8A8473]">
            {answeredCount}/{questions.length} answered
          </p>
        </div>

        <div className="mt-4 h-1 overflow-hidden rounded-full bg-[#E6E1D3]">
          <div
            className="h-full bg-[#BD7B24] transition-all"
            style={{ width: `${((current + 1) / questions.length) * 100}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {questions.map((q, index) => (
            <button
              key={q._id}
              type="button"
              onClick={() => setCurrent(index)}
              aria-label={`Go to question ${index + 1}`}
              className={`h-7 w-7 rounded-md text-[10px] font-semibold transition ${
                index === current
                  ? "bg-[#22201A] text-white"
                  : isAnswered(q)
                    ? "bg-[#F1E2C3] text-[#8C5A19]"
                    : "border border-[#E6E1D3] bg-white text-[#8A8473]"
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>

        <div className="mt-5 rounded-2xl border border-[#E6E1D3] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A09A8B]">
              Question {current + 1} of {questions.length}
            </p>
            <p className="text-[10px] text-[#A09A8B]">
              {question.points} {question.points === 1 ? "point" : "points"}
            </p>
          </div>

          <h2 className="mt-3 text-sm font-semibold leading-6 text-[#22201A]">{question.prompt}</h2>

          {question.type === "mcq" ? (
            <div className="mt-4 space-y-2">
              {question.options.map((option, index) => {
                const active = selected?.selectedIndex === index;
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setMcq(index)}
                    className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-3 text-left transition ${
                      active
                        ? "border-[#BD7B24] bg-[#FBF3E3]"
                        : "border-[#E6E1D3] bg-white hover:border-[#D4C5AA]"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                        active ? "bg-[#BD7B24] text-white" : "bg-[#F3EFE4] text-[#8A8473]"
                      }`}
                    >
                      {LETTERS[index]}
                    </span>
                    <span className="text-xs leading-5 text-[#22201A]">{option}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-4">
              <textarea
                value={selected?.text || ""}
                onChange={(e) => setText(e.target.value)}
                rows={8}
                placeholder="Write your answer here. Explain in your own words."
                className="w-full resize-y rounded-lg border border-[#E6E1D3] bg-[#FBFAF6] px-3.5 py-3 text-xs leading-5 text-[#22201A] outline-none transition focus:border-[#BD7B24]"
              />
              <p className="mt-1 text-right text-[10px] text-[#A09A8B]">
                {(selected?.text || "").length}/{MAX_ANSWER_LENGTH}
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-600">
            {error}
          </div>
        )}

        {confirming && (
          <div className="mt-4 rounded-lg border border-[#E3C98F] bg-[#FBF3E3] px-4 py-3">
            <p className="text-xs text-[#22201A]">
              You have {unanswered} unanswered {unanswered === 1 ? "question" : "questions"}. They
              will score 0. Submit anyway?
            </p>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={handleSubmit}
                className="rounded-lg bg-[#22201A] px-3.5 py-2 text-[11px] font-semibold text-white"
              >
                Submit
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-lg border border-[#E6E1D3] bg-white px-3.5 py-2 text-[11px] font-semibold text-[#75705F]"
              >
                Keep answering
              </button>
            </div>
          </div>
        )}

        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
            disabled={current === 0}
            className="flex items-center gap-1.5 rounded-lg border border-[#E6E1D3] bg-white px-3.5 py-2.5 text-xs font-medium text-[#75705F] transition hover:border-[#D4C5AA] disabled:opacity-40"
          >
            <ArrowLeft size={13} />
            Previous
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={requestSubmit}
              disabled={submitting}
              className="rounded-lg bg-[#22201A] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3A362C] disabled:opacity-70"
            >
              Submit quiz
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCurrent((c) => c + 1)}
              className="flex items-center gap-1.5 rounded-lg bg-[#22201A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3A362C]"
            >
              Next
              <ArrowRight size={13} />
            </button>
          )}
        </div>

        {!isLast && (
          <button
            type="button"
            onClick={requestSubmit}
            className="mt-4 text-[11px] font-medium text-[#8A8473] underline-offset-2 transition hover:text-[#22201A] hover:underline"
          >
            Finish early and submit
          </button>
        )}
      </div>
    </div>
  );
}

export default QuizTake;