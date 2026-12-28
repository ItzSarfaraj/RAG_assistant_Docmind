import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Pencil,
  Trash2,
} from "lucide-react";

import { formatDay, formatMinutes } from "./planUi";
import TaskSources from "./TaskSources";

const fieldClass =
  "w-full rounded-md border border-[#E6E1D3] bg-white px-2.5 py-2 text-xs text-[#22201A] outline-none transition focus:border-[#BD7B24]";

function TaskRow({
  step,
  planId,
  task,
  weekId,
  weeks,
  today,
  busy,
  onToggle,
  onSave,
  onDelete,
  onQuiz,
}) {
  const [editing, setEditing] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [form, setForm] = useState(null);

  const overdue = !task.done && task.dueDate && task.dueDate < today;

  const startEditing = () => {
    setForm({
      title: task.title,
      notes: task.notes || "",
      minutes: task.minutes,
      dueDate: task.dueDate || "",
      moveToWeekId: weekId,
    });
    setEditing(true);
  };

  const save = async () => {
    if (!form.title.trim()) return;
    const changes = {
      title: form.title,
      notes: form.notes,
      minutes: Number(form.minutes) || 45,
      dueDate: form.dueDate, // "" clears it
    };
    if (form.moveToWeekId !== weekId) changes.moveToWeekId = form.moveToWeekId;

    const ok = await onSave(weekId, task, changes);
    if (ok) setEditing(false);
  };

  if (editing) {
    return (
      <div className="space-y-2.5 rounded-lg border border-[#E3C98F] bg-[#FBF7EE] p-3">
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          maxLength={200}
          aria-label="Task title"
          className={fieldClass}
        />
        <textarea
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          maxLength={1000}
          rows={2}
          placeholder="Notes: what to cover, how to practise"
          aria-label="Task notes"
          className={`${fieldClass} resize-y leading-5`}
        />
        <div className="grid gap-2 sm:grid-cols-3">
          <label className="block text-[10px] font-medium text-[#8A8473]">
            Minutes
            <input
              type="number"
              min={5}
              max={600}
              value={form.minutes}
              onChange={(e) => setForm({ ...form, minutes: e.target.value })}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-[10px] font-medium text-[#8A8473]">
            Due date
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-[10px] font-medium text-[#8A8473]">
            Week
            <select
              value={form.moveToWeekId}
              onChange={(e) =>
                setForm({ ...form, moveToWeekId: e.target.value })
              }
              className={`${fieldClass} mt-1`}
            >
              {weeks.map((w) => (
                <option key={w._id} value={w._id}>
                  {w.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={save}
            disabled={busy || !form.title.trim()}
            className="rounded-md bg-[#22201A] px-3 py-1.5 text-[11px] font-semibold text-white disabled:opacity-50"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-md border border-[#E6E1D3] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#75705F]"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="group rounded-lg px-1 py-2 hover:bg-[#FBF7EE]">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={task.done}
          disabled={busy}
          onChange={() => onToggle(weekId, task)}
          aria-label={`Mark "${task.title}" as ${task.done ? "not done" : "done"}`}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#BD7B24]"
        />

        <div className="min-w-0 flex-1">
          <p
            className={`text-xs font-medium leading-5 ${task.done ? "text-[#A09A8B] line-through" : "text-[#22201A]"}`}
          >
            {step}. {task.title}
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-[#A09A8B]">
            <span>{formatMinutes(task.minutes)}</span>
            {task.dueDate && (
              <span className={overdue ? "font-semibold text-red-600" : ""}>
                {overdue ? "Overdue · " : "Due "}
                {formatDay(task.dueDate)}
              </span>
            )}
            {task.notes && (
              <button
                type="button"
                onClick={() => setShowNotes((v) => !v)}
                className="flex items-center gap-0.5 font-medium text-[#8C5A19] hover:underline"
              >
                {showNotes ? (
                  <ChevronDown size={11} />
                ) : (
                  <ChevronRight size={11} />
                )}
                Notes
              </button>
            )}
          </div>
          {showNotes && task.notes && (
            <p className="mt-1.5 whitespace-pre-wrap rounded-md bg-[#F3EFE4] px-2.5 py-2 text-[11px] leading-5 text-[#4B4739]">
              {task.notes}
            </p>
          )}
          <TaskSources planId={planId} weekId={weekId} task={task} />
        </div>

        <div className="flex shrink-0 items-center gap-0.5 opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100 sm:focus-within:opacity-100">
          <button
            type="button"
            onClick={() => onQuiz(task)}
            title="Take a quiz on this"
            aria-label="Take a quiz on this task"
            className="rounded-md p-1.5 text-[#8A8473] hover:bg-white hover:text-[#8C5A19]"
          >
            <ClipboardCheck size={13} />
          </button>
          <button
            type="button"
            onClick={startEditing}
            title="Edit"
            aria-label="Edit task"
            className="rounded-md p-1.5 text-[#8A8473] hover:bg-white hover:text-[#22201A]"
          >
            <Pencil size={13} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(weekId, task)}
            title="Delete"
            aria-label="Delete task"
            className="rounded-md p-1.5 text-[#8A8473] hover:bg-white hover:text-red-600"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default TaskRow;