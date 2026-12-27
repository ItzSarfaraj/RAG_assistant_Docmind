// Small shared helpers for the study plan screens.

export const STATUS = {
  on_track: { label: "On track", style: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  behind: { label: "Behind", style: "bg-amber-50 text-amber-700 border-amber-200" },
  completed: { label: "Completed", style: "bg-emerald-100 text-emerald-800 border-emerald-300" },
  overdue: { label: "Past end date", style: "bg-red-50 text-red-600 border-red-200" },
  not_started: { label: "Not started", style: "bg-[#F3EFE4] text-[#75705F] border-[#E6E1D3]" },
  in_progress: { label: "In progress", style: "bg-[#F3EFE4] text-[#75705F] border-[#E6E1D3]" },
  empty: { label: "No tasks yet", style: "bg-[#F3EFE4] text-[#75705F] border-[#E6E1D3]" },
};

// "2026-11-14" -> "14 Nov"
export const formatDay = (date) =>
  date
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
    : "";

export const formatMinutes = (minutes) => {
  if (!minutes) return "0 min";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
};