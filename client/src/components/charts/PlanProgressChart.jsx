import { useState } from "react";
import { Link } from "react-router-dom";

const COLORS = ["#BD7B24", "#2F7D6D", "#C4553D", "#4A67B0", "#8A5A9E", "#6F7F2A"];

// One arc of the ring. pathLength={100} lets us work in percentages.
function Arc({ start, size, color, width, opacity }) {
  if (size <= 0) return null;
  return (
    <circle
      cx="100"
      cy="100"
      r="78"
      fill="none"
      pathLength={100}
      stroke={color}
      strokeWidth={width}
      strokeOpacity={opacity}
      strokeDasharray={`${size} ${100 - size}`}
      strokeDashoffset={-start}
      style={{ transition: "stroke-width 200ms, stroke-opacity 200ms" }}
    />
  );
}

function PlanProgressChart({ plans = [] }) {
  const [hovered, setHovered] = useState(null);
  const [pinned, setPinned] = useState(null);

  const visible = plans.filter((p) => p.status !== "archived" && p.stats.total > 0);
  if (visible.length === 0) return null;

  const total = visible.reduce((sum, p) => sum + p.stats.total, 0);
  const done = visible.reduce((sum, p) => sum + p.stats.done, 0);

  // Each plan's slice is sized by its number of tasks
  const slices = visible.map((plan, i) => {
    const before = visible.slice(0, i).reduce((sum, p) => sum + p.stats.total, 0);
    const size = (plan.stats.total / total) * 100;
    return {
      plan,
      color: COLORS[i % COLORS.length],
      start: (before / total) * 100,
      size: visible.length > 1 ? size - 0.8 : size, // small gap between plans
      filled: (plan.stats.done / total) * 100,
    };
  });

  const activeId = hovered ?? pinned;
  const active = slices.find((s) => s.plan._id === activeId);
  const stats = active ? active.plan.stats : { done, total, percent: Math.round((done / total) * 100) };

  const handlers = (id) => ({
    onMouseEnter: () => setHovered(id),
    onMouseLeave: () => setHovered(null),
    onClick: () => setPinned((current) => (current === id ? null : id)),
  });

  return (
    <section className="rounded-2xl border border-[#E6E1D3] bg-white p-5 sm:p-6">
      <h2 className="text-lg font-semibold text-[#22201A]">Plan progress</h2>
      <p className="mt-0.5 text-[11px] text-[#8A8473]">Hover over a plan to see it. Click to keep it selected.</p>

      <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row">
        <svg viewBox="0 0 200 200" className="h-56 w-56 shrink-0" role="img" aria-label={`${stats.percent} percent complete`}>
          <g transform="rotate(-90 100 100)">
            {slices.map((s) => {
              const isActive = s.plan._id === activeId;
              const width = isActive ? 30 : 22;
              return (
                <g key={s.plan._id} {...handlers(s.plan._id)} className="cursor-pointer">
                  <Arc start={s.start} size={s.size} color={s.color} width={width} opacity={activeId && !isActive ? 0.08 : 0.22} />
                  <Arc start={s.start} size={Math.min(s.filled, s.size)} color={s.color} width={width} opacity={activeId && !isActive ? 0.35 : 1} />
                </g>
              );
            })}
          </g>
          <text x="100" y="102" textAnchor="middle" fontSize="34" fontWeight="700" fill="#22201A">{stats.percent}%</text>
          <text x="100" y="122" textAnchor="middle" fontSize="11" fill="#8A8473">{stats.done} of {stats.total} tasks</text>
        </svg>

        <div className="w-full min-w-0 flex-1">
          <ul className="space-y-1.5">
            {slices.map((s) => (
              <li key={s.plan._id}>
                <button
                  type="button"
                  {...handlers(s.plan._id)}
                  onFocus={() => setHovered(s.plan._id)}
                  onBlur={() => setHovered(null)}
                  aria-pressed={pinned === s.plan._id}
                  className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left ${
                    s.plan._id === activeId ? "border-[#BD7B24] bg-[#FBF7EE]" : "border-transparent"
                  }`}
                >
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: s.color }} />
                  <span className="min-w-0 flex-1 truncate text-xs font-medium text-[#22201A]">{s.plan.title}</span>
                  <span className="text-xs font-semibold text-[#22201A]">{s.plan.stats.percent}%</span>
                </button>
              </li>
            ))}
          </ul>

          {active && (
            <p className="mt-3 text-[11px] text-[#8A8473]">
              {active.plan.stats.total - active.plan.stats.done} tasks left
              {active.plan.stats.overdueTasks > 0 && ` · ${active.plan.stats.overdueTasks} overdue`}
              {" · "}
              <Link to={`/plans/${active.plan._id}`} className="font-semibold text-[#8C5A19] underline">
                Open plan
              </Link>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default PlanProgressChart;