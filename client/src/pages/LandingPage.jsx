import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  ClipboardCheck,
  FileDown,
  FileText,
  Flame,
  FolderKanban,
  Layers3,
  Link2,
  MessageSquare,
  NotebookPen,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Video,
  X,
} from "lucide-react";

import { APP_NAME, APP_TAGLINE } from "../config";

// -----------------------------------------------------------------------
// Small shared pieces
// -----------------------------------------------------------------------

function IconTile({ icon: Icon, tone = "amber", size = 17 }) {
  const tones = {
    amber: "bg-white text-[#BD7B24]",
    sage: "bg-white text-[#5C7A52]",
    ink: "bg-white text-[#1F1D17]",
  };

  return (
    <div
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg shadow-[0_1px_0_rgba(31,29,23,0.06)] ${tones[tone]}`}
    >
      <Icon size={size} strokeWidth={1.8} />
    </div>
  );
}

function WindowChrome({ label, children }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#DED8CA] bg-white shadow-[0_16px_44px_rgba(31,29,23,0.09)]">
      <div className="flex h-9 items-center gap-1.5 border-b border-[#EDE8DA] bg-[#FBFAF6] px-3.5">
        <span className="h-2 w-2 rounded-full bg-[#E7DEC9]" />
        <span className="h-2 w-2 rounded-full bg-[#E7DEC9]" />
        <span className="h-2 w-2 rounded-full bg-[#E7DEC9]" />

        {label && (
          <span className="ml-2 text-[9px] font-medium text-[#A79F8B]">{label}</span>
        )}
      </div>

      {children}
    </div>
  );
}

function ProgressBar({ value, marker }) {
  return (
    <div className="relative h-1.5 rounded-full bg-[#EAE4D4]">
      <div className="h-full rounded-full bg-[#BD7B24]" style={{ width: `${value}%` }} />
      {marker != null && (
        <div
          className="absolute -bottom-0.5 -top-0.5 w-0.5 bg-[#1F1D17]/60"
          style={{ left: `${marker}%` }}
        />
      )}
    </div>
  );
}

function TaskLine({ title, done }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`flex h-3 w-3 shrink-0 items-center justify-center rounded-[3px] border ${
          done ? "border-[#BD7B24] bg-[#BD7B24] text-white" : "border-[#D4CDB9] bg-white"
        }`}
      >
        {done && <Check size={8} strokeWidth={3} />}
      </span>
      <span
        className={`truncate text-[9px] ${
          done ? "text-[#A79F8B] line-through" : "text-[#1F1D17]"
        }`}
      >
        {title}
      </span>
    </div>
  );
}

// -----------------------------------------------------------------------
// Hero and feature mockups
// -----------------------------------------------------------------------

function HeroMockup() {
  return (
    <div className="relative">
      <WindowChrome label={`${APP_NAME.toLowerCase()}.app`}>
        <div className="grid grid-cols-[96px_1fr] bg-[#F7F4EC]">
          <div className="space-y-1.5 border-r border-[#E6E1D3] p-3">
            {[
              { icon: CalendarCheck, label: "Study plans", active: true },
              { icon: NotebookPen, label: "Notes" },
              { icon: ClipboardCheck, label: "Quizzes" },
              { icon: TrendingUp, label: "Progress" },
            ].map((item) => (
              <div
                key={item.label}
                className={`flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[8px] leading-tight ${
                  item.active
                    ? "bg-white font-medium text-[#1F1D17] shadow-sm"
                    : "text-[#8A8473]"
                }`}
              >
                <item.icon size={10} className="shrink-0" />
                <span className="truncate">{item.label}</span>
              </div>
            ))}
          </div>

          <div className="space-y-3 p-4">
            <div>
              <div className="mb-1.5 flex items-baseline justify-between">
                <p className="text-[10px] font-semibold text-[#1F1D17]">DBMS exam plan</p>
                <p className="text-[9px] font-medium text-[#BD7B24]">62%</p>
              </div>
              <ProgressBar value={62} marker={55} />
            </div>

            <div className="space-y-2 rounded-xl border border-[#E6E1D3] bg-white p-3">
              <p className="text-[8px] font-semibold uppercase tracking-wide text-[#A79F8B]">Today</p>
              <TaskLine title="Revise normalization, 1NF to BCNF" done />
              <TaskLine title="Solve 10 JOIN problems" />
              <TaskLine title="Read transactions and ACID" />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-[#E1EBDD] bg-[#F3F8F1] px-2.5 py-1.5">
              <span className="flex items-center gap-1.5 text-[8px] font-medium text-[#496642]">
                <ClipboardCheck size={10} /> Quiz on Joins: 8 of 10
              </span>
              <TrendingUp size={10} className="text-[#5C7A52]" />
            </div>
          </div>
        </div>
      </WindowChrome>

      <div className="absolute -right-5 -top-5 hidden rotate-3 rounded-xl border border-[#E6E1D3] bg-white px-3 py-2 shadow-lg sm:block">
        <p className="flex items-center gap-1.5 text-[9px] font-semibold text-[#1F1D17]">
          <Flame size={12} className="text-[#BD7B24]" />
          5-day streak
        </p>
      </div>
    </div>
  );
}

function PlanMockup() {
  return (
    <WindowChrome label="Study plan">
      <div className="space-y-3 bg-[#F7F4EC] p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold text-[#1F1D17]">Learn React in 6 weeks</p>
            <p className="mt-0.5 text-[8px] text-[#A79F8B]">8 hours per week · made by AI, edited by you</p>
          </div>
          <span className="shrink-0 rounded-full border border-[#CFE3C8] bg-[#EEF6EA] px-2 py-0.5 text-[8px] font-semibold text-[#496642]">
            On track
          </span>
        </div>

        <ProgressBar value={58} marker={52} />

        <div className="space-y-2 rounded-xl border border-[#E6E1D3] bg-white p-3">
          <div className="flex items-center justify-between">
            <p className="text-[9px] font-semibold text-[#1F1D17]">Week 2: Hooks and state</p>
            <p className="text-[8px] text-[#A79F8B]">2 of 4</p>
          </div>
          <TaskLine title="Build a counter with useState" done />
          <TaskLine title="Practise useEffect with 3 small examples" done />
          <TaskLine title="Build a todo app with local state" />
          <TaskLine title="Quiz: hooks rules and pitfalls" />
        </div>
      </div>
    </WindowChrome>
  );
}

function ChatMockup() {
  return (
    <WindowChrome label="Sources">
      <div className="space-y-3 bg-[#F7F4EC] p-4">
        <div className="flex flex-wrap gap-1.5">
          {[
            { icon: FileText, label: "syllabus.pdf" },
            { icon: Link2, label: "nature.com/article" },
            { icon: Video, label: "youtube.com/watch" },
          ].map((chip) => (
            <span
              key={chip.label}
              className="flex items-center gap-1 rounded-full border border-[#E6E1D3] bg-white px-2.5 py-1 text-[9px] text-[#5F5A4D]"
            >
              <chip.icon size={10} className="text-[#BD7B24]" />
              {chip.label}
            </span>
          ))}
        </div>

        <div className="space-y-2 rounded-xl border border-[#E6E1D3] bg-white p-3">
          <p className="text-[9px] font-medium text-[#8A8473]">
            Explain the second point in simpler words
          </p>
          <div className="space-y-1.5">
            <div className="h-1.5 w-full rounded bg-[#EFEAD9]" />
            <div className="h-1.5 w-11/12 rounded bg-[#EFEAD9]" />
            <div className="h-1.5 w-4/6 rounded bg-[#EFEAD9]" />
          </div>
          <p className="flex items-center gap-2 pt-1 text-[8px] text-[#BD7B24]">
            <span className="rounded bg-[#F5F0E6] px-1.5 py-0.5">syllabus.pdf</span>
            <span className="rounded bg-[#F5F0E6] px-1.5 py-0.5">nature.com</span>
          </p>
        </div>
      </div>
    </WindowChrome>
  );
}

function NotesMockup() {
  const [active, setActive] = useState("Key concepts");

  return (
    <WindowChrome label="Lecture 12 notes">
      <div className="space-y-3 bg-[#F7F4EC] p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-11 shrink-0 items-center justify-center rounded-md bg-[#1F1D17] text-[#F3EFE4]">
            <Video size={12} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[9px] font-medium text-[#1F1D17]">
              Cellular Respiration, Lecture 12
            </p>
            <p className="text-[8px] text-[#A79F8B]">48 min video</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["Summary", "Key concepts", "Examples", "Flowcharts"].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setActive(option)}
              className={`rounded-full px-2.5 py-1 text-[8px] font-medium transition ${
                active === option
                  ? "bg-[#1F1D17] text-white"
                  : "bg-white text-[#8A8473] hover:text-[#1F1D17]"
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[#E6E1D3] bg-white p-3">
          <p className="text-[9px] font-semibold text-[#1F1D17]">1. Glycolysis</p>
          <div className="mt-1.5 space-y-1 pl-3">
            <div className="h-1.5 w-10/12 rounded bg-[#EFEAD9]" />
            <div className="h-1.5 w-8/12 rounded bg-[#EFEAD9]" />
          </div>
          <p className="mt-2 text-[9px] font-semibold text-[#1F1D17]">2. Krebs cycle</p>
          <div className="mt-1.5 space-y-1 pl-3">
            <div className="h-1.5 w-9/12 rounded bg-[#EFEAD9]" />
          </div>
        </div>

        <div className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#1F1D17] py-2 text-[9px] font-semibold text-white">
          <FileDown size={11} />
          Save as PDF
        </div>
      </div>
    </WindowChrome>
  );
}

function FlashcardMockup() {
  const [flipped, setFlipped] = useState(false);

  return (
    <WindowChrome label="Review: Biology 201">
      <div className="space-y-3 bg-[#F7F4EC] p-4">
        <button
          type="button"
          onClick={() => setFlipped((value) => !value)}
          className="group block w-full [perspective:1000px]"
          aria-label="Flip flashcard"
        >
          <div
            className="relative h-28 w-full rounded-xl transition-transform duration-500"
            style={{
              transformStyle: "preserve-3d",
              transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
            }}
          >
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[#E6E1D3] bg-white px-4 text-center"
              style={{ backfaceVisibility: "hidden" }}
            >
              <p className="text-[8px] font-medium uppercase text-[#A79F8B]">Question</p>
              <p className="text-[10px] font-medium text-[#1F1D17]">
                What triggers the Krebs cycle to begin?
              </p>
              <p className="text-[8px] text-[#BD7B24]">Tap to flip</p>
            </div>

            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[#E6E1D3] bg-[#1F1D17] px-4 text-center"
              style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
            >
              <p className="text-[8px] font-medium uppercase text-[#A79F8B]">Answer</p>
              <p className="text-[10px] font-medium text-[#F3EFE4]">
                Acetyl-CoA entering the mitochondrial matrix.
              </p>
            </div>
          </div>
        </button>

        <div className="flex items-center justify-between rounded-lg border border-[#E1EBDD] bg-[#F3F8F1] px-3 py-2">
          <span className="flex items-center gap-1.5 text-[8px] font-medium text-[#496642]">
            <TrendingUp size={10} />
            9 mastered
          </span>
          <span className="text-[8px] text-[#8FA089]">14 due today</span>
        </div>
      </div>
    </WindowChrome>
  );
}

function QuizMockup() {
  const options = [
    { letter: "A", text: "Mutual exclusion", state: "plain" },
    { letter: "B", text: "Hold and wait", state: "wrong" },
    { letter: "C", text: "Preemption of resources", state: "right" },
    { letter: "D", text: "Circular wait", state: "plain" },
  ];
  const styles = {
    plain: "border-[#E6E1D3] bg-white",
    wrong: "border-red-200 bg-red-50",
    right: "border-emerald-300 bg-emerald-50",
  };

  return (
    <WindowChrome label="Quiz: Operating Systems">
      <div className="space-y-3 bg-[#F7F4EC] p-4">
        <p className="text-[10px] font-semibold leading-snug text-[#1F1D17]">
          Which of these is NOT required for a deadlock to occur?
        </p>

        <div className="space-y-1.5">
          {options.map((option) => (
            <div
              key={option.letter}
              className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 ${styles[option.state]}`}
            >
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white text-[8px] font-semibold text-[#8A8473]">
                {option.letter}
              </span>
              <span className="flex-1 text-[9px] text-[#1F1D17]">{option.text}</span>
              {option.state === "right" && <Check size={11} className="text-emerald-600" />}
              {option.state === "wrong" && <X size={11} className="text-red-500" />}
            </div>
          ))}
        </div>

        <p className="text-[8px] leading-relaxed text-[#6F695B]">
          <span className="font-semibold text-[#1F1D17]">Why: </span>
          Deadlock needs no preemption. Letting the system take resources back breaks the cycle.
        </p>

        <div className="flex items-center justify-between rounded-lg border border-[#E6E1D3] bg-white px-3 py-2">
          <span className="text-[8px] font-medium text-[#8A8473]">Written answers are marked against a model answer</span>
          <span className="text-[10px] font-semibold text-[#1F1D17]">7/10</span>
        </div>
      </div>
    </WindowChrome>
  );
}

function ProgressMockup() {
  const plans = [
    ["DBMS exam plan", 62],
    ["Learn React in 6 weeks", 58],
    ["DSA revision", 30],
  ];

  return (
    <WindowChrome label="Your progress">
      <div className="space-y-2 bg-[#F7F4EC] p-4">
        {plans.map(([title, value]) => (
          <div key={title} className="rounded-xl border border-[#E6E1D3] bg-white p-3">
            <div className="mb-1.5 flex items-baseline justify-between">
              <p className="text-[10px] font-semibold text-[#1F1D17]">{title}</p>
              <p className="text-[9px] font-medium text-[#BD7B24]">{value}%</p>
            </div>
            <ProgressBar value={value} />
          </div>
        ))}
      </div>
    </WindowChrome>
  );
}

function FeatureRow({ dot, icon, kicker, title, body, mockup, last = false }) {
  return (
    <div className={`relative pl-9 sm:pl-12 ${last ? "" : "pb-16 sm:pb-20"}`}>
      <Reveal>
      <span
        className="absolute left-0 top-1.5 h-3 w-3 -translate-x-1/2 rounded-full ring-4 ring-[#F7F4EC] sm:left-0"
        style={{ backgroundColor: dot }}
      />

      <div className="grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
        <div>
          <div className="flex items-center gap-2.5">
            <IconTile icon={icon} tone="amber" />
            <span className="text-[10px] font-medium text-[#8A8473]">{kicker}</span>
          </div>

          <h3 className="mt-4 font-[Fraunces] text-2xl font-semibold leading-tight text-[#1F1D17] sm:text-[26px]">
            {title}
          </h3>

          <p className="mt-3 max-w-md text-sm leading-6 text-[#6F695B]">{body}</p>
        </div>

        <div className="max-w-md lg:max-w-none">{mockup}</div>
      </div>
      </Reveal>
    </div>
  );
}

// Fades content in the first time it scrolls into view
function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(() => !("IntersectionObserver" in window));

  useEffect(() => {
    if (shown) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setShown(true),
      { threshold: 0.12 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [shown]);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`h-full transition duration-700 motion-reduce:transition-none ${
        shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100"
      }`}
    >
      {children}
    </div>
  );
}

const DEMO = {
  question: "Which data structure does Breadth-First Search use?",
  options: ["Stack", "Queue", "Heap", "Hash table"],
  answer: 1,
  why: "BFS visits nodes level by level, so the first node discovered must be processed first.",
};

function TryQuiz() {
  const [picked, setPicked] = useState(null);
  const answered = picked !== null;

  return (
    <div className="rounded-3xl border border-[#E6E1D3] bg-white p-6 shadow-[0_20px_50px_rgba(31,29,23,0.1)] sm:p-8">
      <p className="text-sm font-semibold leading-6">{DEMO.question}</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {DEMO.options.map((option, i) => {
          const right = answered && i === DEMO.answer;
          const wrong = i === picked && i !== DEMO.answer;
          return (
            <button
              key={option}
              type="button"
              disabled={answered}
              onClick={() => setPicked(i)}
              className={`flex min-h-12 items-center justify-between rounded-xl border px-4 text-left text-xs font-medium transition ${
                right
                  ? "border-emerald-400 bg-emerald-50"
                  : wrong
                    ? "border-red-300 bg-red-50"
                    : "border-[#E6E1D3] hover:border-[#BD7B24] hover:bg-[#FBF7EE]"
              }`}
            >
              {option}
              {right && <Check size={14} className="text-emerald-600" />}
              {wrong && <X size={14} className="text-red-500" />}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {answered && (
          <div className="mt-4 rounded-xl bg-[#F7F4EC] p-4 text-xs leading-5 text-[#6F695B]">
            <p className="font-semibold text-[#1F1D17]">{picked === DEMO.answer ? "Correct!" : "Not quite."}</p>
            <p className="mt-1">{DEMO.why}</p>
            <button type="button" onClick={() => setPicked(null)} className="mt-2 font-semibold text-[#8C5A19] underline">
              Try again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const FAQ = [
  ["What can I add as a source?", "PDF, DOCX and TXT files, webpage links and YouTube URLs."],
  ["Do I need a document to practise?", "No. Quizzes and flashcards can also be made from any subject and topic you type."],
  ["Can I change the study plan?", "Yes. Rename it, edit or move tasks, change due dates and tick them off."],
  ["Are AI answers always right?", "No. AI can make mistakes, so check important facts against your source."],
];

// -----------------------------------------------------------------------
// Page
// -----------------------------------------------------------------------

const LOOP = [
  { icon: CalendarCheck, title: "Plan", text: "Set a goal and get a week-by-week plan you can edit." },
  { icon: MessageSquare, title: "Study", text: "Chat with your sources, then turn them into notes and flashcards." },
  { icon: ClipboardCheck, title: "Practise", text: "Take quizzes and get your answers scored with feedback." },
  { icon: TrendingUp, title: "Track", text: "See plan progress, your streak and your weak spot." },
];

const EXTRAS = [
  {
    icon: FolderKanban,
    title: "A library, not a pile of tabs",
    text: "Keep PDFs, DOCX and TXT files, webpages and YouTube videos together, sorted into folders.",
  },
  {
    icon: Search,
    title: "Search by meaning",
    text: "Find the passage that answers your question in a document, by meaning as well as by exact words.",
  },
  {
    icon: ShieldCheck,
    title: "Answers that show their source",
    text: "Chat answers are grounded in what you uploaded, so you can check them against it.",
  },
];

function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F4EC] text-[#1F1D17]">
      <style>{`
        html { scroll-behavior: smooth; }
        @keyframes heroFloat { 50% { transform: translateY(-10px); } }
        @keyframes heroGlow { 50% { transform: scale(1.15); } }
        .hero-float { animation: heroFloat 6s ease-in-out infinite; }
        .hero-glow { animation: heroGlow 9s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
          .hero-float, .hero-glow { animation: none; }
        }
      `}</style>

      {/* Nav */}
      <nav
        className={`sticky top-0 z-40 flex items-center justify-between border-b px-5 py-4 backdrop-blur transition-colors sm:px-10 ${
          scrolled ? "border-[#E6E1D3] bg-[#F7F4EC]/90" : "border-transparent bg-transparent"
        }`}
      >
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1F1D17] text-[#E3B368]">
            <Sparkles size={17} />
          </div>

          <div>
            <p className="font-[Fraunces] text-base leading-none">{APP_NAME}</p>
            <p className="mt-1 text-[9px] text-[#8A8473]">{APP_TAGLINE}</p>
          </div>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <a
            href="#features"
            className="hidden rounded-lg px-3 py-2 text-xs font-medium text-[#75705F] transition hover:bg-white hover:text-[#1F1D17] sm:inline-block"
          >
            Features
          </a>

          <Link
            to="/login"
            className="rounded-lg px-3 py-2 text-xs font-medium text-[#75705F] transition hover:bg-white hover:text-[#1F1D17]"
          >
            Login
          </Link>

          <Link
            to="/signup"
            className="flex items-center gap-1.5 rounded-lg bg-[#1F1D17] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3A362C]"
          >
            Get started
            <ArrowRight size={13} />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative mx-3 overflow-hidden rounded-[32px] bg-[#1A1813] px-5 pb-16 pt-14 text-white sm:mx-6 sm:px-10 sm:pt-20">
        <div aria-hidden="true" className="hero-glow absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#BD7B24]/35 blur-3xl" />
        <div aria-hidden="true" className="hero-glow absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-[#5C7A52]/30 blur-3xl" />

        <div className="relative mx-auto max-w-6xl">
          <div className="grid items-center gap-14 lg:grid-cols-[1fr_0.9fr]">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-medium text-[#E8E2D2]">
                <Sparkles size={12} className="text-[#BD7B24]" />
                Plan, study, practise and track, all in one place
              </div>

              <h1 className="max-w-xl font-[Fraunces] text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl">
                Plan it. Study it.{" "}
                <span className="inline-block bg-gradient-to-r from-[#F6D595] to-[#D98A2B] bg-clip-text text-transparent">Prove it.</span>
              </h1>

              <p className="mt-6 max-w-lg text-sm leading-7 text-[#C9C3B4] sm:text-base">
                {APP_NAME} reads your PDFs, webpages and YouTube videos so you can chat with them and turn them into
                notes and flashcards. It builds a study plan around your goal, quizzes you with real feedback, and
                shows you what is improving.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/signup"
                  className="flex items-center gap-2 rounded-lg bg-[#E3B368] px-5 py-3 text-xs font-semibold text-[#1F1D17] transition hover:-translate-y-0.5 hover:bg-[#F0C780]"
                >
                  Start learning
                  <ArrowRight size={14} />
                </Link>

                <a
                  href="#features"
                  className="rounded-lg border border-white/25 px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10"
                >
                  See how it works
                </a>
              </div>

              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-[10px] text-[#A79F8B]">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck size={13} />
                  Private workspace
                </span>

                <span className="flex items-center gap-1.5">
                  <Search size={13} />
                  Source-grounded answers
                </span>

                <span className="flex items-center gap-1.5">
                  <ClipboardCheck size={13} />
                  Scored quizzes with feedback
                </span>
              </div>
            </div>

            <div className="hero-float text-[#1F1D17]">
              <HeroMockup />
            </div>
          </div>
        </div>
      </section>

      {/* The loop */}
      <section className="border-t border-[#E6E1D3] px-5 py-16 sm:px-10">
        <div className="mx-auto max-w-6xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#BD7B24]">How it works</p>
          <h2 className="mt-2 max-w-xl font-[Fraunces] text-2xl font-semibold sm:text-3xl">
            One loop, from the first page to exam day.
          </h2>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LOOP.map((step, index) => (
              <Reveal key={step.title} delay={index * 120}>
              <div className="h-full rounded-2xl border border-[#E6E1D3] bg-white p-5 transition hover:-translate-y-1 hover:border-[#BD7B24] hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <IconTile icon={step.icon} />
                  <span className="font-[Fraunces] text-2xl font-semibold text-[#E6E1D3]">{index + 1}</span>
                </div>
                <h3 className="mt-4 text-sm font-semibold text-[#1F1D17]">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-5 text-[#8A8473]">{step.text}</p>
              </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-[#E6E1D3] bg-white">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-10 sm:py-24">
          <div className="max-w-xl">
            <h2 className="font-[Fraunces] text-2xl font-semibold sm:text-3xl">
              Everything you need to learn something properly.
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#8A8473]">
              Each part picks up where the last one left off. Decide what to learn, study it from your own material,
              test yourself, and watch the numbers move.
            </p>
          </div>

          <div className="relative mt-16 before:absolute before:bottom-0 before:left-0 before:top-1.5 before:w-px before:bg-[#E6E1D3] sm:before:block">
            <FeatureRow
              dot="#BD7B24"
              icon={CalendarCheck}
              kicker="Study plans"
              title="Tell us your goal. Get a plan you can change."
              body="Say what you want to achieve, how many weeks you have and how many hours you can study. The AI builds a week-by-week plan with specific tasks and due dates, from your goal or from your own syllabus. Then edit anything, tick tasks off, and see whether you are on track."
              mockup={<PlanMockup />}
            />

            <FeatureRow
              dot="#BD7B24"
              icon={MessageSquare}
              kicker="Sources and chat"
              title="Ask your sources anything"
              body="Add PDFs, DOCX and TXT files, paste a webpage link, or drop in a YouTube URL. Open any one of them, ask follow-up questions and get answers grounded in what you gave it."
              mockup={<ChatMockup />}
            />

            <FeatureRow
              dot="#BD7B24"
              icon={NotebookPen}
              kicker="Notes from video"
              title="Turn long videos into notes you will actually read"
              body="Generate structured notes straight from a YouTube video. Choose the level of detail and the sections you want, such as key concepts, examples and flowcharts, then save the result as a PDF for offline study."
              mockup={<NotesMockup />}
            />

            <FeatureRow
              dot="#5C7A52"
              icon={Layers3}
              kicker="Flashcards"
              title="Practise until it sticks"
              body="Turn your documents, or any topic, into flashcards automatically. Cards you miss come back sooner and cards you know come back later, so your time goes where it is needed."
              mockup={<FlashcardMockup />}
            />

            <FeatureRow
              dot="#BD7B24"
              icon={ClipboardCheck}
              kicker="Quizzes"
              title="Test yourself, then see exactly what you missed"
              body="Use your own documents or any topic, pick a level, then choose multiple choice, written answers or a mix. Multiple choice is checked instantly. Written answers are marked against a model answer, with feedback on what you covered and what you left out."
              mockup={<QuizMockup />}
            />

            <FeatureRow
              dot="#5C7A52"
              icon={TrendingUp}
              kicker="Progress"
              title="Know what is working"
              body="See how far you are in every study plan, what is overdue and what comes next. Your dashboard keeps your streak and weak spot in view."
              mockup={<ProgressMockup />}
              last
            />
          </div>

          <div className="mt-20 grid gap-4 border-t border-[#E6E1D3] pt-12 sm:grid-cols-3">
            {EXTRAS.map((extra) => (
              <div key={extra.title} className="rounded-2xl bg-[#F7F4EC] p-5">
                <IconTile icon={extra.icon} />
                <h3 className="mt-4 text-sm font-semibold text-[#1F1D17]">{extra.title}</h3>
                <p className="mt-1.5 text-xs leading-5 text-[#8A8473]">{extra.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Try it */}
      <section className="px-5 py-20 sm:px-10">
        <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#BD7B24]">Try it now</p>
            <h2 className="mt-2 font-[Fraunces] text-2xl font-semibold sm:text-3xl">Test yourself in one click.</h2>
            <p className="mt-3 text-sm leading-6 text-[#6F695B]">A sample question, with the kind of instant explanation you get in a quiz.</p>
          </div>
          <Reveal>
            <TryQuiz />
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-[#E6E1D3] px-5 py-16 sm:px-10">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-[Fraunces] text-2xl font-semibold sm:text-3xl">Questions</h2>
          <div className="mt-6 space-y-3">
            {FAQ.map(([question, answer]) => (
              <details key={question} className="rounded-xl border border-[#E6E1D3] bg-white px-5 py-4">
                <summary className="cursor-pointer text-sm font-semibold">{question}</summary>
                <p className="mt-2 text-xs leading-6 text-[#6F695B]">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 py-20 sm:px-10">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl bg-[#1F1D17]">
          <div className="grid items-center gap-8 px-6 py-12 sm:px-12 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="flex items-center gap-2 text-[10px] font-medium text-[#E3B368]">
                <Quote size={12} />
                Less guessing, more learning
              </p>

              <h2 className="mt-3 max-w-md font-[Fraunces] text-2xl font-semibold text-[#F3EFE4] sm:text-3xl">
                Your next study session starts with one plan.
              </h2>

              <p className="mt-3 max-w-md text-xs leading-6 text-[#F3EFE4]/60">
                Set a goal, add your material, and {APP_NAME} takes it from there.
              </p>
            </div>

            <Link
              to="/signup"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#E3B368] px-5 py-3 text-xs font-semibold text-[#1F1D17] transition hover:bg-[#E9C07E]"
            >
              Create your workspace
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E6E1D3] px-5 py-6 sm:px-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="font-[Fraunces] text-sm">{APP_NAME}</p>

          <p className="text-[9px] text-[#8A8473]">Plan, study, practise and track your learning</p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;