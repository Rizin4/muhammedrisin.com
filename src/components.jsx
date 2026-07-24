import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { NavLink, Link } from "react-router-dom";
import {
  Github,
  Linkedin,
  Sun,
  Moon,
  Menu,
  X,
  ArrowUpRight,
  Code2,
} from "lucide-react";

const baseLinks = [
  ["/", "Home"],
  ["/skills", "Skills"],
  ["/experience", "Experience"],
  ["/projects", "Projects"],
  ["/certifications", "Certifications"],
  ["/resume", "Resume"],
  ["/blog", "Blog"],
  ["/contact", "Contact"],
];

const linkBase =
  "rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-white/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white";

export function Navbar({
  resumeEnabled = true,
  certificationsEnabled = true,
  blogEnabled = true,
}) {
  const links = baseLinks.filter(
    ([to]) =>
      (to !== "/resume" || resumeEnabled) &&
      (to !== "/certifications" || certificationsEnabled) &&
      (to !== "/blog" || blogEnabled),
  );
  const [dark, setDark] = useState(() => {
      if (typeof window === "undefined") return false;
      const stored = localStorage.getItem("theme");
      if (stored) return stored === "dark";
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }),
    [open, setOpen] = useState(false),
    [visible, setVisible] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    let y = 0;
    const fn = () => {
      setVisible(scrollY < y || scrollY < 80);
      y = scrollY;
    };
    addEventListener("scroll", fn);
    return () => removeEventListener("scroll", fn);
  }, []);

  return (
    <motion.header
      animate={{ y: visible ? 0 : -100 }}
      className="fixed inset-x-4 top-3 z-40 mx-auto flex h-16 max-w-6xl items-center rounded-2xl border border-slate-200/70 bg-white/70 px-4 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-slate-800/70 dark:bg-slate-900/70 sm:inset-x-8"
    >
      <div className="flex flex-1 items-center justify-between gap-3">
        <Link to="/" className="shrink-0 text-xl font-black tracking-[-0.04em] text-slate-900 dark:text-white">
          Risin<span className="text-sky-500">.</span>
        </Link>

        <nav className="hidden flex-1 items-center justify-end gap-1 md:flex">
          {links.map(([to, n]) => (
            <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `${linkBase} ${isActive ? "bg-white/80 text-slate-900 shadow-sm dark:bg-slate-800/80 dark:text-white" : ""}`}>
              {n}
            </NavLink>
          ))}
        </nav>

        <div className="relative z-10 flex shrink-0 items-center gap-2">
          <button
            aria-label="Toggle theme"
            className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full border border-slate-200 bg-white/80 text-slate-700 transition hover:border-sky-400 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            aria-label="Open navigation"
            className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full border border-slate-200 bg-white/80 text-slate-700 transition hover:border-sky-400 hover:text-sky-600 md:hidden dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="absolute left-0 right-0 top-[calc(100%+0.6rem)] flex flex-col rounded-2xl border border-slate-200/80 bg-white/90 p-3 shadow-2xl backdrop-blur dark:border-slate-700/70 dark:bg-slate-900/90 md:hidden"
          >
            {links.map(([to, n]) => (
              <NavLink
                onClick={() => setOpen(false)}
                key={to}
                to={to}
                className={({ isActive }) => `rounded-xl px-3 py-3 text-sm font-medium ${isActive ? "bg-sky-500/10 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300" : "text-slate-700 dark:text-slate-300"}`}
              >
                {n}
              </NavLink>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

export function Background() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute right-[-8%] top-[-20%] h-[40vw] w-[40vw] rounded-full bg-sky-500/20 blur-[120px]" />
      <div className="absolute bottom-[-20%] left-[-10%] h-[44vw] w-[44vw] rounded-full bg-violet-500/20 blur-[120px]" />
      <div className="absolute left-[40%] top-[35%] h-[24vw] w-[24vw] rounded-full bg-teal-400/20 blur-[120px]" />
      <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(148,163,184,0.25)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.25)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
    </div>
  );
}

export function Layout({
  children,
  resumeEnabled,
  certificationsEnabled,
  blogEnabled,
}) {
  return (
    <>
      <Background />
      <Navbar
        resumeEnabled={resumeEnabled}
        certificationsEnabled={certificationsEnabled}
        blogEnabled={blogEnabled}
      />
      <main className="min-h-[90vh]">{children}</main>
      <footer className="mx-auto flex max-w-6xl flex-col gap-5 border-t border-slate-200/70 px-6 py-8 text-center text-xs text-slate-500 dark:border-slate-800/70 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:text-left">
        <p>Built with curiosity, care, and a habit of learning by doing.</p>
        <div className="flex justify-center gap-4 sm:justify-end">
          <a aria-label="GitHub" href="https://github.com/Rizin4" className="transition hover:text-sky-600">
            <Github className="h-4 w-4" />
          </a>
          <a aria-label="LinkedIn" href="https://linkedin.com/in/muhammedrisin" className="transition hover:text-sky-600">
            <Linkedin className="h-4 w-4" />
          </a>
        </div>
      </footer>
    </>
  );
}

export function Page({ eyebrow, title, lead, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="mx-auto min-h-[90vh] max-w-6xl px-5 py-28 sm:px-8 lg:px-10"
    >
      <header className="mb-12 max-w-3xl">
        <small className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-sky-600">{eyebrow}</small>
        <h1 className="mt-3 text-4xl font-black tracking-[-0.04em] text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {lead && <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-400">{lead}</p>}
      </header>
      {children}
    </motion.div>
  );
}

export function Reveal({ children, className = "", delay = 0 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ delay, duration: 0.55 }}
    >
      {children}
    </motion.div>
  );
}

export function Card({ children, className = "" }) {
  return (
    <motion.article
      whileHover={{ y: -5 }}
      className={`flex h-full flex-col rounded-3xl border border-slate-200/80 bg-white/75 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-slate-800/70 dark:bg-slate-900/70 ${className}`}
    >
      {children}
    </motion.article>
  );
}

export function Tags({ items }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {items.map((x) => (
        <span key={x} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[0.7rem] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
          {x}
        </span>
      ))}
    </div>
  );
}

export function ProjectCard({ p, onClick }) {
  const stack = p.stack_json || p.stack || [];

  return (
    <Card className="project relative flex min-h-[340px] flex-col">
      <button className="absolute inset-0 cursor-pointer" onClick={onClick} aria-label={`View ${p.name}`} />
      <div className="mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-sky-500/10 text-sky-600">
        <Code2 className="h-5 w-5" />
      </div>
      <small className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-sky-600">
        {p.type || p.project_type || "Software Project"}
      </small>
      <h2 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-slate-900 dark:text-white">{p.name}</h2>
      <h3 className="mt-1 text-sm text-slate-500 dark:text-slate-400">{p.subtitle}</h3>
      <p className="mt-4 flex-1 text-sm leading-7 text-slate-600 dark:text-slate-400">{p.description}</p>
      <Tags items={stack} />
      <div className="relative z-10 mt-5 flex flex-wrap items-center gap-4">
        <a className="inline-flex items-center gap-2 text-sm font-semibold text-sky-600" href={p.github_url || p.github} target="_blank" rel="noreferrer">
          Source <Github className="h-4 w-4" />
        </a>
        {p.live_url && (
          <a className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600" href={p.live_url} target="_blank" rel="noreferrer">
            Live project <ArrowUpRight className="h-4 w-4" />
          </a>
        )}
      </div>
    </Card>
  );
}
