import { useEffect, useState } from "react";
import {
  Routes,
  Route,
  useLocation,
  Link,
  useParams,
  Navigate,
} from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  X,
  Award,
} from "lucide-react";
import { Layout, Page, Reveal, Card, Tags, ProjectCard } from "./components";
import {
  profile,
  skillGroups,
  experience,
  projects,
  posts as seedPosts,
} from "./data";
import Admin from "./admin";
import { supabase, configured, getRows } from "./lib/supabase";
const meta = (title, description) => (
  <Helmet>
    <title>{title} | Muhammed Risin P</title>
    <meta name="description" content={description} />
  </Helmet>
);
const TYPEWRITER_WORDS = [
  "Software Developer",
  "Curious Technologist",
  "Product Builder",
  "Problem Solver",
];
const DEFAULT_SITE_SETTINGS = {
  resume_enabled: true,
  certifications_enabled: true,
  blog_enabled: true,
};
function Typewriter() {
  const [i, setI] = useState(0),
    [text, setText] = useState("");
  useEffect(() => {
    const w = TYPEWRITER_WORDS[i];
    if (text.length < w.length) {
      const t = setTimeout(() => setText(w.slice(0, text.length + 1)), 65);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setText("");
      setI((i + 1) % TYPEWRITER_WORDS.length);
    }, 1500);
    return () => clearTimeout(t);
  }, [text, i]);
  return (
    <span className="mt-5 block text-lg font-semibold text-sky-600 sm:text-xl">
      {text}
      <b>|</b>
    </span>
  );
}
function Home() {
  const [person, setPerson] = useState(profile);
  useEffect(() => {
    if (configured)
      supabase
        .from("profile")
        .select("*")
        .limit(1)
        .maybeSingle()
        .then(({ data }) => {
          if (data)
            setPerson({
              ...profile,
              ...data,
              stats: data.stats_json || profile.stats,
            });
        });
  }, []);
  return (
    <>
      {meta(
        "Software Developer",
        "Portfolio of Muhammed Risin P, a curious software developer building useful products and exploring technology.",
      )}
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col gap-16 px-5 py-28 sm:px-8 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-10 lg:py-32">
        <div className="w-full max-w-2xl">
          {/* <div className="flex items-center gap-3">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-sky-500 to-violet-500 p-[2px] shadow-lg shadow-sky-500/20">
              <div className="grid h-full w-full place-items-center rounded-[15px] bg-slate-50 text-lg font-black text-sky-600 dark:bg-slate-950">
                {person.photo_url ? (
                  <img src={person.photo_url} alt="Muhammed Risin P" className="h-full w-full rounded-[15px] object-cover" />
                ) : (
                  <span>R</span>
                )}
              </div>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/70 bg-white/70 px-3 py-2 text-[0.72rem] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
              <i className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.18)]" />
              Open to meaningful work
            </div>
          </div> */}
          <p className="mt-8 text-base font-medium text-slate-600 dark:text-slate-400">Hi, I'm</p>
          <h1 className="mt-2 text-5xl font-black leading-[0.95] tracking-[-0.06em] text-slate-900 dark:text-white sm:text-6xl lg:text-7xl xl:text-[5.5rem]">
            Muhammed
            <br />
            <span className="bg-gradient-to-r from-sky-500 to-violet-500 bg-clip-text text-transparent">Risin P.</span>
          </h1>
          <Typewriter />
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 dark:text-slate-400 sm:text-lg">
            A software developer exploring technology, understanding systems,
            and building ideas into useful software.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link className="btn primary" to="/projects">
              View my work <ArrowRight />
            </Link>
            <Link className="btn" to="/contact">
              Contact me
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-4">
            <a href={person.github} className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-sky-600 dark:text-slate-400">
              <Github className="h-4 w-4" /> GitHub
            </a>
            <a href={person.linkedin} className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-sky-600 dark:text-slate-400">
              <Linkedin className="h-4 w-4" /> LinkedIn
            </a>
          </div>
        </div>
        <motion.div
          className="relative mx-auto w-full max-w-[32rem]"
          animate={{ y: [0, -12, 0], rotate: [0, 2, 0] }}
          transition={{ duration: 6, repeat: Infinity }}
        >
          <div className="rounded-[1.6rem] border border-slate-700/80 bg-slate-950 p-4 text-sm text-slate-300 shadow-[0_40px_100px_rgba(0,0,0,0.35)] sm:p-6">
            <div className="mb-6 flex gap-2">
              <i className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <i className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <i className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap leading-8 text-slate-400">
              <em className="text-violet-400">const</em> developer = {"{"}
              {`\n  `}name: <strong className="text-cyan-400">'Risin'</strong>,{`\n  `}mindset: <strong className="text-cyan-400">'always exploring'</strong>,{`\n  `}craft: [<strong className="text-cyan-400">'learn'</strong>, <strong className="text-cyan-400">'build'</strong>, <strong className="text-cyan-400">'ship'</strong>]{`\n`}
              {"}"};
            </pre>
          </div>
          <span className="absolute left-4 top-[-1rem] rounded-full border border-slate-200/80 bg-white/80 px-3 py-2 text-[0.7rem] font-semibold text-slate-700 shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 sm:left-auto sm:right-5">Explore</span>
          <span className="absolute bottom-[-1rem] left-4 rounded-full border border-slate-200/80 bg-white/80 px-3 py-2 text-[0.7rem] font-semibold text-slate-700 shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 sm:left-8">Build</span>
          <span className="absolute bottom-12 right-[-0.5rem] rounded-full border border-slate-200/80 bg-white/80 px-3 py-2 text-[0.7rem] font-semibold text-slate-700 shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 sm:right-[-1rem]">Learn</span>
        </motion.div>
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8 lg:px-10">
        <Reveal className="rounded-[2rem] border border-slate-200/80 bg-white/75 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-slate-800/70 dark:bg-slate-900/70 sm:p-10">
          <small className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-sky-600">01 / ABOUT</small>
          <h2 className="mt-4 text-3xl font-black tracking-[-0.04em] text-slate-900 dark:text-white sm:text-4xl">
            Curious about technology.
            <br />
            <span className="bg-gradient-to-r from-sky-500 to-violet-500 bg-clip-text text-transparent">Serious about the craft.</span>
          </h2>
          <p className="mt-5 max-w-3xl text-base leading-8 text-slate-600 dark:text-slate-400">{person.about}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(person.stats || profile.stats).map(([n, l]) => (
              <div key={l} className="border-t border-slate-200/70 pt-4 dark:border-slate-700/70">
                <b className="block text-2xl font-black text-slate-900 dark:text-white">{n}</b>
                <span className="mt-1 block text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{l}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </section>
    </>
  );
}
function Skills() {
  const [groups, setGroups] = useState(skillGroups);
  useEffect(() => {
    if (configured)
      getRows("skills", "order")
        .then((rows) => {
          if (rows?.length)
            setGroups(
              Object.groupBy
                ? Object.groupBy(rows, (x) => x.category)
                : rows.reduce(
                    (all, x) => ({
                      ...all,
                      [x.category]: [...(all[x.category] || []), x],
                    }),
                    {},
                  ),
            );
        })
        .catch(() => {});
  }, []);
  return (
    <Page
      eyebrow="02 / EXPERTISE"
      title="Tools I use to turn ideas into systems."
      lead="A practical stack shaped by production work and projects shipped end to end."
    >
      {meta(
        "Skills",
        "Technical skills across backend, frontend, cloud and engineering practices.",
      )}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 auto-rows-fr">
        {Object.entries(groups).map(([group, items], i) => (
          <Reveal key={group} delay={i * 0.05}>
            <Card className="min-h-[220px]">
              <span className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">0{i + 1}</span>
              <h2 className="mt-4 text-xl font-bold tracking-[-0.03em] text-slate-900 dark:text-white">{group}</h2>
              <div className="mt-4 flex-1">
                  <Tags
                  items={
                    items.map?.((x) => (typeof x === "string" ? x : x.name)) || []
                  }
                />
              </div>
            </Card>
          </Reveal>
        ))}
      </div>
    </Page>
  );
}
function Experience() {
  const [items, setItems] = useState(experience);
  useEffect(() => {
    if (configured)
      getRows("experience", "order")
        .then((rows) => rows?.length && setItems(rows))
        .catch(() => {});
  }, []);
  return (
    <Page
      eyebrow="03 / JOURNEY"
      title="Learning by building, delivering, and iterating."
      lead="Experience across production backend engineering and frontend development."
    >
      {meta("Experience", "Professional experience of Muhammed Risin P.")}
      <div className="relative border-l border-slate-200/70 pl-6 sm:pl-8">
        {items.map((e) => (
          <Reveal key={e.id || e.company} className="relative mb-6">
            <span className="absolute left-[-1.7rem] top-8 h-3.5 w-3.5 rounded-full border-4 border-slate-50 bg-sky-500 dark:border-slate-950" />
            <Card className="p-6 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <small className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-sky-600">{e.duration}</small>
                  <h2 className="mt-2 text-xl font-bold tracking-[-0.03em] text-slate-900 dark:text-white">{e.role}</h2>
                  <h3 className="mt-1 text-sm text-slate-500 dark:text-slate-400">{e.company}</h3>
                </div>
                <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <MapPin className="h-4 w-4" /> {e.location}
                </span>
              </div>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-600 dark:text-slate-400">
                {(e.bullets_json || e.bullets || []).map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </Card>
          </Reveal>
        ))}
      </div>
    </Page>
  );
}
function Projects() {
  const [all, setAll] = useState(projects),
    [filters, setFilters] = useState({
      language: "All",
      technology: "All",
      type: "All",
    }),
    [selected, setSelected] = useState(null);
  useEffect(() => {
    if (configured)
      getRows("projects")
        .then((rows) => rows?.length && setAll(rows))
        .catch(() => {});
  }, []);
  const stack = (p) => p.stack_json || p.stack || [];
  const languages = [
      "All",
      ...new Set(all.map((p) => p.language).filter(Boolean)),
    ],
    technologies = ["All", ...new Set(all.flatMap(stack))],
    types = [
      "All",
      ...new Set(all.map((p) => p.project_type || p.type).filter(Boolean)),
    ];
  const shown = all.filter(
    (p) =>
      (filters.language === "All" || p.language === filters.language) &&
      (filters.technology === "All" || stack(p).includes(filters.technology)) &&
      (filters.type === "All" || (p.project_type || p.type) === filters.type),
  );
  const choose = (key, value) => setFilters((f) => ({ ...f, [key]: value }));
  return (
    <Page
      eyebrow="04 / SELECTED WORK"
      title="Ideas shaped into working software."
      lead="Projects across different technologies, domains, and kinds of engineering problems."
    >
      {meta(
        "Projects",
        "Selected software projects across technologies and product types.",
      )}
      <div className="project-filters">
        <label>
          Language
          <select
            value={filters.language}
            onChange={(e) => choose("language", e.target.value)}
          >
            {languages.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Technology
          <select
            value={filters.technology}
            onChange={(e) => choose("technology", e.target.value)}
          >
            {technologies.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Project type
          <select
            value={filters.type}
            onChange={(e) => choose("type", e.target.value)}
          >
            {types.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        {Object.values(filters).some((x) => x !== "All") && (
          <button
            className="clear-filter"
            onClick={() =>
              setFilters({ language: "All", technology: "All", type: "All" })
            }
          >
            Clear filters
          </button>
        )}
      </div>
      <motion.div layout className="project-grid">
        {shown.map((p) => (
          <ProjectCard key={p.name} p={p} onClick={() => setSelected(p)} />
        ))}
      </motion.div>
      {!shown.length && (
        <p className="empty-results">No projects match those filters.</p>
      )}
      <AnimatePresence>
        {selected && (
          <motion.div
            className="modal-wrap"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              className="modal glass"
              initial={{ scale: 0.94 }}
              animate={{ scale: 1 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="close" onClick={() => setSelected(null)}>
                <X />
              </button>
              <small>
                {selected.project_type || selected.type || "SOFTWARE PROJECT"}
              </small>
              <h2>{selected.name}</h2>
              <h3>{selected.subtitle}</h3>
              <p>{selected.description}</p>
              <Tags items={stack(selected)} />
              <div className="modal-actions">
                <a
                  className="btn primary"
                  href={selected.github_url || selected.github}
                  target="_blank"
                >
                  Open GitHub <Github />
                </a>
                {selected.live_url && (
                  <a className="btn" href={selected.live_url} target="_blank">
                    View live <ArrowUpRight />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  );
}
function Certifications() {
  const fallback = [
      { name: "Google AI Essentials", issuer: "Google" },
      { name: "Python (Basics)", issuer: "HackerRank" },
    ],
    [items, setItems] = useState(fallback);
  useEffect(() => {
    if (configured)
      getRows("certifications", "date")
        .then((rows) => rows?.length && setItems(rows))
        .catch(() => {});
  }, []);
  return (
    <Page
      eyebrow="05 / CREDENTIALS"
      title="Proof of practice."
      lead="A growing set of credentials supporting hands-on engineering work."
    >
      {meta("Certifications", "Professional certifications and credentials.")}
      <div className="cert-grid">
        {items.map((c) => (
          <Card key={c.id || c.name} className="cert">
            <div className="badge">
              {c.badge_url ? <img src={c.badge_url} alt="" /> : <Award />}
            </div>
            <div>
              <small>
                {c.date
                  ? new Date(`${c.date}T00:00:00`).toLocaleDateString("en-IN", {
                      dateStyle: "medium",
                    })
                  : "Certificate"}
              </small>
              <h2>{c.name}</h2>
              <p>Issued by {c.issuer}</p>
            </div>
          </Card>
        ))}
      </div>
    </Page>
  );
}
function Resume() {
  const [show, setShow] = useState(false),
    [file, setFile] = useState(null);
  useEffect(() => {
    if (configured)
      supabase
        .from("resume_files")
        .select("*")
        .order("uploaded_at", { ascending: false })
        .limit(1)
        .maybeSingle()
        .then(({ data }) => setFile(data));
  }, []);
  return (
    <Page
      eyebrow="06 / RESUME"
      title="The short version of the journey."
      lead="Experience, projects, and the skills I have developed along the way."
    >
      {meta("Resume", "View the resume of Muhammed Risin P.")}
      <Card className="resume-view">
        {file?.file_url ? (
          <iframe title="Muhammed Risin P resume" src={file.file_url} />
        ) : (
          <div className="resume-empty">
            <span>CV</span>
            <h2>Software Developer Resume</h2>
            <p>
              {configured
                ? "Upload the current resume from the dashboard."
                : "Connect Supabase and upload the resume from the admin dashboard."}
            </p>
          </div>
        )}
        <button className="text-link" onClick={() => setShow(!show)}>
          {show ? "Hide download" : "Show download"} <Download />
        </button>
        {show && file?.file_url && (
          <a className="btn primary" href={file.file_url} download>
            Download PDF
          </a>
        )}
      </Card>
    </Page>
  );
}
function Blog() {
  const [posts, setPosts] = useState(seedPosts);
  useEffect(() => {
    if (configured)
      getRows("posts", "published_at")
        .then((x) => x && setPosts(x.filter((p) => p.is_published)))
        .catch(() => {});
  }, []);
  return (
    <Page
      eyebrow="07 / NOTES"
      title="Thinking in public."
      lead="Notes on software, systems, and the things learned while building them."
    >
      {meta(
        "Blog",
        "Writing about software engineering and building real systems.",
      )}
      <div className="blog-grid">
        {posts.map((p) => (
          <Link to={`/blog/${p.slug}`} key={p.slug}>
            <Card>
              <small>
                {new Date(p.published_at).toLocaleDateString("en-IN", {
                  dateStyle: "medium",
                })}{" "}
                &middot; {Math.max(1, Math.ceil(p.content.split(/\s+/).length / 200))}{" "}
                {/*
                · {Math.max(1, Math.ceil(p.content.split(/\s+/).length / 200))}{" "}
                · {Math.max(1, Math.ceil(p.content.split(/\s+/).length / 200))}{" "}
                */}
                min read
              </small>
              <h2>{p.title}</h2>
              <p>{p.excerpt}</p>
              <Tags items={p.tags_json || p.tags || []} />
              <span className="text-link">
                Read note <ArrowRight />
              </span>
            </Card>
          </Link>
        ))}
      </div>
    </Page>
  );
}
function BlogPost() {
  const { slug } = useParams(),
    [post, setPost] = useState(seedPosts.find((p) => p.slug === slug));
  useEffect(() => {
    if (configured)
      supabase
        .from("posts")
        .select("*")
        .eq("slug", slug)
        .eq("is_published", true)
        .single()
        .then(({ data }) => data && setPost(data));
  }, [slug]);
  if (!post) return <NotFound />;
  return (
    <Page eyebrow="07 / NOTE" title={post.title} lead={post.excerpt}>
      {meta(post.title, post.excerpt)}
      <article className="prose glass">
        <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
          {post.content}
        </ReactMarkdown>
      </article>
    </Page>
  );
}
function Contact() {
  const [state, setState] = useState("idle");
  async function submit(e) {
    e.preventDefault();
    setState("sending");
    const form = new FormData(e.currentTarget),
      raw = Object.fromEntries(form),
      data = {
        name: String(raw.name || "").trim(),
        email: String(raw.email || "").trim(),
        message: String(raw.message || "").trim(),
      };
    if (raw.website) {
      setState("sent");
      return;
    }
    try {
      if (!supabase) throw Error();
      const { error } = await supabase.from("contact_messages").insert(data);
      if (error) throw error;
      e.currentTarget.reset();
      setState("sent");
    } catch {
      setState(configured ? "error" : "demo");
    }
  }
  return (
    <Page
      eyebrow="08 / CONTACT"
      title="Let’s build something worthwhile."
      lead="Have a role, project, or interesting problem? My inbox is open."
    >
      {meta(
        "Contact",
        "Contact Muhammed Risin P for opportunities and software projects.",
      )}
      <div className="contact-grid">
        <Card>
          <form onSubmit={submit}>
            <label>
              Name
              <input required name="name" maxLength="100" placeholder="Your name" />
            </label>
            <label>
              Email
              <input
                required
                type="email"
                name="email"
                maxLength="160"
                placeholder="you@example.com"
              />
            </label>
            <label className="sr-only" aria-hidden="true">
              Website
              <input
                name="website"
                tabIndex="-1"
                autoComplete="off"
                placeholder="Leave this field empty"
              />
            </label>
            <label>
              Message
              <textarea
                required
                name="message"
                maxLength="3000"
                rows="6"
                placeholder="Tell me a little about what you have in mind."
              />
            </label>
            <button className="btn primary" disabled={state === "sending"}>
              {state === "sending" ? "Sending…" : "Send message"} <ArrowRight />
            </button>
            {state === "sent" && (
              <p className="success">
                Message received. I’ll get back to you soon.
              </p>
            )}
            {state === "demo" && (
              <p className="notice">
                The form is ready—add Supabase credentials to receive messages.
              </p>
            )}
            {state === "error" && (
              <p className="error">Could not send. Please email me directly.</p>
            )}
          </form>
        </Card>
        <aside>
          <a href={`mailto:${profile.email}`}>
            <Mail />
            <span>
              Email me<b>{profile.email}</b>
            </span>
          </a>
          <a href={profile.github}>
            <Github />
            <span>
              GitHub<b>@Rizin4</b>
            </span>
          </a>
          <a href={profile.linkedin}>
            <Linkedin />
            <span>
              LinkedIn<b>muhammedrisin</b>
            </span>
          </a>
          <div className="contact-location">
            <MapPin />
            <span>
              Based in<b>{profile.location}</b>
            </span>
          </div>
        </aside>
      </div>
    </Page>
  );
}
function NotFound() {
  return (
    <Page
      eyebrow="404"
      title="This page wandered off."
      lead="The route you followed does not exist."
    >
      <Link className="btn primary" to="/">
        Back home <ArrowRight />
      </Link>
    </Page>
  );
}
export default function App() {
  const location = useLocation(),
    [siteSettings, setSiteSettings] = useState(DEFAULT_SITE_SETTINGS);
  useEffect(() => {
    if (configured)
      supabase
        .from("site_settings")
        .select("resume_enabled, certifications_enabled, blog_enabled")
        .eq("id", 1)
        .maybeSingle()
        .then(
          ({ data }) =>
            data &&
            setSiteSettings({
              ...DEFAULT_SITE_SETTINGS,
              ...data,
            }),
        );
  }, [location.pathname]);
  return (
    <Layout
      resumeEnabled={siteSettings.resume_enabled}
      certificationsEnabled={siteSettings.certifications_enabled}
      blogEnabled={siteSettings.blog_enabled}
    >
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/projects" element={<Projects />} />
          <Route
            path="/certifications"
            element={
              siteSettings.certifications_enabled ? (
                <Certifications />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/resume"
            element={
              siteSettings.resume_enabled ? (
                <Resume />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/blog"
            element={
              siteSettings.blog_enabled ? (
                <Blog />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/blog/:slug"
            element={
              siteSettings.blog_enabled ? (
                <BlogPost />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route path="/contact" element={<Contact />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
}
