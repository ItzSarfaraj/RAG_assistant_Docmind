import { useState } from "react";
import { Navigate, Outlet, Route, Routes, useNavigate } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

import Dashboard from "./pages/Dashboard";
import Workspace from "./pages/Workspace";
import Documents from "./pages/Documents";
import Notes from "./pages/Notes";
import NotesPage from "./pages/NotesPage";
import Search from "./pages/Search";
import StudyCards from "./pages/StudyCards";
import Settings from "./pages/Settings";
import CreateFlashcards from "./pages/CreateFlashcards";
import FlashcardSet from "./pages/FlashcardSet";

import DashboardLayout from "./components/layout/DashboardLayout";

import Quiz from "./pages/Quiz";
import QuizTake from "./pages/QuizTake";
import QuizResult from "./pages/QuizResult";
import Progress from "./pages/Progress";

import Plans from "./pages/Plans";
import PlanNew from "./pages/PlanNew";
import PlanDetail from "./pages/PlanDetail";

// Every page inside the app sits under this one route. It sends logged-out
// visitors to /login and wraps everything else in the shared layout.
// Defined outside App on purpose: a component created inside App is a new
// component on every render, which remounts the page.
function ProtectedLayout({ user, onLogout }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <DashboardLayout user={user} onLogout={onLogout}>
      <Outlet />
    </DashboardLayout>
  );
}

function App() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem("user");

      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      localStorage.removeItem("user");
      return null;
    }
  });

  // Login
  const handleLogin = (userData) => {
    setUser(userData);
    navigate("/dashboard", { replace: true });
  };

  // Signup
  const handleSignup = (userData) => {
    setUser(userData);
    navigate("/dashboard", { replace: true });
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    navigate("/login", { replace: true });
  };

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Login
              onLogin={handleLogin}
              onSwitchToSignup={() => navigate("/signup")}
            />
          )
        }
      />

      <Route
        path="/signup"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Signup
              onSignup={handleSignup}
              onSwitchToLogin={() => navigate("/login")}
            />
          )
        }
      />

      {/* Everything below needs a logged-in user and uses the shared layout */}
      <Route element={<ProtectedLayout user={user} onLogout={handleLogout} />}>
        <Route path="/dashboard" element={<Dashboard user={user} />} />

        <Route path="/workspace" element={<Workspace />} />
        <Route path="/documents" element={<Documents />} />

        <Route path="/notes" element={<Notes />} />
        <Route path="/notes/:noteId" element={<NotesPage />} />

        <Route path="/plans" element={<Plans />} />
        <Route path="/plans/new" element={<PlanNew />} />
        <Route path="/plans/:planId" element={<PlanDetail />} />

        <Route path="/search" element={<Search />} />

        <Route path="/quiz" element={<Quiz />} />
        <Route path="/quiz/result/:attemptId" element={<QuizResult />} />
        <Route path="/quiz/:quizId" element={<QuizTake />} />

        <Route path="/study-cards" element={<StudyCards />} />
        <Route path="/flashcards" element={<CreateFlashcards />} />
        <Route path="/flashcards/:setId" element={<FlashcardSet />} />

        <Route path="/progress" element={<Progress />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;