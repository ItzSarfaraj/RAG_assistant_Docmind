import axios from "axios";
import { API_URL } from "../config";

const timeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

// Today's date in the learner's own time zone, as "YYYY-MM-DD".
export const todayLocal = () => new Date().toLocaleDateString("en-CA");

const request = async (method, path, token, data, fallbackMessage) => {
  try {
    const response = await axios({
      method,
      url: `${API_URL}/plans${path}`,
      data,
      params: { tz: timeZone() },
      headers: { Authorization: `Bearer ${token}` },
      timeout: 190000, // generating a plan can take a while
    });
    return response.data;
  } catch (error) {
    console.error("Plan API error:", error.response?.data || error.message);
    throw new Error(error.response?.data?.message || fallbackMessage, { cause: error });
  }
};

const listPlans = (token) => request("get", "", token, undefined, "Failed to load your plans.");
const getPlan = (id, token) => request("get", `/${id}`, token, undefined, "Failed to load the plan.");

const generatePlan = (form, token) => request("post", "/generate", token, form, "Failed to generate the plan.");
const createPlan = (form, token) => request("post", "", token, form, "Failed to create the plan.");
const updatePlan = (id, changes, token) => request("patch", `/${id}`, token, changes, "Failed to update the plan.");
const deletePlan = (id, token) => request("delete", `/${id}`, token, undefined, "Failed to delete the plan.");

const addWeek = (id, title, token) => request("post", `/${id}/weeks`, token, { title }, "Failed to add the week.");
const updateWeek = (id, weekId, title, token) =>
  request("patch", `/${id}/weeks/${weekId}`, token, { title }, "Failed to rename the week.");
const deleteWeek = (id, weekId, token) =>
  request("delete", `/${id}/weeks/${weekId}`, token, undefined, "Failed to delete the week.");

const addTask = (id, weekId, task, token) =>
  request("post", `/${id}/weeks/${weekId}/tasks`, token, task, "Failed to add the task.");
// changes: any of title, notes, minutes, dueDate, done, moveToWeekId
const updateTask = (id, weekId, taskId, changes, token) =>
  request("patch", `/${id}/weeks/${weekId}/tasks/${taskId}`, token, changes, "Failed to update the task.");
const deleteTask = (id, weekId, taskId, token) =>
  request("delete", `/${id}/weeks/${weekId}/tasks/${taskId}`, token, undefined, "Failed to delete the task.");

// new
const getTaskSources = (id, weekId, taskId, token) =>
  request("post", `/${id}/weeks/${weekId}/tasks/${taskId}/sources`, token, undefined, "Failed to get sources.");

export {
  listPlans,
  getPlan,
  generatePlan,
  createPlan,
  updatePlan,
  deletePlan,
  addWeek,
  updateWeek,
  deleteWeek,
  addTask,
  updateTask,
  deleteTask,
  getTaskSources,
};