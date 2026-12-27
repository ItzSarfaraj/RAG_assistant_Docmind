// Pure helper functions for quizzes (no database, no network) so they are easy to test.

export const MCQ_POINTS = 1;
export const WRITTEN_POINTS = 5;

export const LEVELS = ["beginner", "intermediate", "advanced"];
export const QUIZ_TYPES = ["mcq", "written", "mixed"];

// What the browser may see BEFORE submitting: no answers, no rubric.
export const sanitizeQuizForTaking = (quiz) => ({
  _id: quiz._id,
  subject: quiz.subject,
  topic: quiz.topic,
  level: quiz.level,
  quizType: quiz.quizType,
  totalPoints: quiz.totalPoints,
  createdAt: quiz.createdAt,
  questions: quiz.questions.map((q) => ({
    _id: q._id,
    type: q.type,
    prompt: q.prompt,
    options: q.type === "mcq" ? q.options : undefined,
    points: q.points,
  })),
});

// Turns the RAG service's snake_case questions into our schema.
export const toQuizQuestions = (generated) =>
  generated.map((q) =>
    q.type === "mcq"
      ? {
          type: "mcq",
          prompt: q.question,
          options: q.options,
          correctIndex: q.correct_index,
          explanation: q.explanation,
          points: MCQ_POINTS,
        }
      : {
          type: "written",
          prompt: q.question,
          modelAnswer: q.model_answer,
          keyPoints: q.key_points,
          points: WRITTEN_POINTS,
        },
  );

export const gradeMcq = (question, selectedIndex) => {
  const valid =
    Number.isInteger(selectedIndex) &&
    selectedIndex >= 0 &&
    selectedIndex < question.options.length;
  const isCorrect = valid && selectedIndex === question.correctIndex;

  return {
    selectedIndex: valid ? selectedIndex : null,
    isCorrect,
    score: isCorrect ? question.points : 0,
    maxScore: question.points,
    graded: true,
  };
};

// Questions the AI grader failed on are left out of the maximum, so a grader
// outage never lowers the student's percentage.
export const summarizeAttempt = (answers) => {
  const graded = answers.filter((a) => a.graded);
  const totalScore = graded.reduce((sum, a) => sum + a.score, 0);
  const maxScore = graded.reduce((sum, a) => sum + a.maxScore, 0);

  return {
    totalScore,
    maxScore,
    percent: maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0,
    ungradedCount: answers.length - graded.length,
  };
};

// Runs fn over items with at most `limit` running at once.
export const mapWithConcurrency = async (items, limit, fn) => {
  const results = new Array(items.length);
  let next = 0;

  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index], index);
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, worker),
  );
  return results;
};