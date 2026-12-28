import { useEffect, useState } from "react";
import { ArrowLeft, ChevronDown, ChevronRight, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import TaskRow from "../components/plans/TaskRow";
import { STATUS, formatDay, formatMinutes } from "../components/plans/planUi";
import {
  addTask,
  addWeek,
  deletePlan,
  deleteTask,
  deleteWeek,
  getPlan,
  todayLocal,
  updatePlan,
  updateTask,
  updateWeek,
} from "../services/planService";

const fieldClass =
  "mt-1 w-full rounded-lg border border-[#E6E1D3] bg-[#FBFAF6] px-3 py-2 text-xs text-[#22201A] outline-none transition focus:border-[#BD7B24]";

function PlanDetail() {
  const { planId } = useParams();
  const navigate = useNavigate();

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [editingDetails, setEditingDetails] = useState(false);
  const [details, setDetails] = useState(null);
  const [collapsed, setCollapsed] = useState({}); // { [weekId]: true }
  const [renaming, setRenaming] = useState(null); // { weekId, title }
  const [adding, setAdding] = useState(null); // { weekId, title, minutes, dueDate }

  const today = todayLocal();

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Please login first.");
        const data = await getPlan(planId, token);
        setPlan(data.plan);
      } catch (err) {
        setError(err.message || "Failed to load the plan.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [planId]);

  // Runs one change. Every change returns the whole updated plan, so the screen
  // always shows exactly what the server saved. Resolves true if it worked.
  const run = async (action) => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Please login first.");
      return false;
    }
    try {
      setBusy(true);
      setError("");
      const data = await action(token);
      if (data?.plan) setPlan(data.plan);
      return true;
    } catch (err) {
      setError(err.message || "Something went wrong.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-[#F7F4EC]">
        <div className="flex items-center gap-2 text-xs text-[#8A8473]">
          <LoaderCircle size={15} className="animate-spin" />
          Loading plan...
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#F7F4EC] px-6 text-center">
        <p className="text-xs text-red-600">{error || "Plan not found."}</p>
        <button
          type="button"
          onClick={() => navigate("/plans")}
          className="rounded-lg bg-[#22201A] px-4 py-2 text-xs font-semibold text-white"
        >
          Back to plans
        </button>
      </div>
    );
  }

  const { stats } = plan;
  const status = STATUS[stats.status] || STATUS.in_progress;
  const weekTitles = plan.weeks.map((w) => ({ _id: w._id, title: w.title }));

  // ---- handlers ----
  const toggleTask = (weekId, task) =>
    run((token) => updateTask(plan._id, weekId, task._id, { done: !task.done }, token));

  const saveTask = (weekId, task, changes) =>
    run((token) => updateTask(plan._id, weekId, task._id, changes, token));

  const removeTask = (weekId, task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    run((token) => deleteTask(plan._id, weekId, task._id, token));
  };

  const quizOnTask = (task) =>
    navigate("/quiz", { state: { subject: plan.subject || plan.title, topic: task.title } });

  const submitNewTask = async () => {
    if (!adding.title.trim()) return;
    const ok = await run((token) =>
      addTask(
        plan._id,
        adding.weekId,
        { title: adding.title, minutes: Number(adding.minutes) || 45, dueDate: adding.dueDate },
        token,
      ),
    );
    if (ok) setAdding(null);
  };

  const submitRename = async () => {
    if (!renaming.title.trim()) return;
    const ok = await run((token) => updateWeek(plan._id, renaming.weekId, renaming.title, token));
    if (ok) setRenaming(null);
  };

  const removeWeek = (week) => {
    const message = week.tasks.length
      ? `Delete "${week.title}" and its ${week.tasks.length} tasks?`
      : `Delete "${week.title}"?`;
    if (!window.confirm(message)) return;
    run((token) => deleteWeek(plan._id, week._id, token));
  };

  const startEditingDetails = () => {
    setDetails({
      title: plan.title,
      goal: plan.goal || "",
      subject: plan.subject || "",
      level: plan.level,
      hoursPerWeek: plan.hoursPerWeek,
      startDate: plan.startDate || "",
      endDate: plan.endDate || "",
    });
    setEditingDetails(true);
  };

  const saveDetails = async () => {
    const ok = await run((token) =>
      updatePlan(plan._id, { ...details, hoursPerWeek: Number(details.hoursPerWeek) || plan.hoursPerWeek }, token),
    );
    if (ok) setEditingDetails(false);
  };

  const toggleArchive = () =>
    run((token) => updatePlan(plan._id, { status: plan.status === "active" ? "archived" : "active" }, token));

  const removePlan = async () => {
    if (!window.confirm(`Delete "${plan.title}" and all its tasks? This cannot be undone.`)) return;
    const ok = await run((token) => deletePlan(plan._id, token));
    if (ok) navigate("/plans", { replace: true });
  };

  return (
    <div className="h-full w-full overflow-y-auto bg-[#F7F4EC]">
      <div className="mx-auto w-full max-w-3xl px-5 py-8 sm:px-8 sm:py-10">
        <button
          type="button"
          onClick={() => navigate("/plans")}
          className="flex items-center gap-1.5 text-[11px] font-medium text-[#8A8473] transition hover:text-[#22201A]"
        >
          <ArrowLeft size={13} />
          All plans
        </button>

        <div className="mt-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight text-[#22201A]">{plan.title}</h1>
            {plan.goal && <p className="mt-1.5 text-xs leading-5 text-[#75705F]">{plan.goal}</p>}
            <p className="mt-1.5 text-[10px] text-[#A09A8B]">
              {[
                plan.subject,
                plan.level,
                `${plan.hoursPerWeek} h per week`,
                plan.startDate && plan.endDate ? `${formatDay(plan.startDate)} to ${formatDay(plan.endDate)}` : null,
                plan.status === "archived" ? "Archived" : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${status.style}`}>
            {status.label}
          </span>
        </div>

        {/* ---- progress ---- */}
        <section className="mt-5 rounded-2xl border border-[#E6E1D3] bg-white p-5">
          <div className="flex items-baseline justify-between">
            <p className="text-2xl font-semibold tracking-tight text-[#22201A]">{stats.percent}%</p>
            <p className="text-[11px] text-[#8A8473]">
              {stats.done} of {stats.total} tasks · {formatMinutes(stats.minutesDone)} of {formatMinutes(stats.minutesTotal)}
            </p>
          </div>

          <div className="relative mt-3 h-2 rounded-full bg-[#F3EFE4]">
            <div className="h-full rounded-full bg-[#BD7B24] transition-all" style={{ width: `${stats.percent}%` }} />
            {stats.expectedPercent != null && stats.status !== "completed" && stats.status !== "empty" && (
              <div
                title={`Where you should be today: ${stats.expectedPercent}%`}
                className="absolute -top-1 -bottom-1 w-0.5 bg-[#22201A]/60"
                style={{ left: `${stats.expectedPercent}%` }}
              />
            )}
          </div>

          <p className="mt-2.5 text-[11px] leading-5 text-[#8A8473]">
            {stats.status === "behind" &&
              `You are at ${stats.percent}% and should be near ${stats.expectedPercent}% by now. The dark line shows where to be today.`}
            {stats.status === "on_track" && "You are on track. The dark line shows where you should be today."}
            {stats.status === "completed" && "You finished every task in this plan."}
            {stats.status === "overdue" && "This plan is past its end date. Move the end date or finish the open tasks."}
            {stats.status === "not_started" && `This plan starts on ${formatDay(plan.startDate)}.`}
            {stats.status === "empty" && "Add some tasks to start tracking progress."}
            {stats.status === "in_progress" && "Tick tasks off as you finish them."}
            {stats.overdueTasks > 0 && ` ${stats.overdueTasks} ${stats.overdueTasks === 1 ? "task is" : "tasks are"} overdue.`}
          </p>
        </section>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-600">{error}</div>
        )}

        {/* ---- plan details ---- */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={editingDetails ? () => setEditingDetails(false) : startEditingDetails}
            className="flex items-center gap-1.5 rounded-lg border border-[#E6E1D3] bg-white px-3 py-2 text-[11px] font-semibold text-[#75705F] transition hover:border-[#D4C5AA]"
          >
            <Pencil size={12} />
            {editingDetails ? "Close" : "Edit plan details"}
          </button>
          <button
            type="button"
            onClick={toggleArchive}
            disabled={busy}
            className="rounded-lg border border-[#E6E1D3] bg-white px-3 py-2 text-[11px] font-semibold text-[#75705F] transition hover:border-[#D4C5AA] disabled:opacity-50"
          >
            {plan.status === "active" ? "Archive" : "Restore"}
          </button>
          <button
            type="button"
            onClick={removePlan}
            disabled={busy}
            className="rounded-lg border border-[#E6E1D3] bg-white px-3 py-2 text-[11px] font-semibold text-red-600 transition hover:border-red-200 disabled:opacity-50"
          >
            Delete plan
          </button>
        </div>

        {editingDetails && details && (
          <section className="mt-3 space-y-3 rounded-2xl border border-[#E3C98F] bg-[#FBF7EE] p-5">
            <label className="block text-[11px] font-semibold text-[#22201A]">
              Title
              <input value={details.title} onChange={(e) => setDetails({ ...details, title: e.target.value })} maxLength={120} className={fieldClass} />
            </label>
            <label className="block text-[11px] font-semibold text-[#22201A]">
              Goal
              <textarea value={details.goal} onChange={(e) => setDetails({ ...details, goal: e.target.value })} maxLength={500} rows={2} className={`${fieldClass} resize-y leading-5`} />
            </label>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block text-[11px] font-semibold text-[#22201A]">
                Subject
                <input value={details.subject} onChange={(e) => setDetails({ ...details, subject: e.target.value })} maxLength={80} className={fieldClass} />
              </label>
              <label className="block text-[11px] font-semibold text-[#22201A]">
                Level
                <select value={details.level} onChange={(e) => setDetails({ ...details, level: e.target.value })} className={fieldClass}>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </label>
              <label className="block text-[11px] font-semibold text-[#22201A]">
                Hours per week
                <input type="number" min={1} max={40} value={details.hoursPerWeek} onChange={(e) => setDetails({ ...details, hoursPerWeek: e.target.value })} className={fieldClass} />
              </label>
              <label className="block text-[11px] font-semibold text-[#22201A]">
                Start date
                <input type="date" value={details.startDate} onChange={(e) => setDetails({ ...details, startDate: e.target.value })} className={fieldClass} />
              </label>
              <label className="block text-[11px] font-semibold text-[#22201A]">
                End date
                <input type="date" value={details.endDate} onChange={(e) => setDetails({ ...details, endDate: e.target.value })} className={fieldClass} />
              </label>
            </div>
            <p className="text-[10px] text-[#8A8473]">Changing the dates does not move the due dates of your tasks.</p>
            <button
              type="button"
              onClick={saveDetails}
              disabled={busy}
              className="rounded-lg bg-[#22201A] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              Save changes
            </button>
          </section>
        )}

        {/* ---- weeks ---- */}
        <div className="mt-6 space-y-4">
          {plan.weeks.map((week, index) => {
            const weekStats = stats.weeks[index];
            const isCollapsed = collapsed[week._id];

            return (
              <section key={week._id} className="rounded-2xl border border-[#E6E1D3] bg-white p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCollapsed({ ...collapsed, [week._id]: !isCollapsed })}
                    aria-label={isCollapsed ? "Expand week" : "Collapse week"}
                    className="shrink-0 rounded-md p-1 text-[#8A8473] hover:bg-[#F3EFE4]"
                  >
                    {isCollapsed ? <ChevronRight size={15} /> : <ChevronDown size={15} />}
                  </button>

                  {renaming?.weekId === week._id ? (
                    <div className="flex min-w-0 flex-1 gap-2">
                      <input
                        value={renaming.title}
                        onChange={(e) => setRenaming({ ...renaming, title: e.target.value })}
                        onKeyDown={(e) => e.key === "Enter" && submitRename()}
                        maxLength={150}
                        autoFocus
                        aria-label="Week title"
                        className="min-w-0 flex-1 rounded-md border border-[#E6E1D3] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#BD7B24]"
                      />
                      <button type="button" onClick={submitRename} disabled={busy} className="rounded-md bg-[#22201A] px-3 text-[11px] font-semibold text-white disabled:opacity-50">
                        Save
                      </button>
                      <button type="button" onClick={() => setRenaming(null)} className="rounded-md border border-[#E6E1D3] px-3 text-[11px] font-semibold text-[#75705F]">
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-[#22201A]">{week.title}</h2>
                      <span className="shrink-0 text-[10px] text-[#8A8473]">
                        {weekStats.done}/{weekStats.total} · {formatMinutes(weekStats.minutes)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setRenaming({ weekId: week._id, title: week.title })}
                        aria-label="Rename week"
                        className="shrink-0 rounded-md p-1.5 text-[#8A8473] hover:bg-[#F3EFE4] hover:text-[#22201A]"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeWeek(week)}
                        aria-label="Delete week"
                        className="shrink-0 rounded-md p-1.5 text-[#8A8473] hover:bg-[#F3EFE4] hover:text-red-600"
                      >
                        <Trash2 size={13} />
                      </button>
                    </>
                  )}
                </div>

                <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-[#F3EFE4]">
                  <div className="h-full rounded-full bg-[#BD7B24] transition-all" style={{ width: `${weekStats.percent}%` }} />
                </div>

                {!isCollapsed && (
                  <div className="mt-3">
                    {week.tasks.length === 0 && <p className="px-1 py-2 text-xs text-[#A09A8B]">No tasks in this week yet.</p>}

                    <div className="space-y-0.5">
                      {week.tasks.map((task) => (
                        <TaskRow
                          key={task._id}
                          task={task}
                          weekId={week._id}
                          weeks={weekTitles}
                          step={plan.weeks.flatMap((w) => w.tasks).findIndex((t) => t._id === task._id) + 1}
                          planId={plan._id}
                          today={today}
                          busy={busy}
                          onToggle={toggleTask}
                          onSave={saveTask}
                          onDelete={removeTask}
                          onQuiz={quizOnTask}
                        />
                      ))}
                    </div>

                    {adding?.weekId === week._id ? (
                      <div className="mt-2 space-y-2 rounded-lg border border-[#E3C98F] bg-[#FBF7EE] p-3">
                        <input
                          value={adding.title}
                          onChange={(e) => setAdding({ ...adding, title: e.target.value })}
                          onKeyDown={(e) => e.key === "Enter" && submitNewTask()}
                          maxLength={200}
                          autoFocus
                          placeholder="What will you study?"
                          aria-label="New task title"
                          className="w-full rounded-md border border-[#E6E1D3] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#BD7B24]"
                        />
                        <div className="flex flex-wrap items-end gap-2">
                          <label className="text-[10px] font-medium text-[#8A8473]">
                            Minutes
                            <input
                              type="number"
                              min={5}
                              max={600}
                              value={adding.minutes}
                              onChange={(e) => setAdding({ ...adding, minutes: e.target.value })}
                              className="mt-1 block w-24 rounded-md border border-[#E6E1D3] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#BD7B24]"
                            />
                          </label>
                          <label className="text-[10px] font-medium text-[#8A8473]">
                            Due date (optional)
                            <input
                              type="date"
                              value={adding.dueDate}
                              onChange={(e) => setAdding({ ...adding, dueDate: e.target.value })}
                              className="mt-1 block rounded-md border border-[#E6E1D3] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#BD7B24]"
                            />
                          </label>
                          <button type="button" onClick={submitNewTask} disabled={busy || !adding.title.trim()} className="rounded-md bg-[#22201A] px-3 py-2 text-[11px] font-semibold text-white disabled:opacity-50">
                            Add task
                          </button>
                          <button type="button" onClick={() => setAdding(null)} className="rounded-md border border-[#E6E1D3] bg-white px-3 py-2 text-[11px] font-semibold text-[#75705F]">
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAdding({ weekId: week._id, title: "", minutes: 45, dueDate: "" })}
                        className="mt-2 flex items-center gap-1.5 rounded-md px-1 py-1.5 text-[11px] font-semibold text-[#8C5A19] hover:underline"
                      >
                        <Plus size={12} />
                        Add task
                      </button>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => run((token) => addWeek(plan._id, "", token))}
          disabled={busy}
          className="mt-4 flex items-center gap-1.5 rounded-lg border border-dashed border-[#D4C5AA] px-4 py-2.5 text-xs font-semibold text-[#8C5A19] transition hover:bg-white disabled:opacity-50"
        >
          <Plus size={13} />
          Add week
        </button>
      </div>
    </div>
  );
}

export default PlanDetail;