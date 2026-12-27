// Pure helpers for study plans (no database, no network).
// Dates are "YYYY-MM-DD" strings: calendar days with no time zone to get wrong.
import { addDays } from "./progressStats.js";

export const isValidDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

export const diffDays = (from, to) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000);

// Spreads each week's tasks across that week's 7 days, so "today" has something to show.
export const assignDueDates = (startDate, weeks) =>
  weeks.map((week, weekIndex) => ({
    ...week,
    tasks: week.tasks.map((task, index) => ({
      ...task,
      dueDate: addDays(startDate, weekIndex * 7 + Math.floor((index * 7) / week.tasks.length)),
    })),
  }));

const BEHIND_MARGIN = 10; // percentage points of slack before a plan counts as "behind"

export const planStats = (plan, today) => {
  const weeks = plan.weeks.map((week) => {
    const total = week.tasks.length;
    const done = week.tasks.filter((t) => t.done).length;
    return {
      weekId: week._id,
      total,
      done,
      percent: total ? Math.round((done / total) * 100) : 0,
      minutes: week.tasks.reduce((sum, t) => sum + (t.minutes || 0), 0),
    };
  });

  const tasks = plan.weeks.flatMap((w) => w.tasks);
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  let overdueTasks = 0;
  let dueToday = 0;
  for (const task of tasks) {
    if (task.done || !task.dueDate) continue;
    if (task.dueDate < today) overdueTasks += 1;
    else if (task.dueDate === today) dueToday += 1;
  }

  const hasDates = isValidDate(plan.startDate) && isValidDate(plan.endDate);
  let expectedPercent = null;
  let daysLeft = null;
  if (hasDates) {
    const totalDays = diffDays(plan.startDate, plan.endDate) + 1;
    const elapsed = Math.min(totalDays, Math.max(0, diffDays(plan.startDate, today) + 1));
    expectedPercent = Math.round((elapsed / totalDays) * 100);
    daysLeft = Math.max(0, diffDays(today, plan.endDate));
  }

  let status;
  if (total === 0) status = "empty";
  else if (done === total) status = "completed";
  else if (!hasDates) status = "in_progress";
  else if (today < plan.startDate) status = "not_started";
  else if (today > plan.endDate) status = "overdue";
  else status = percent >= expectedPercent - BEHIND_MARGIN ? "on_track" : "behind";

  return {
    total,
    done,
    percent,
    minutesTotal: tasks.reduce((sum, t) => sum + (t.minutes || 0), 0),
    minutesDone: tasks.filter((t) => t.done).reduce((sum, t) => sum + (t.minutes || 0), 0),
    weeks,
    overdueTasks,
    dueToday,
    expectedPercent,
    daysLeft,
    status,
  };
};

// Tasks to do now across all active plans: due today, or overdue.
export const tasksForToday = (plans, today, limit = 20) =>
  plans
    .filter((plan) => plan.status === "active")
    .flatMap((plan) =>
      plan.weeks.flatMap((week) =>
        week.tasks
          .filter((task) => !task.done && task.dueDate && task.dueDate <= today)
          .map((task) => ({
            planId: plan._id,
            planTitle: plan.title,
            subject: plan.subject,
            weekId: week._id,
            taskId: task._id,
            title: task.title,
            minutes: task.minutes,
            dueDate: task.dueDate,
            overdue: task.dueDate < today,
          })),
      ),
    )
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0))
    .slice(0, limit);