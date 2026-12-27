import { useEffect, useState } from "react";
import { Check, LoaderCircle, X } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { getAttempt } from "../services/quizService";

const LETTERS = ["A", "B", "C", "D"];

function verdict(percent) {
  if (percent >= 80) return "Great work. You know this topic well.";
  if (percent >= 50) return "Good effort. Review the missed points below and try again.";
  return "Keep practising. Read the explanations below, then retake the quiz.";
}

function McqReview({ answer }) {
  return (
    <div className="mt-3 space-y-1.5">
      {answer.options.map((option, index) => {
        const isCorrect = index === answer.correctIndex;
        const isChosen = index === answer.selectedIndex;
        const style = isCorrect
          ? "border-emerald-300 bg-emerald-50"
          : isChosen
            ? "border-red-300 bg-red-50"
            : "border-[#E6E1D3] bg-white";

        return (
          <div key={index} className={`flex items-start gap-3 rounded-lg border px-3.5 py-2.5 ${style}`}>
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-semibold text-[#8A8473]">
              {LETTERS[index]}
            </span>
            <span className="flex-1 text-xs leading-5 text-[#22201A]">{option}</span>
            {isCorrect && <Check size={14} className="mt-0.5 shrink-0 text-emerald-600" />}
            {isChosen && !isCorrect && <X size={14} className="mt-0.5 shrink-0 text-red-500" />}
          </div>
        );
      })}

      {answer.selectedIndex == null && (
        <p className="text-[11px] text-[#8A8473]">You did not answer this question.</p>
      )}
      {answer.explanation && (
        <p className="pt-1 text-xs leading-5 text-[#75705F]">
          <span className="font-semibold text-[#22201A]">Why: </span>
          {answer.explanation}
        </p>
      )}
    </div>
  );
}

function WrittenReview({ answer }) {
  return (
    <div className="mt-3 space-y-3 text-xs leading-5">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A09A8B]">Your answer</p>
        <p className="mt-1 whitespace-pre-wrap rounded-lg bg-[#FBFAF6] px-3.5 py-3 text-[#22201A]">
          {answer.text || "No answer provided."}
        </p>
      </div>

      {answer.feedback && (
        <p className="text-[#22201A]">
          <span className="font-semibold">Feedback: </span>
          {answer.feedback}
        </p>
      )}

      {answer.coveredPoints?.length > 0 && (
        <div>
          <p className="font-semibold text-emerald-700">Covered</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[#22201A]">
            {answer.coveredPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      )}

      {answer.missedPoints?.length > 0 && (
        <div>
          <p className="font-semibold text-red-600">Missed</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[#22201A]">
            {answer.missedPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A09A8B]">Model answer</p>
        <p className="mt-1 rounded-lg bg-[#F3EFE4] px-3.5 py-3 text-[#22201A]">{answer.modelAnswer}</p>
      </div>
    </div>
  );
}

function QuizResult() {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Please login first.");
        const data = await getAttempt(attemptId, token);
        setAttempt(data.attempt);
      } catch (err) {
        setError(err.message || "Failed to load the result.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [attemptId]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-[#F7F4EC]">
        <div className="flex items-center gap-2 text-xs text-[#8A8473]">
          <LoaderCircle size={15} className="animate-spin" />
          Loading result...
        </div>
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#F7F4EC] px-6 text-center">
        <p className="text-xs text-red-600">{error || "Result not found."}</p>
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

  return (
    <div className="h-full w-full overflow-y-auto bg-[#F7F4EC]">
      <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-8 sm:py-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#BD7B24]">
          {attempt.subject} · {attempt.level}
        </p>
        <h1 className="mt-1 text-lg font-semibold text-[#22201A]">{attempt.topic}</h1>

        <div className="mt-5 rounded-2xl border border-[#39362D] bg-[#22201A] px-6 py-6 text-center">
          <p className="text-5xl font-semibold tracking-tight text-[#E3B368]">{attempt.percent}%</p>
          <p className="mt-2 text-xs text-[#F3EFE4]/70">
            {attempt.totalScore} of {attempt.maxScore} points
          </p>
          <p className="mx-auto mt-3 max-w-sm text-xs leading-5 text-[#F3EFE4]/50">
            {verdict(attempt.percent)}
          </p>
        </div>

        {attempt.ungradedCount > 0 && (
          <div className="mt-4 rounded-lg border border-[#E3C98F] bg-[#FBF3E3] px-4 py-3 text-xs text-[#22201A]">
            {attempt.ungradedCount} written {attempt.ungradedCount === 1 ? "answer" : "answers"} could
            not be graded and {attempt.ungradedCount === 1 ? "is" : "are"} not counted in this score.
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate(`/quiz/${attempt.quiz}`)}
            className="rounded-lg bg-[#22201A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3A362C]"
          >
            Retake this quiz
          </button>
          <button
            type="button"
            onClick={() => navigate("/quiz")}
            className="rounded-lg border border-[#E6E1D3] bg-white px-4 py-2.5 text-xs font-semibold text-[#75705F] transition hover:border-[#D4C5AA]"
          >
            New quiz
          </button>
        </div>

        <h2 className="mt-8 text-sm font-semibold text-[#22201A]">Review</h2>
        <div className="mt-3 space-y-4">
          {attempt.answers.map((answer, index) => (
            <article
              key={String(answer.questionId)}
              className="rounded-2xl border border-[#E6E1D3] bg-white p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A09A8B]">
                  Question {index + 1}
                </p>
                <p className="shrink-0 text-xs font-semibold text-[#22201A]">
                  {answer.graded ? `${answer.score}/${answer.maxScore}` : "Not graded"}
                </p>
              </div>
              <h3 className="mt-2 text-sm font-semibold leading-6 text-[#22201A]">{answer.prompt}</h3>

              {answer.type === "mcq" ? <McqReview answer={answer} /> : <WrittenReview answer={answer} />}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export default QuizResult;