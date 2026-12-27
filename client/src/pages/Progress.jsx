import { useEffect, useState } from "react";
import { Flame, LoaderCircle, Trophy } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getProgressSummary } from "../services/progressService";

function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <div className="rounded-xl border border-[#E6E1D3] bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#8A8473]">{label}</p>
        {Icon && <Icon size={14} className="text-[#BD7B24]" />}
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-[#22201A]">{value}</p>
      <p className="mt-1 text-[10px] text-[#A09A8B]">{hint}</p>
    </div>
  );
}

function Panel({ title, subtitle, children }) {
  return (
    <section className="rounded-2xl border border-[#E6E1D3] bg-white p-5">
      <h2 className="text-sm font-semibold text-[#22201A]">{title}</h2>
      {subtitle && <p className="mt-0.5 text-[10px] text-[#8A8473]">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function TrendChart({ points }) {
  const width = 600;
  const height = 180;
  const pad = { left: 32, right: 12, top: 12, bottom: 20 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const x = (i) => pad.left + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const y = (percent) => pad.top + innerH - (percent / 100) * innerH;

  const line = points.map((p, i) => `${x(i)},${y(p.percent)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Quiz score trend">
      {[0, 50, 100].map((tick) => (
        <g key={tick}>
          <line x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} stroke="#E6E1D3" strokeDasharray="3 3" />
          <text x={pad.left - 6} y={y(tick) + 3} textAnchor="end" fontSize="9" fill="#A09A8B">
            {tick}
          </text>
        </g>
      ))}
      {points.length > 1 && <polyline points={line} fill="none" stroke="#BD7B24" strokeWidth="2" />}
      {points.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.percent)} r="3.5" fill="#BD7B24">
          <title>{`${p.topic}: ${p.percent}%`}</title>
        </circle>
      ))}
    </svg>
  );
}

const HEAT_COLORS = ["#F3EFE4", "#F1E2C3", "#E3B368", "#BD7B24"];

function ActivityGrid({ activity }) {
  // Pad the start so the first column begins on a Monday.
  const firstWeekday = (new Date(`${activity[0].date}T00:00:00Z`).getUTCDay() + 6) % 7;

  return (
    <div className="overflow-x-auto">
      <div className="grid w-max grid-flow-col grid-rows-7 gap-1">
        {Array.from({ length: firstWeekday }, (_, i) => (
          <div key={`pad-${i}`} className="h-3.5 w-3.5" />
        ))}
        {activity.map((day) => (
          <div
            key={day.date}
            title={`${day.date}: ${day.count} ${day.count === 1 ? "quiz" : "quizzes"}`}
            className="h-3.5 w-3.5 rounded-[3px]"
            style={{ backgroundColor: HEAT_COLORS[Math.min(day.count, 3)] }}
          />
        ))}
      </div>
    </div>
  );
}

function TopicRow({ topic, tone, onPractice }) {
  const color = tone === "weak" ? "text-red-600" : "text-emerald-700";
  return (
    <div className="flex items-center gap-3 py-2.5">
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-[#22201A]">{topic.topic}</p>
        <p className="mt-0.5 truncate text-[10px] text-[#A09A8B]">
          {topic.subject} · {topic.attempts} {topic.attempts === 1 ? "attempt" : "attempts"}
        </p>
      </div>
      <span className={`text-xs font-semibold ${color}`}>{topic.recentAvg}%</span>
      <button
        type="button"
        onClick={() => onPractice(topic)}
        className="rounded-md border border-[#E6E1D3] px-2.5 py-1 text-[10px] font-semibold text-[#75705F] transition hover:border-[#BD7B24] hover:text-[#8C5A19]"
      >
        Practise
      </button>
    </div>
  );
}

function Progress() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Please login first.");
        setData(await getProgressSummary(token));
      } catch (err) {
        setError(err.message || "Failed to load your progress.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const practise = (topic) =>
    navigate("/quiz", { state: { subject: topic.subject, topic: topic.topic } });

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-[#F7F4EC]">
        <div className="flex items-center gap-2 text-xs text-[#8A8473]">
          <LoaderCircle size={15} className="animate-spin" />
          Loading your progress...
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex h-full items-center justify-center bg-[#F7F4EC] px-6">
        <p className="text-xs text-red-600">{error || "Could not load progress."}</p>
      </div>
    );
  }

  const { stats, flashcards } = data;
  const { totals, streak, trend, subjects, weakTopics, strongTopics, activity } = stats;

  return (
    <div className="h-full w-full overflow-y-auto bg-[#F7F4EC]">
      <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex items-center gap-2">
          <span className="h-px w-5 bg-[#BD7B24]" />
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#BD7B24]">Learn</p>
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#22201A]">Your progress</h1>

        {totals.attempts === 0 ? (
          <div className="mt-6 rounded-2xl border border-[#E6E1D3] bg-white px-6 py-14 text-center">
            <p className="text-sm font-semibold text-[#22201A]">No quizzes taken yet</p>
            <p className="mx-auto mt-1.5 max-w-sm text-xs leading-5 text-[#8A8473]">
              Take your first quiz and your scores, strong topics and weak topics will show up here.
            </p>
            <button
              type="button"
              onClick={() => navigate("/quiz")}
              className="mt-5 rounded-lg bg-[#22201A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3A362C]"
            >
              Take a quiz
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Average score" value={`${totals.average}%`} hint={`Best: ${totals.best}%`} icon={Trophy} />
              <StatCard label="Quizzes taken" value={totals.attempts} hint={`${totals.lastSevenDays} in the last 7 days`} />
              <StatCard
                label="Streak"
                value={`${streak.current} ${streak.current === 1 ? "day" : "days"}`}
                hint={`Longest: ${streak.longest}`}
                icon={Flame}
              />
              <StatCard
                label="Cards due"
                value={flashcards.due}
                hint={`${flashcards.mastered} of ${flashcards.total} mastered`}
              />
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
              <Panel title="Score trend" subtitle={`Your last ${trend.length} quizzes`}>
                <TrendChart points={trend} />
              </Panel>

              <Panel title="By subject" subtitle="Average score across all attempts">
                <div className="space-y-3.5">
                  {subjects.map((s) => (
                    <div key={s.subject}>
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-xs font-medium text-[#22201A]">{s.subject}</p>
                        <p className="shrink-0 text-xs font-semibold text-[#22201A]">{s.average}%</p>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#F3EFE4]">
                        <div className="h-full rounded-full bg-[#BD7B24]" style={{ width: `${s.average}%` }} />
                      </div>
                      <p className="mt-1 text-[10px] text-[#A09A8B]">
                        {s.attempts} {s.attempts === 1 ? "attempt" : "attempts"} · {s.topicCount}{" "}
                        {s.topicCount === 1 ? "topic" : "topics"}
                      </p>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <Panel title="Needs work" subtitle="Recent average under 60%">
                {weakTopics.length === 0 ? (
                  <p className="text-xs text-[#8A8473]">No weak topics right now. Nice.</p>
                ) : (
                  <div className="divide-y divide-[#E6E1D3]">
                    {weakTopics.map((t) => (
                      <TopicRow key={`${t.subject}-${t.topic}`} topic={t} tone="weak" onPractice={practise} />
                    ))}
                  </div>
                )}
              </Panel>

              <Panel title="Strong topics" subtitle="Recent average 80% or more">
                {strongTopics.length === 0 ? (
                  <p className="text-xs text-[#8A8473]">Keep practising. Your strong topics will appear here.</p>
                ) : (
                  <div className="divide-y divide-[#E6E1D3]">
                    {strongTopics.map((t) => (
                      <TopicRow key={`${t.subject}-${t.topic}`} topic={t} tone="strong" onPractice={practise} />
                    ))}
                  </div>
                )}
              </Panel>
            </div>

            <div className="mt-5">
              <Panel title="Activity" subtitle="Quizzes per day over the last 12 weeks">
                <ActivityGrid activity={activity} />
              </Panel>
            </div>

            {flashcards.due > 0 && (
              <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-[#39362D] bg-[#22201A] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[#F3EFE4]/80">
                  You have <span className="font-semibold text-[#E3B368]">{flashcards.due}</span> flashcards due
                  for review.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/study-cards")}
                  className="rounded-lg bg-[#E3B368] px-4 py-2 text-[11px] font-semibold text-[#22201A] transition hover:bg-[#EDC17E]"
                >
                  Review cards
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Progress;