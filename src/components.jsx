import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { ProjectVisual } from "./diagrams";

const baseLinks = [
  ["/projects", "Projects"],
  ["/experience", "Experience"],
  ["/skills", "Skills"],
  ["/certifications", "Certifications"],
  ["/resume", "Resume"],
  ["/blog", "Blog"],
  ["/contact", "Contact"],
];

const iconButton =
  "grid h-10 w-10 place-items-center rounded-lg text-soft transition-colors duration-150 hover:bg-raised hover:text-ink";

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
  // index.html sets the class before first paint, so read it from there.
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-page">
      <div className="shell flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 text-lg font-semibold">
          <svg viewBox="0 0 24 16" className="h-4 w-6 text-signal" aria-hidden="true">
            <path
              fill="currentColor"
              d="M2 0h20a2 2 0 0 1 2 2v3.5a2.5 2.5 0 0 0 0 5V14a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-3.500a2.500 2.500 0 0 0 0-5V2a2 2 0 0 1 2-2z"
            />
          </svg>
          Risin
        </Link>
        <div className="flex items-center gap-1">
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {links.map(([to, name]) => (
              <NavLink key={to} to={to} className="nav-link">
                {name}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            aria-label={dark ? "Use light theme" : "Use dark theme"}
            className={iconButton}
            onClick={toggleTheme}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className={`${iconButton} lg:hidden`}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="enter absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-auto border-b border-line bg-page px-4 py-3 lg:hidden"
        >
          {links.map(([to, name]) => (
            <NavLink key={to} to={to} className="nav-link !h-11 !text-base">
              {name}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

export function External({ href, children, className = "text-link" }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children} <ArrowUpRight aria-hidden="true" />
    </a>
  );
}

export function Layout({ children, person, ...settings }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navbar {...settings} />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <footer className="border-t border-line">
        <div className="shell flex flex-col gap-4 py-8 text-sm text-soft sm:flex-row sm:items-center sm:justify-between">
          <p>{[person.name, person.location].filter(Boolean).join(", ")}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {person.email && (
              <a className="text-link" href={`mailto:${person.email}`}>
                Email
              </a>
            )}
            {person.github && <External href={person.github}>GitHub</External>}
            {person.linkedin && (
              <External href={person.linkedin}>LinkedIn</External>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

export function Page({ title, lead, action, children }) {
  return (
    <div className="shell enter pb-24 pt-12 sm:pt-20">
      <header className="mb-12 flex flex-col gap-6 sm:mb-16 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="display text-4xl sm:text-5xl">{title}</h1>
          {lead && <p className="mt-4 text-lg leading-7 text-soft">{lead}</p>}
        </div>
        {action}
      </header>
      {children}
    </div>
  );
}

/** What to show in place of content that is loading, missing or unavailable. */
export function ContentStatus({ status, empty }) {
  const text = {
    loading: "Loading",
    error: "This part could not be loaded. Please try again in a moment.",
    ready: empty,
  }[status];
  return (
    <p role="status" className="text-soft">
      {text}
    </p>
  );
}

export function Card({ children, className = "" }) {
  return (
    <div className={`rounded-xl border border-line bg-card p-6 ${className}`}>
      {children}
    </div>
  );
}

/** One project. `wide` puts the drawing beside the text instead of above it. */
export function Project({ p, wide = false, as: Heading = "h2" }) {
  const stack = p.stack_json || [];
  return (
    <article
      className={
        wide
          ? "grid gap-6 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-16"
          : "flex flex-col gap-6"
      }
    >
      <div className={wide ? "order-2 lg:order-1" : "order-2"}>
        <Heading className="display text-2xl sm:text-[28px]">{p.name}</Heading>
        <p className="mt-1 text-soft">{p.subtitle}</p>
        <p className="mt-4 max-w-prose leading-7">{p.description}</p>
        <p className="mt-4 font-mono text-[13px] leading-6 text-muted">
          {stack.join(", ")}
        </p>
        <div className="mt-5 flex flex-wrap gap-6">
          {p.live_url && <External href={p.live_url}>Open the app</External>}
          {p.github_url && <External href={p.github_url}>Source code</External>}
        </div>
      </div>
      <div className={wide ? "order-1 lg:order-2" : "order-1"}>
        <ProjectVisual project={p} />
      </div>
    </article>
  );
}
