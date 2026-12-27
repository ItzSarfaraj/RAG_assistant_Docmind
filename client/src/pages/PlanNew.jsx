import { useEffect, useState } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getDocuments } from "../services/documentService";
import { createPlan, generatePlan, todayLocal } from "../services/planService";

const LEVELS = [
  { value: "beginner", label: "Beginner", hint: "Starting from the basics" },
  { value: "intermediate", label: "Intermediate", hint: "Know the fundamentals" },
  { value: "advanced", label: "Advanced", hint: "Going deep" },
];

const inputClass =
  "mt-1.5 w-full rounded-lg border border-[#E6E1D3] bg-[#FBFAF6] px-3 py-2.5 text-xs text-[#22201A] outline-none transition focus:border-[#BD7B24]";

function PlanNew() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("ai"); // "ai" | "blank"
  const [goal, setGoal] = useState("");
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [level, setLevel] = useState("beginner");
  const [weeks, setWeeks] = useState(4);
  const [hoursPerWeek, setHoursPerWeek] = useState(8);
  const [startDate, setStartDate] = useState(todayLocal());
  const [notes, setNotes] = useState("");
  const [selectedDocs, setSelectedDocs] = useState([]);

  const [documents, setDocuments] = useState([]);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const data = await getDocuments(token);
        setDocuments(data.documents || []);
      } catch {
        // Sources are optional: the form works without them.
      }
    };
    load();
  }, []);

  const toggleDoc = (id) =>
    setSelectedDocs((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : prev.length < 3 ? [...prev, id] : prev,
    );

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (mode === "ai" && goal.trim().length < 3) {
      setError("Tell us what you want to achieve.");
      return;
    }
    if (mode === "blank" && title.trim().length < 2) {
      setError("Give your plan a title.");
      return;
    }
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Please login first.");
      return;
    }

    try {
      setWorking(true);
      setError("");

      const shared = { subject: subject.trim(), level, weeks, hoursPerWeek, startDate };
      const result =
        mode === "ai"
          ? await generatePlan({ ...shared, goal: goal.trim(), notes: notes.trim(), documentIds: selectedDocs }, token)
          : await createPlan({ ...shared, title: title.trim(), goal: goal.trim() }, token);

      if (!result?.plan?._id) throw new Error("The plan was not created.");
      navigate(`/plans/${result.plan._id}`);
    } catch (err) {
      setError(err.message || "Failed to create the plan.");
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="h-full w-full overflow-y-auto bg-[#F7F4EC]">
      <div className="mx-auto w-full max-w-2xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex items-center gap-2">
          <span className="h-px w-5 bg-[#BD7B24]" />
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#BD7B24]">Study</p>
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#22201A]">New study plan</h1>

        <div className="mt-5 inline-flex rounded-lg border border-[#E6E1D3] bg-white p-1">
          {[
            ["ai", "Generate with AI"],
            ["blank", "Start blank"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              disabled={working}
              onClick={() => setMode(value)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                mode === value ? "bg-[#22201A] text-white" : "text-[#75705F] hover:text-[#22201A]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-4 space-y-5 rounded-2xl border border-[#E6E1D3] bg-white p-5 sm:p-6"
        >
          {mode === "blank" && (
            <label className="block">
              <span className="text-[11px] font-semibold text-[#22201A]">Plan title</span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                disabled={working}
                placeholder="e.g. DBMS end-semester preparation"
                className={inputClass}
              />
            </label>
          )}

          <label className="block">
            <span className="text-[11px] font-semibold text-[#22201A]">
              {mode === "ai" ? "What do you want to achieve?" : "Goal"}{" "}
              {mode === "blank" && <span className="font-normal text-[#A09A8B]">(optional)</span>}
            </span>
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              maxLength={500}
              rows={3}
              disabled={working}
              placeholder="e.g. Pass my DBMS exam with at least 75%, or learn React well enough to build a full project"
              className={`${inputClass} resize-y leading-5`}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#22201A]">
                Subject <span className="font-normal text-[#A09A8B]">(optional)</span>
              </span>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={80}
                disabled={working}
                placeholder="e.g. Database Management Systems"
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold text-[#22201A]">Start date</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                disabled={working}
                className={inputClass}
              />
            </label>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold text-[#22201A]">Your level</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {LEVELS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  disabled={working}
                  onClick={() => setLevel(option.value)}
                  className={`rounded-lg border px-3 py-2.5 text-left transition disabled:opacity-60 ${
                    level === option.value
                      ? "border-[#BD7B24] bg-[#FBF3E3]"
                      : "border-[#E6E1D3] bg-white hover:border-[#D4C5AA]"
                  }`}
                >
                  <p className="text-xs font-semibold text-[#22201A]">{option.label}</p>
                  <p className="mt-0.5 text-[10px] text-[#8A8473]">{option.hint}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#22201A]">How many weeks?</span>
              <select
                value={weeks}
                onChange={(e) => setWeeks(Number(e.target.value))}
                disabled={working}
                className={inputClass}
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "week" : "weeks"}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold text-[#22201A]">Hours you can study per week</span>
              <input
                type="number"
                min={1}
                max={40}
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(Math.min(40, Math.max(1, Number(e.target.value) || 1)))}
                disabled={working}
                className={inputClass}
              />
            </label>
          </div>

          {mode === "ai" && (
            <>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#22201A]">
                  Anything else we should know? <span className="font-normal text-[#A09A8B]">(optional)</span>
                </span>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={1000}
                  rows={3}
                  disabled={working}
                  placeholder="e.g. Exam is on 20 December. I am weak at normalization and transactions. Weekends are free."
                  className={`${inputClass} resize-y leading-5`}
                />
              </label>

              {documents.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold text-[#22201A]">
                    Build it from my syllabus or notes <span className="font-normal text-[#A09A8B]">(optional, up to 3)</span>
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#8A8473]">
                    Pick a syllabus or study material you uploaded and the plan will cover its topics.
                  </p>
                  <div className="mt-2 max-h-40 space-y-1 overflow-y-auto rounded-lg border border-[#E6E1D3] bg-[#FBFAF6] p-2">
                    {documents.map((doc) => (
                      <label
                        key={doc._id}
                        className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-xs text-[#22201A] hover:bg-white"
                      >
                        <input
                          type="checkbox"
                          checked={selectedDocs.includes(doc._id)}
                          disabled={working || (!selectedDocs.includes(doc._id) && selectedDocs.length >= 3)}
                          onChange={() => toggleDoc(doc._id)}
                          className="accent-[#BD7B24]"
                        />
                        <span className="truncate">{doc.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-600">{error}</div>
          )}

          <button
            type="submit"
            disabled={working}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#22201A] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#3A362C] disabled:opacity-70"
          >
            {working ? (
              <>
                <LoaderCircle size={14} className="animate-spin" />
                {mode === "ai" ? "Building your plan... this can take up to 30 seconds" : "Creating..."}
              </>
            ) : (
              <>
                <Sparkles size={14} />
                {mode === "ai" ? "Generate plan" : "Create plan"}
              </>
            )}
          </button>
          {mode === "ai" && (
            <p className="text-center text-[10px] text-[#A09A8B]">
              You can edit everything after it is generated.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export default PlanNew;