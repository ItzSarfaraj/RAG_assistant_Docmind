import { ClipboardCheck, Mic, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";

const FEATURES = {
  quiz: {
    icon: ClipboardCheck,
    title: "Quizzes",
    text: "Pick a subject, topic and level, answer MCQ or written questions, and get your answers scored with feedback.",
  },
  interview: {
    icon: Mic,
    title: "Interview Prep",
    text: "Practise role-based interview questions and get your answers reviewed with a stronger sample answer.",
  },
  progress: {
    icon: TrendingUp,
    title: "Progress",
    text: "See your quiz scores, strong and weak topics, and study streak in one place.",
  },
};

function ComingSoon({ feature }) {
  const navigate = useNavigate();
  const { icon: Icon, title, text } = FEATURES[feature];

  return (
    <div className="flex h-full items-center justify-center overflow-y-auto bg-[#F7F4EC] px-6">
      <div className="max-w-sm text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F3EFE4] text-[#BD7B24]">
          <Icon size={22} strokeWidth={1.8} />
        </div>
        <h1 className="mt-4 text-lg font-semibold text-[#22201A]">{title}</h1>
        <p className="mt-2 text-xs leading-5 text-[#8A8473]">{text}</p>
        <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#BD7B24]">
          Coming soon
        </p>
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="mt-5 rounded-lg bg-[#22201A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#3A362C]"
        >
          Back to dashboard
        </button>
      </div>
    </div>
  );
}

export default ComingSoon;