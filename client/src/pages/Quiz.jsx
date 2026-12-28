import { useEffect, useState } from "react";
import { ClipboardCheck, LoaderCircle, Sparkles } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import { generateQuiz, getAttempts } from "../services/quizService";
import { getDocuments } from "../services/documentService";

const SUBJECT_SUGGESTIONS = [
  "Data Structures and Algorithms",
  "Database Management Systems",
  "Operating Systems",
  "Computer Networks",
  "Object-Oriented Programming",
  "Python",
  "JavaScript",
  "Machine Learning",
  "System Design",
];

const LEVELS = [
  { value: "beginner", label: "Beginner", hint: "Definitions and basics" },
  { value: "intermediate", label: "Intermediate", hint: "Apply concepts" },
  { value: "advanced", label: "Advanced", hint: "Edge cases and trade-offs" },
];

const TYPES = [
  { value: "mcq", label: "MCQ", hint: "Pick the right option" },
  { value: "written", label: "Written", hint: "Type full answers" },
  { value: "mixed", label: "Mixed", hint: "Half and half" },
];

const COUNTS = [5, 10, 15];

function Choice({ options, value, onChange, disabled }) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={`rounded-lg border px-3 py-2.5 text-left transition disabled:opacity-60 ${
              active
                ? "border-[#BD7B24] bg-[#FBF3E3]"
                : "border-[#E6E1D3] bg-white hover:border-[#D4C5AA]"
            }`}
          >
            <p className="text-xs font-semibold text-[#22201A]">
              {option.label}
            </p>
            <p className="mt-0.5 text-[10px] text-[#8A8473]">{option.hint}</p>
          </button>
        );
      })}
    </div>
  );
}

