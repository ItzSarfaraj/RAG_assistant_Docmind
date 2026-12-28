import { useEffect, useState } from "react";
import { Flame, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";

import { getDocuments } from "../services/documentService";
import { getProgressSummary } from "../services/progressService";
import { listPlans, getPlan, updateTask } from "../services/planService";
import PlanProgressChart from "../components/charts/PlanProgressChart";

const card = "rounded-2xl border border-[#E6E1D3] bg-white p-5";
const link = "text-xs font-semibold text-[#8C5A19] hover:underline";
const dark = "inline-block rounded-lg bg-[#22201A] px-4 py-2 text-xs font-semibold text-white";

const STEPS = [
  { to: "/workspace", title: "Add a source", text: "Upload a PDF, web page or video." },
  { to: "/plans/new", title: "Create a study plan", text: "Decide what to study and in what order." },
  { to: "/quiz", title: "Take a quiz", text: "Find out what you still need to learn." },
];

async function loadDashboard(token) {
  // One failing request shouldn't blank the whole page
  const [docs, plans, progress] = await Promise.allSettled([
    getDocuments(token),
    listPlans(token),
    getProgressSummary(token),
  ]);
  const value = (result) => (result.status === "fulfilled" ? result.value : null);

  const allPlans = value(plans)?.plans || [];
  // Plan summaries have no tasks, so fetch details to find each next task
  const ongoing = await Promise.all(
    allPlans
      .filter((p) => p.status === "active" && p.stats.percent < 100)
      .slice(0, 3)
      .map(async (plan) => {
        const full = await getPlan(plan._id, token).catch(() => null);
        const nextTask = full?.plan.weeks.flatMap((w) => w.tasks).find((t) => !t.done);
        return { ...plan, nextTask };
      }),
  );

  return {
    documents: value(docs)?.documents || [],
    plans: allPlans,
    today: value(plans)?.today || [],
    stats: value(progress)?.stats,
    cardsDue: value(progress)?.flashcards?.due || 0,
    ongoing,
    failed: [docs, plans, progress].some((r) => r.status === "rejected"),
  };
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function Dashboard({ user }) {
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(null);
  const [error, setError] = useState("");
  const token = localStorage.getItem("token");

  useEffect(() => {
    loadDashboard(localStorage.getItem("token")).then(setData);
  }, []);

  const completeTask = async (task) => {
    try {
      setSaving(task.taskId);
      setError("");
      await updateTask(task.planId, task.weekId, task.taskId, { done: true }, token);
      setData(await loadDashboard(token));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(null);
    }
  };

  if (!data) {
    return (
      <div className="flex h-full items-center justify-center gap-2 bg-[#F7F4EC] text-xs text-[#8A8473]">
        <LoaderCircle size={15} className="animate-spin" /> Loading...
      </div>
    );
  }

  const firstName = user?.name?.split(" ")[0];
  const streak = data.stats?.streak?.current || 0;
  const weak = data.stats?.weakTopics?.find((t) => t.subject !== "My documents");
  const isNew =
    !data.failed && !data.documents.length && !data.plans.length && !data.stats?.weakTopics?.length && !data.cardsDue;

  return (
    <div className="h-full overflow-y-auto bg-[#F7F4EC]">
      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        <header className="relative overflow-hidden rounded-3xl bg-[#1A1813] px-6 py-8 text-white sm:px-10 sm:py-10">
          <div aria-hidden="true" className="absolute -right-16 -top-24 h-72 w-72 rounded-full border-[36px] border-[#BD7B24]/30" />
          <div aria-hidden="true" className="absolute -bottom-20 right-32 h-44 w-44 rounded-full bg-[#BD7B24]/20" />

          <div className="relative">
            {streak > 0 && (
              <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-[#E3B368]">
                <Flame size={15} /> {streak} day streak
              </p>
            )}
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {greeting()}{firstName ? `, ${firstName}` : ""}
            </h1>
            <p className="mt-2 text-sm text-[#C9C3B4]">
              {isNew
                ? "Let's set up your learning loop."
                : `${data.today.length} ${data.today.length === 1 ? "task" : "tasks"} to do · ${data.cardsDue} ${data.cardsDue === 1 ? "card" : "cards"} to review`}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/study-cards" className="rounded-lg bg-[#E3B368] px-4 py-2.5 text-xs font-semibold text-[#1A1813]">
                Review cards
              </Link>
              <Link to="/workspace" className="rounded-lg border border-white/30 px-4 py-2.5 text-xs font-semibold text-white">
                Add a source
              </Link>
            </div>
          </div>
        </header>

        {(data.failed || error) && (
          <p role="alert" className="mt-4 text-xs text-red-600">
            {error || "Some of your data couldn't be loaded. Try refreshing."}
          </p>
        )}

        {isNew ? (
          <ol className="mt-8 space-y-3">
            {STEPS.map((step, i) => (
              <li key={step.to}>
                <Link to={step.to} className={`${card} flex items-center gap-4 hover:border-[#BD7B24]`}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#22201A] text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-[#22201A]">{step.title}</span>
                    <span className="block text-xs text-[#8A8473]">{step.text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <>
            <div className="mt-8">
              <PlanProgressChart plans={data.plans} />
            </div>

            <section className="mt-8">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#22201A]">Ongoing plans</h2>
                <Link to="/plans" className={link}>View all</Link>
              </div>
              {data.ongoing.length === 0 ? (
                <p className="mt-3 text-xs text-[#8A8473]">
                  No ongoing plan. <Link to="/plans/new" className={link}>Create one</Link>
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {data.ongoing.map((plan) => (
                    <Link key={plan._id} to={`/plans/${plan._id}`} className={`${card} block hover:border-[#BD7B24]`}>
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-sm font-semibold text-[#22201A]">{plan.title}</p>
                        <p className="text-xl font-semibold text-[#8C5A19]">{plan.stats.percent}%</p>
                      </div>
                      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#F3EFE4]">
                        <div className="h-full rounded-full bg-[#BD7B24]" style={{ width: `${plan.stats.percent}%` }} />
                      </div>
                      <p className="mt-2 text-[11px] text-[#8A8473]">
                        {plan.stats.done} of {plan.stats.total} tasks done
                        {plan.nextTask && ` · Next: ${plan.nextTask.title}`}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <div className={`mt-8 grid gap-5 ${weak ? "lg:grid-cols-[1.7fr_1fr]" : ""}`}>
              <section className={card}>
                <h2 className="text-lg font-semibold text-[#22201A]">Today's tasks</h2>

                {data.today.length === 0 ? (
                  <div className="mt-4">
                    <p className="text-xs text-[#8A8473]">
                      {data.plans.length ? "Nothing due today." : "You don't have a study plan yet."}
                    </p>
                    <Link to={data.plans.length ? "/plans" : "/plans/new"} className={`${dark} mt-3`}>
                      {data.plans.length ? "View plans" : "Create a plan"}
                    </Link>
                  </div>
                ) : (
                  <ul className="mt-3 divide-y divide-[#F3EFE4]">
                    {data.today.map((task) => (
                      <li key={task.taskId} className="flex items-start gap-3 py-3">
                        <input
                          type="checkbox"
                          checked={saving === task.taskId}
                          disabled={saving !== null}
                          onChange={() => completeTask(task)}
                          aria-label={`Mark "${task.title}" as done`}
                          className="mt-0.5 h-4 w-4 shrink-0 accent-[#BD7B24]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-[#22201A]">{task.title}</p>
                          <p className="mt-0.5 text-[11px] text-[#8A8473]">
                            <Link to={`/plans/${task.planId}`} className="hover:underline">{task.planTitle}</Link>
                            {" · "}{task.minutes} min
                            {task.overdue && <span className="font-semibold text-red-600"> · Overdue</span>}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <div className="space-y-5">
                {weak && (
                  <section className={card}>
                    <h2 className="text-xs font-semibold text-[#8A8473]">Weak spot</h2>
                    <p className="mt-2 text-sm font-semibold text-[#22201A]">{weak.topic}</p>
                    <p className="mt-0.5 text-xs text-red-600">Recent average {Math.round(weak.recentAvg)}%</p>
                    <Link to="/quiz" state={{ subject: weak.subject, topic: weak.topic }} className={`${link} mt-2 inline-block`}>
                      Practise
                    </Link>
                  </section>
                )}

              </div>
            </div>

            <section className="mt-8">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#22201A]">Recent sources</h2>
                <Link to="/documents" className={link}>View all</Link>
              </div>
              {data.documents.length === 0 && (
                <p className="mt-3 text-xs text-[#8A8473]">
                  No sources yet. <Link to="/workspace" className={link}>Add one</Link>
                </p>
              )}
              <ul className="mt-2 divide-y divide-[#E6E1D3]">
                {data.documents.slice(0, 3).map((doc) => (
                  <li key={doc._id} className="flex items-center justify-between gap-3 py-3">
                    <span className="truncate text-sm text-[#22201A]">{doc.name}</span>
                    {doc.status === "indexed" && (
                      <Link to="/quiz" state={{ documentId: doc._id }} className={`${link} shrink-0`}>
                        Quiz me
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;