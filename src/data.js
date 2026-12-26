export const profile = {
  name: "Muhammed Risin P",
  title: "Software Developer",
  photo_url: "",
  location: "Kozhikode, Kerala, India",
  email: "mail.risin@gmail.com",
  github: "https://github.com/Rizin4",
  linkedin: "https://linkedin.com/in/muhammedrisin",
  about:
    "I'm a software developer at Tata Consultancy Services. My work so far covers APIs, automation, web applications, cloud services, real-time systems and AI-assisted products. I care more about choosing the right tool and understanding the whole system than about sticking to one stack. I'm early in my career, and I learn fastest by shipping.",
  stats: [
    ["1+", "Year of experience"],
    ["5+", "Projects"],
    ["8.0", "B.Tech CGPA"],
  ],
};
export const skillGroups = {
  Languages: ["Python", "Java", "JavaScript", "HTML", "CSS"],
  Frameworks: ["Flask", "Django", "Spring Boot", "React", "Tailwind"],
  Backend: ["REST API Design", "Spring Security", "JPA / Hibernate"],
  Databases: ["MySQL", "PostgreSQL", "H2"],
  DevOps: ["Docker", "Git"],
  Design: ["Figma"],
  "Cloud & Tools": ["Supabase", "Vercel", "Maven"],
  Practices: ["Agile", "Unit Testing", "Microservices"],
};
export const experience = [
  {
    company: "Tata Consultancy Services",
    role: "Assistant System Engineer",
    duration: "June 2025 to present",
    location: "Chennai, India",
    bullets: [
      "Develop and maintain end-to-end Python applications for internal and client projects, collaborating within cross-functional Agile teams through sprints, standups, and code reviews.",
      "Contribute to a full-stack application for a US client, building UI components, supporting integration, and designing Selenium automation scripts to extract and populate data across the client's systems.",
      "Build and maintain RESTful APIs using Python and Flask, integrated into larger service-oriented systems.",
    ],
  },
  {
    company: "Futura Labs",
    role: "Frontend Developer Intern",
    duration: "May to June 2023",
    location: "Kozhikode, Kerala",
    bullets: [
      "Developed frontend interfaces using React as part of the engineering team",
      "Gained hands-on exposure to professional workflows and production-level coding standards",
    ],
  },
];
export const certifications = [
  { name: "Google AI Essentials", issuer: "Google" },
  { name: "Python (Basics)", issuer: "HackerRank" },
];
export const projects = [
  {
    name: "DropCode",
    subtitle: "P2P File Sharing App",
    language: "Python",
    type: "Web App",
    stack: ["Python", "Flask", "Supabase", "Vercel"],
    github: "https://github.com/Rizin4/p2p-file-sharing",
    live_url: "https://dropcode-sharing.vercel.app/",
    description:
      "Upload a file, get a 6-digit pickup code, no login required. Cloud storage and automatic cleanup, fully deployed.",
  },
  {
    name: "FinPulse",
    subtitle: "Loan Processing System",
    language: "Java",
    type: "Distributed System",
    stack: ["Java", "Spring Boot", "Security", "Microservices"],
    github: "https://github.com/Rizin4/Loan-Processing-System-backend",
    live_url: "",
    description:
      "Production-style loan backend split into six Spring Boot services: API gateway, service discovery, auth, customer, loan and notification.",
  },
  {
    name: "Next Set",
    subtitle: "Workout Tracker for Android",
    language: "TypeScript",
    type: "Mobile App",
    stack: ["TypeScript", "React", "Capacitor", "IndexedDB"],
    // The repository is private, so there is no link to show.
    github: "",
    live_url: "",
    description:
      "Works out the weight and reps to aim for next from your last session. It runs offline with no account, keeps all data on the phone, and sounds the rest timer even when the screen is locked.",
  },
  {
    name: "ChatterBox",
    subtitle: "Real-Time Chat Backend",
    language: "Java",
    type: "Real-time System",
    stack: ["Java", "Spring Boot", "WebSocket", "Docker"],
    github: "https://github.com/Rizin4/chatterbox-backend",
    live_url: "",
    description:
      "Dockerized real-time messaging backend using STOMP, JPA persistence, and PostgreSQL.",
  },
  {
    name: "Dr.Assist",
    subtitle: "AI Healthcare Chatbot",
    language: "Python",
    type: "AI Product",
    stack: ["Python", "Django", "React"],
    github: "https://github.com/Rizin4/Dr.Assist",
    live_url: "",
    description:
      "Conversational patient intake that generates structured clinical case reports with a Django API and React UI.",
  },
  {
    name: "Food Order",
    subtitle: "REST API Backend",
    language: "Java",
    type: "Backend API",
    stack: ["Java", "Spring Boot", "Maven"],
    github: "https://github.com/Rizin4/Food-Order-backend",
    live_url: "",
    description:
      "Clean backend for menu management, order handling, and service-layer business logic.",
  },
];
export const posts = [
  {
    id: 1,
    title: "What building real software taught me",
    slug: "building-real-software",
    excerpt:
      "Moving from tutorials to deployed systems changes the questions you ask.",
    tags: ["Engineering", "Learning"],
    published_at: "2026-01-18",
    content:
      "## Shipping changes everything\n\nA deployed project makes architecture tangible. Reliability, cleanup jobs, security and feedback stop being abstract ideas.\n\n```python\ndef build_for_reality(idea):\n    return ship(learn(iterate(idea)))\n```\n\nThe most useful habit I have built is finishing small systems end to end.",
  },
];
