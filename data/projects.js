// Every project. Keep the words short and plain (8th-grade level).
//
// kind:        one or two words: what it is
// description: one line: what it is (shown on Home cards)
// problem:     the problem, in one sentence
// why:         why you built it, in one or two sentences
// media:       a UI screenshot or GIF only (no images with words on them)
// screenshots: [{ src, caption }] shown on the Work page; click opens full size
// github / app / website / store / paper: "" hides that link
// frame:       home card style: "phone" | "mac-seq" | "mac" (top 3 only)
// bg:          home card gradient
// short:       not shown (kept for alt text / future use; DESIGN.md: no taglines)
// kind, year, stack: not shown on the site; kept as data for sorting and reference
// experiment:  true = show on Home under "Selected work"
window.PROJECTS = [
  {
    title: "Guess the Password",
    year: "2026",
    kind: "Android game",
    description: "A puzzle game: crack passwords from clues.",
    problem: "People share a lot online and don't see how it gives their passwords away.",
    why: "I wanted a fun way to show that. A game sticks better than a warning.",
    stack: ["React 19", "TypeScript", "Vite", "Tailwind CSS", "Framer Motion", "Capacitor"],
    github: "",
    app: "https://www.guessthepassword.online/",
    store: "https://play.google.com/store/apps/details?id=com.noat.guessthepassword",
    website: "",
    frame: "phone",
    bg: "linear-gradient(160deg, #0f3b27, #0a1a13)",
    short: "Crack passwords from clues.",
    media: "assets/projects/ui/guess-the-password.gif",
    screenshots: [
      { src: "assets/projects/ui/guess-the-password.gif", caption: "Reading clues and guessing the password." }
    ],
    experiment: true
  },
  {
    title: "Thoughtcrumbs",
    year: "2026",
    kind: "Web app (PWA)",
    description: "A focus timer and a thought journal in one place.",
    problem: "I wanted my own pomodoro timer and one place to jot down thoughts while I work.",
    why: "I like interstitial journaling: a quick note between tasks. No tool did both in one place, so I built it. It comes with Focus Pill, a small timer that floats on my Mac screen.",
    stack: ["JavaScript", "IndexedDB", "Service worker", "Swift (Focus Pill)"],
    github: "https://github.com/Athulya-cloud/thoughtcrumbs",
    app: "https://athulya-cloud.github.io/thoughtcrumbs/",
    store: "",
    website: "",
    media: "assets/projects/ui/thoughtcrumbs.gif",
    frame: "mac-seq",
    bg: "linear-gradient(160deg, #1d2b4f, #0f1424)",
    short: "Focus timer + thought journal.",
    thumb: "assets/projects/ui/thoughtcrumbs-ui.png",   // still frame, used where a video can't play
    screenshots: [
      { src: "assets/projects/ui/thoughtcrumbs.gif", caption: "Thoughtcrumbs: today's tasks, notes and calendar." },
      { src: "assets/projects/ui/thoughtcrumbs.mp4", poster: "assets/projects/ui/thoughtcrumbs-poster.jpg", caption: "Focus Pill and Thoughtcrumbs in use." },
      { src: "assets/projects/ui/pill-focus.png", caption: "Focus Pill: one task, one timer." },
      { src: "assets/projects/ui/pill-review.png", caption: "When time is up, it asks what got done." },
      { src: "assets/projects/ui/pill-break.png", caption: "Break time." },
      { src: "assets/projects/ui/pill-notes.png", caption: "Today's sessions and notes." }
    ],
    experiment: true
  },
  {
    title: "Rest in Pixels",
    year: "2026",
    kind: "macOS utility",
    description: "A Mac app that makes you rest your eyes.",
    problem: "I look at screens all day and forget to rest my eyes. Reminders were easy to ignore.",
    why: "I made a break that fills the screen, so you actually take it.",
    stack: ["Swift", "Cocoa", "launchd"],
    github: "https://github.com/Athulya-cloud/rest-in-pixels",
    app: "",
    store: "",
    website: "",
    frame: "mac",
    bg: "linear-gradient(160deg, #0d3a40, #081a1d)",
    short: "Makes you rest your eyes.",
    media: "assets/projects/ui/rest-in-pixels.gif",
    screenshots: [
      { src: "assets/projects/ui/rest-in-pixels.gif", caption: "The break screen." }
    ],
    experiment: true
  },
  {
    title: "RAG Health Chatbot",
    year: "2026",
    kind: "AI agent",
    description: "A chatbot that answers doctors' questions from patient records.",
    problem: "Doctors lose time digging through patient records for one answer.",
    why: "I wanted to see if AI could find the right record and keep the answer short.",
    stack: ["Python", "Azure AI Foundry", "TiDB", "MCP", "Streamlit"],
    github: "https://github.com/Athulya-cloud/health-chatbot-rag-mcp",
    app: "",
    store: "",
    website: "",
    media: "",
    screenshots: [],
    experiment: false
  },
  {
    title: "Microservices Monitoring",
    year: "2025",
    kind: "Observability",
    description: "One dashboard to check if your services are healthy.",
    problem: "When a service breaks, teams often find out late.",
    why: "I wanted one simple place to see the health of every service.",
    stack: ["Python", "FastAPI", "PostgreSQL", "Streamlit", "Docker"],
    github: "https://github.com/Athulya-cloud/micro-monitoring-mvp",
    app: "",
    store: "",
    website: "",
    media: "",
    screenshots: [],
    experiment: false
  },
  {
    title: "Brain Tumor Classification",
    year: "2024",
    kind: "Deep learning",
    description: "A model that finds brain tumors in MRI scans.",
    problem: "Reading MRI scans takes time and an expert eye.",
    why: "I wanted to see how well a computer could help spot tumors. It reached 96% accuracy, and the research was published.",
    stack: ["Python", "CNN", "Deep learning"],
    github: "https://github.com/Athulya-cloud/brain_tumor_classification",
    app: "",
    store: "",
    website: "",
    paper: "https://www.igi-global.com/chapter/cnn-based-approach-for-brain-tumor-detection-and-severity-prediction/368926",
    media: "",
    screenshots: [],
    experiment: false
  }
];

// Short intro under the "Work" heading. Your words.
window.WORK_INTRO = "";
