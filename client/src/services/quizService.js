import axios from "axios";
import { API_URL } from "../config";

const request = async (method, path, token, data, fallbackMessage) => {
  try {
    const response = await axios({
      method,
      url: `${API_URL}/quizzes${path}`,
      data,
      headers: { Authorization: `Bearer ${token}` },
      timeout: 150000, // generating or grading can take a while
    });
    return response.data;
  } catch (error) {
    console.error("Quiz API error:", error.response?.data || error.message);
    throw new Error(error.response?.data?.message || fallbackMessage, { cause: error });
  }
};

// { subject, topic, level, quizType, count } -> { quiz }
const generateQuiz = (form, token) =>
  request("post", "/generate", token, form, "Failed to generate the quiz.");

const getQuiz = (quizId, token) =>
  request("get", `/${quizId}`, token, undefined, "Failed to load the quiz.");

// answers: [{ questionId, selectedIndex?, text? }] -> { attempt }
const submitQuiz = (quizId, answers, token) =>
  request("post", `/${quizId}/submit`, token, { answers }, "Failed to submit the quiz.");

const getAttempts = (token) =>
  request("get", "/attempts", token, undefined, "Failed to load your attempts.");

const getAttempt = (attemptId, token) =>
  request("get", `/attempts/${attemptId}`, token, undefined, "Failed to load the result.");

export { generateQuiz, getQuiz, submitQuiz, getAttempts, getAttempt };