// Pure functions that turn quiz attempts into progress stats.
// No database or network here, so everything can be tested directly.

export const WEAK_BELOW = 60; // a topic's recent average under this is "weak"
export const STRONG_FROM = 80; // at or above this is "strong"
const RECENT_WINDOW = 3; // a topic's score = average of its last 3 attempts
const TREND_POINTS = 20;
const ACTIVITY_DAYS = 84; // 12 weeks

export const safeTimeZone = (timeZone) => {
  if (typeof timeZone !== "string" || !timeZone) return "UTC";
  try {
    new Intl.DateTimeFormat("en-CA", { timeZone });
    return timeZone;
  } catch {
    return "UTC";
  }
};

// "2026-11-26" for the given moment in the given time zone.
export const dayKey = (date, timeZone) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

export const addDays = (key, days) => {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const mean = (numbers) =>
  numbers.length ? Math.round(numbers.reduce((a, b) => a + b, 0) / numbers.length) : 0;

// A streak is days in a row with at least one quiz. If you haven't practised
// yet today, yesterday still keeps the streak alive.
export const computeStreaks = (activeDays, todayKey) => {
  let current = 0;
  let cursor = activeDays.has(todayKey) ? todayKey : addDays(todayKey, -1);
  while (activeDays.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  let longest = 0;
  let run = 0;
  let previous = null;
  for (const day of [...activeDays].sort()) {
    run = previous && addDays(previous, 1) === day ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }

  return { current, longest };
};

export const buildActivity = (countByDay, todayKey, days = ACTIVITY_DAYS) =>
  Array.from({ length: days }, (_, i) => {
    const date = addDays(todayKey, -(days - 1 - i));
    return { date, count: countByDay.get(date) || 0 };
  });

export const summarizeAttempts = (attempts, { timeZone = "UTC", now = new Date() } = {}) => {
  const sorted = [...attempts].sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
  );
  const todayKey = dayKey(now, timeZone);

  // ----- topics: judged on the last few attempts, so improving clears a weak flag
  const topicMap = new Map();
  for (const attempt of sorted) {
    const key = `${attempt.subject}|${attempt.topic}`.toLowerCase();
    if (!topicMap.has(key)) topicMap.set(key, []);
    topicMap.get(key).push(attempt);
  }

  const topics = [...topicMap.values()].map((list) => {
    const latest = list[list.length - 1];
    return {
      subject: latest.subject,
      topic: latest.topic,
      attempts: list.length,
      recentAvg: mean(list.slice(-RECENT_WINDOW).map((a) => a.percent)),
      best: Math.max(...list.map((a) => a.percent)),
      latest: latest.percent,
    };
  });

  // ----- subjects
  const subjectMap = new Map();
  for (const attempt of sorted) {
    const key = attempt.subject.toLowerCase();
    if (!subjectMap.has(key)) subjectMap.set(key, []);
    subjectMap.get(key).push(attempt);
  }
  const subjects = [...subjectMap.values()]
    .map((list) => ({
      subject: list[list.length - 1].subject,
      attempts: list.length,
      average: mean(list.map((a) => a.percent)),
      topicCount: new Set(list.map((a) => a.topic.toLowerCase())).size,
    }))
    .sort((a, b) => b.attempts - a.attempts);

  // ----- activity and streaks
  const countByDay = new Map();
  for (const attempt of sorted) {
    const key = dayKey(new Date(attempt.createdAt), timeZone);
    countByDay.set(key, (countByDay.get(key) || 0) + 1);
  }

  const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;

  return {
    totals: {
      attempts: sorted.length,
      average: mean(sorted.map((a) => a.percent)),
      best: sorted.length ? Math.max(...sorted.map((a) => a.percent)) : 0,
      lastSevenDays: sorted.filter((a) => new Date(a.createdAt).getTime() >= weekAgo).length,
    },
    streak: computeStreaks(new Set(countByDay.keys()), todayKey),
    trend: sorted.slice(-TREND_POINTS).map((a) => ({
      percent: a.percent,
      topic: a.topic,
      date: a.createdAt,
    })),
    subjects,
    weakTopics: topics
      .filter((t) => t.recentAvg < WEAK_BELOW)
      .sort((a, b) => a.recentAvg - b.recentAvg)
      .slice(0, 5),
    strongTopics: topics
      .filter((t) => t.recentAvg >= STRONG_FROM)
      .sort((a, b) => b.recentAvg - a.recentAvg)
      .slice(0, 5),
    activity: buildActivity(countByDay, todayKey),
  };
};

export const summarizeFlashcards = (sets, now = new Date()) => {
  let total = 0;
  let due = 0;
  let mastered = 0;

  for (const set of sets) {
    for (const card of set.cards || []) {
      total += 1;
      if (card.dueDate && new Date(card.dueDate) <= now) due += 1;
      if ((card.box || 1) >= 5) mastered += 1; // Leitner box 5 = learned
    }
  }
  return { total, due, mastered };
};