function Quiz() {
  const navigate = useNavigate();
  const prefill = useLocation().state; // set by the Progress page

  const [subject, setSubject] = useState(prefill?.subject || "");
  const [topic, setTopic] = useState(prefill?.topic || "");
  const [level, setLevel] = useState("beginner");
  const [quizType, setQuizType] = useState("mcq");
  const [count, setCount] = useState(10);

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState([]);

  const [source, setSource] = useState(
    prefill?.documentId ? "documents" : "topic",
  );
  const [documents, setDocuments] = useState([]);
  const [selected, setSelected] = useState(
    prefill?.documentId ? [prefill.documentId] : [],
  );

  useEffect(() => {
    getDocuments(localStorage.getItem("token"))
      .then((data) =>
        setDocuments(
          (data.documents || []).filter((d) => d.status === "indexed"),
        ),
      )
      .catch(() => {});
  }, []);

  const toggleDocument = (id) =>
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < 3
          ? [...prev, id]
          : prev,
    );

  useEffect(() => {
    const loadAttempts = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const data = await getAttempts(token);
        setAttempts((data.attempts || []).slice(0, 5));
      } catch {
        // History is optional here - the form still works without it.
      }
    };
    loadAttempts();
  }, []);

  const handleGenerate = async (event) => {
    event.preventDefault();

    if (source === "documents" && selected.length === 0) {
      setError("Pick at least one document.");
      return;
    }

    if (
      source === "topic" &&
      (subject.trim().length < 2 || topic.trim().length < 2)
    ) {
      setError("Enter a subject and a topic (at least 2 characters each).");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Please login first.");
      return;
    }

    try {
      setGenerating(true);
      setError("");

      const result = await generateQuiz(
        {
          subject: subject.trim(),
          topic: topic.trim(),
          documentIds: source === "documents" ? selected : [],
          level,
          quizType,
          count,
        },
        token,
      );

      if (!result?.quiz?._id) throw new Error("The quiz was not created.");
      navigate(`/quiz/${result.quiz._id}`);
    } catch (err) {
      setError(err.message || "Failed to generate the quiz.");
    } finally {
      setGenerating(false);
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });

  return (
    <div className="h-full w-full overflow-y-auto bg-[#F7F4EC]">
      <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex items-center gap-2">
          <span className="h-px w-5 bg-[#BD7B24]" />
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#BD7B24]">
            Practice
          </p>
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#22201A]">
          Create a quiz
        </h1>
        <p className="mt-1.5 text-xs leading-5 text-[#8A8473]">
          Choose what you want to practise. Your answers are scored when you
          finish.
        </p>

        <form
          onSubmit={handleGenerate}
          className="mt-6 space-y-5 rounded-2xl border border-[#E6E1D3] bg-white p-5 sm:p-6"
        >
          <Choice
            options={[
              {
                value: "topic",
                label: "Any topic",
                hint: "Type a subject and topic",
              },
              {
                value: "documents",
                label: "My documents",
                hint: "Questions from your sources",
              },
            ]}
            value={source}
            onChange={setSource}
            disabled={generating}
          />

          {source === "documents" && (
            <div>
              <p className="mb-1.5 text-[11px] font-semibold text-[#22201A]">
                Sources ({selected.length}/3)
              </p>
              {documents.length === 0 ? (
                <p className="text-xs text-[#8A8473]">
                  No indexed documents yet. Add one in the Workspace.
                </p>
              ) : (
                <div className="max-h-44 space-y-1.5 overflow-y-auto">
                  {documents.map((doc) => (
                    <label
                      key={doc._id}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#E6E1D3] px-3 py-2.5 text-xs text-[#22201A]"
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(doc._id)}
                        onChange={() => toggleDocument(doc._id)}
                        disabled={generating}
                        className="accent-[#BD7B24]"
                      />
                      <span className="truncate">{doc.name}</span>
                    </label>
                  ))}
                </div>
              )}
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                maxLength={120}
                disabled={generating}
                aria-label="Focus topic"
                placeholder="Focus topic (optional)"
                className="mt-2 w-full rounded-lg border border-[#E6E1D3] bg-[#FBFAF6] px-3 py-2.5 text-xs outline-none focus:border-[#BD7B24]"
              />
            </div>
          )}
          <div
            className={
              source === "topic" ? "grid gap-4 sm:grid-cols-2" : "hidden"
            }
          >
            <label className="block">
              <span className="text-[11px] font-semibold text-[#22201A]">
                Subject
              </span>
              <input
                list="quiz-subjects"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={80}
                disabled={generating}
                placeholder="e.g. Operating Systems"
                className="mt-1.5 w-full rounded-lg border border-[#E6E1D3] bg-[#FBFAF6] px-3 py-2.5 text-xs text-[#22201A] outline-none transition focus:border-[#BD7B24]"
              />
              <datalist id="quiz-subjects">
                {SUBJECT_SUGGESTIONS.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold text-[#22201A]">
                Topic
              </span>
              <input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                maxLength={120}
                disabled={generating}
                placeholder="e.g. Deadlocks and scheduling"
                className="mt-1.5 w-full rounded-lg border border-[#E6E1D3] bg-[#FBFAF6] px-3 py-2.5 text-xs text-[#22201A] outline-none transition focus:border-[#BD7B24]"
              />
            </label>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold text-[#22201A]">
              Level
            </p>
            <Choice
              options={LEVELS}
              value={level}
              onChange={setLevel}
              disabled={generating}
            />
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold text-[#22201A]">
              Quiz type
            </p>
            <Choice
              options={TYPES}
              value={quizType}
              onChange={setQuizType}
              disabled={generating}
            />
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold text-[#22201A]">
              Questions
            </p>
            <div className="flex gap-2">
              {COUNTS.map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={generating}
                  onClick={() => setCount(n)}
                  className={`rounded-lg border px-4 py-2 text-xs font-semibold transition disabled:opacity-60 ${
                    count === n
                      ? "border-[#BD7B24] bg-[#FBF3E3] text-[#22201A]"
                      : "border-[#E6E1D3] bg-white text-[#75705F] hover:border-[#D4C5AA]"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={generating}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#22201A] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#3A362C] disabled:opacity-70"
          >
            {generating ? (
              <>
                <LoaderCircle size={14} className="animate-spin" />
                Generating your quiz... this can take up to 30 seconds
              </>
            ) : (
              <>
                <Sparkles size={14} />
                Generate quiz
              </>
            )}
          </button>
        </form>

        {attempts.length > 0 && (
          <section className="mt-8">
            <h2 className="text-sm font-semibold text-[#22201A]">
              Recent attempts
            </h2>
            <div className="mt-3 divide-y divide-[#E6E1D3] overflow-hidden rounded-2xl border border-[#E6E1D3] bg-white">
              {attempts.map((attempt) => (
                <button
                  key={attempt._id}
                  type="button"
                  onClick={() => navigate(`/quiz/result/${attempt._id}`)}
                  className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-[#FBF7EE]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F3EFE4] text-[#BD7B24]">
                    <ClipboardCheck size={16} strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-[#22201A]">
                      {attempt.topic}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-[#A09A8B]">
                      {attempt.subject} · {attempt.level}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#22201A]">
                    {attempt.percent}%
                  </span>
                  <span className="hidden text-[10px] text-[#A09A8B] sm:block">
                    {formatDate(attempt.createdAt)}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default Quiz;
