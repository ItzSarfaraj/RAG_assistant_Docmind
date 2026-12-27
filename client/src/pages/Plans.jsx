import { useEffect, useState } from "react";
import { CalendarCheck, LoaderCircle, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { listPlans, updateTask } from "../services/planService";
import { STATUS, formatDay, formatMinutes } from "../components/plans/planUi";

const fetchPlans = async () => {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Please login first.");
  return listPlans(token);
};

function StatusChip({ status, startDate }) {
  const info = STATUS[status] || STATUS.in_progress;
  return (
    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${info.style}`}>
      {status === "not_started" ? `Starts ${formatDay(startDate)}` : info.label}
    </span>
  );
}

function PlanCard({ plan, onOpen }) {
  const { stats } = plan;
  return (
    <button
      type="button"
      onClick={() => onOpen(plan._id)}
      className="w-full rounded-2xl border border-[#E6E1D3] bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-[#D4C5AA] hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#22201A]">{plan.title}</p>
          <p className="mt-0.5 truncate text-[10px] text-[#A09A8B]">
            {[plan.subject, plan.source === "ai" ? "AI generated" : null].filter(Boolean).join(" · ") || "Study plan"}
          </p>
        </div>
        <StatusChip status={stats.status} startDate={plan.startDate} />
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#F3EFE4]">
        <div className="h-full rounded-full bg-[#BD7B24]" style={{ width: `${stats.percent}%` }} />
      </div>
      <div className="mt-2 flex items-center justify-between text-[10px] text-[#8A8473]">
        <span>
          {stats.done} of {stats.total} tasks · {stats.percent}%
        </span>
        <span>
          {stats.daysLeft != null && stats.status !== "completed"
            ? `${stats.daysLeft} ${stats.daysLeft === 1 ? "day" : "days"} left`
            : `${formatDay(plan.startDate)} to ${formatDay(plan.endDate)}`}
        </span>
      </div>
      {stats.overdueTasks > 0 && (
        <p className="mt-2 text-[10px] font-medium text-red-600">
          {stats.overdueTasks} overdue {stats.overdueTasks === 1 ? "task" : "tasks"}
        </p>
      )}
    </button>
  );
}

function Plans() {
  const navigate = useNavigate();

  const [plans, setPlans] = useState([]);
  const [today, setToday] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(null); // task id being ticked

  const showData = (data) => {
    setPlans(data.plans || []);
    setToday(data.today || []);
  };

  useEffect(() => {
    fetchPlans()
      .then(showData)
      .catch((err) => setError(err.message || "Failed to load your plans."))
      .finally(() => setLoading(false));
  }, []);

  const completeTask = async (task) => {
    const token = localStorage.getItem("token");
    try {
      setChecking(task.taskId);
      await updateTask(task.planId, task.weekId, task.taskId, { done: true }, token);
      showData(await fetchPlans());
    } catch (err) {
      setError(err.message || "Failed to update the task.");
    } finally {
      setChecking(null);
    }
  };

  const active = plans.filter((p) => p.status === "active");
  const archived = plans.filter((p) => p.status === "archived");

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-[#F7F4EC]">
        <div className="flex items-center gap-2 text-xs text-[#8A8473]">
          <LoaderCircle size={15} className="animate-spin" />
          Loading your plans...
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full overflow-y-auto bg-[#F7F4EC]">
      <div className="mx-auto w-full max-w-4xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-px w-5 bg-[#BD7B24]" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#BD7B24]">Study</p>
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#22201A]">Study plans</h1>
          </div>
          <button
            type="button"
            onClick={() => navigate("/plans/new")}
            className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#22201A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3A362C]"
          >
            <Plus size={14} />
            New plan
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-600">{error}</div>
        )}

        {plans.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[#E6E1D3] bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3EFE4] text-[#BD7B24]">
              <CalendarCheck size={20} strokeWidth={1.8} />
            </div>
            <p className="mt-4 text-sm font-semibold text-[#22201A]">No study plans yet</p>
            <p className="mx-auto mt-1.5 max-w-sm text-xs leading-5 text-[#8A8473]">
              Tell us your goal and how long you have. We will build a week-by-week plan that you can edit and tick
              off as you go.
            </p>
            <button
              type="button"
              onClick={() => navigate("/plans/new")}
              className="mt-5 rounded-lg bg-[#22201A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3A362C]"
            >
              Create your first plan
            </button>
          </div>
        ) : (
          <>
            {active.length > 0 && (
              <section className="mt-6 rounded-2xl border border-[#E6E1D3] bg-white p-5">
                <h2 className="text-sm font-semibold text-[#22201A]">Today</h2>
                {today.length === 0 ? (
                  <p className="mt-2 text-xs text-[#8A8473]">Nothing is due today. You are all caught up.</p>
                ) : (
                  <div className="mt-3 divide-y divide-[#E6E1D3]">
                    {today.map((task) => (
                      <div key={task.taskId} className="flex items-center gap-3 py-2.5">
                        <input
                          type="checkbox"
                          checked={false}
                          disabled={checking === task.taskId}
                          onChange={() => completeTask(task)}
                          aria-label={`Mark "${task.title}" as done`}
                          className="h-4 w-4 shrink-0 accent-[#BD7B24]"
                        />
                        <button
                          type="button"
                          onClick={() => navigate(`/plans/${task.planId}`)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="truncate text-xs font-medium text-[#22201A]">{task.title}</p>
                          <p className="mt-0.5 truncate text-[10px] text-[#A09A8B]">{task.planTitle}</p>
                        </button>
                        {task.overdue && (
                          <span className="shrink-0 text-[10px] font-semibold text-red-600">
                            Due {formatDay(task.dueDate)}
                          </span>
                        )}
                        <span className="hidden shrink-0 text-[10px] text-[#A09A8B] sm:block">
                          {formatMinutes(task.minutes)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {active.map((plan) => (
                <PlanCard key={plan._id} plan={plan} onOpen={(id) => navigate(`/plans/${id}`)} />
              ))}
            </div>

            {archived.length > 0 && (
              <section className="mt-8">
                <h2 className="text-sm font-semibold text-[#8A8473]">Archived</h2>
                <div className="mt-3 grid gap-4 opacity-70 sm:grid-cols-2">
                  {archived.map((plan) => (
                    <PlanCard key={plan._id} plan={plan} onOpen={(id) => navigate(`/plans/${id}`)} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Plans;