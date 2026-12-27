import axios from "axios";
import { API_URL } from "../config";

// Sends the browser's time zone so "today" and streaks match the learner's day.
const getProgressSummary = async (token) => {
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const response = await axios.get(`${API_URL}/progress/summary`, {
      params: { tz: timeZone },
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data; // { timeZone, stats, flashcards }
  } catch (error) {
    console.error("Progress API error:", error.response?.data || error.message);
    throw new Error(
      error.response?.data?.message || "Failed to load your progress.",
      { cause: error },
    );
  }
};

export { getProgressSummary };