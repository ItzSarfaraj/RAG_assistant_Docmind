import { useState } from "react";

import { getTaskSources } from "../../services/planService";

const youtubeSearch = (s) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`${s.name} ${s.search}`)}`;
const webSearch = (s) =>
  `https://www.google.com/search?q=${encodeURIComponent(`${s.name} ${s.search}`)}`;

function SourceGroup({ title, items = [], toUrl }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A09A8B]">{title}</p>
      <ul className="mt-1.5 space-y-2">
        {items.map((s) => (
          <li key={s.name} className="text-[11px] leading-5 text-[#4B4739]">
            <p className="font-semibold text-[#22201A]">{s.name}</p>
            <p>{s.why}</p>
            <p>
              Search: “{s.search}” ·{" "}
              <a href={toUrl(s)} target="_blank" rel="noopener noreferrer" className="font-medium text-[#8C5A19] underline">
                Find it
              </a>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TaskSources({ planId, weekId, task }) {
  const [open, setOpen] = useState(false);
  const [sources, setSources] = useState(task.sources);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggle = async () => {
    setOpen(!open);
    if (open || sources || loading) return;

    try {
      setLoading(true);
      setError("");
      const data = await getTaskSources(planId, weekId, task._id, localStorage.getItem("token"));
      setSources(data.sources);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-1">
      <button type="button" onClick={toggle} aria-expanded={open} className="text-[10px] font-semibold text-[#8C5A19] hover:underline">
        {open ? "Hide sources" : "Show sources"}
      </button>

      {open && (
        <div className="mt-2 rounded-md bg-[#F3EFE4] p-3">
          {loading && <p className="text-[11px] text-[#8A8473]">Finding sources...</p>}
          {error && <p className="text-[11px] text-red-600">{error} Close and open again to retry.</p>}
          {sources && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <SourceGroup title="YouTube teachers" items={sources.youtube} toUrl={youtubeSearch} />
                <SourceGroup title="Websites" items={sources.websites} toUrl={webSearch} />
              </div>
              <p className="mt-3 text-[10px] text-[#8A8473]">AI suggestions. Check that they suit you.</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default TaskSources;