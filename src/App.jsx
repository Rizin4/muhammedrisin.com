import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import {
  Routes,
  Route,
  useLocation,
  useNavigationType,
  Link,
  useParams,
  Navigate,
} from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import { Layout, Page, Card, External, Project } from "./components";
import {
  skillGroups,
  experience,
  projects,
  certifications,
  posts as seedPosts,
} from "./data";
import { supabase, configured, getRows } from "./lib/supabase";
import { useProfile, useRows } from "./lib/useContent";

// Visitors never need these up front.
const Admin = lazy(() => import("./admin"));
const Markdown = lazy(() => import("./markdown"));

const Meta = ({ title, description, noindex }) => (
  <Helmet>
    <title>{title}</title>
    {description && <meta name="description" content={description} />}
    {noindex && <meta name="robots" content="noindex" />}
  </Helmet>
);
const DEFAULT_SITE_SETTINGS = {
  resume_enabled: true,
  certifications_enabled: true,
  blog_enabled: true,
};
const formatDate = (value) =>
  new Date(value.length === 10 ? `${value}T00:00:00` : value).toLocaleDateString(
    "en-IN",
    { dateStyle: "medium" },
  );
const handle = (url = "") => url.replace(/\/+$/, "").split("/").pop();

/** DropCode, the live project, as the slip you would hand to someone. */
function PickupSlip({ project }) {
  return (
    <figure className="mx-auto w-full max-w-[440px]">
      <div className="slip">
        <div className="slip-top">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-lg font-semibold">{project.name}</span>
            <span className="text-sm">Example slip</span>
          </div>
          <p className="mt-10 text-sm">Pickup code</p>
          <p className="slip-code">
            <span>482</span>
            <span>916</span>
          </p>
        </div>
        <div className="slip-bottom">
          <dl>
            {[
              ["File", "site-plans.pdf"],
              ["Held in", "Cloud storage"],
              ["Login", "Not needed"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {project.live_url && (
            <a
              className="slip-action"
              href={project.live_url}
              target="_blank"
              rel="noreferrer"
            >
              Try {project.name} <ArrowUpRight aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </figure>
  );
}

function Home({ person }) {
  const all = useRows("projects", projects);
  const isSlip = (p) => p.name?.toLowerCase() === "dropcode";
  const slip = all.find(isSlip) || projects.find(isSlip);
  const [first, ...others] = all.filter((p) => !isSlip(p)).slice(0, 3);
  return (
    <div className="enter">
      <Meta
        title={`${person.name}, ${person.title}`}
        description="Muhammed Risin P is a software developer at Tata Consultancy Services who builds backends in Python and Java. See the projects and get in touch."
      />
      <section className="shell grid items-center gap-16 py-12 sm:py-20 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[7fr_5fr] lg:py-16">
        <div>
          <p className="text-lg text-soft">
            <span className="font-medium text-ink">{person.name}</span>
            <br />
            {person.title}, {person.location}
          </p>
          <h1 className="display mt-6 text-[40px] sm:text-6xl">
            I build backends that move files, loans and messages
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-soft">
            I work on Python applications and APIs at Tata Consultancy Services.
            My own projects run from a file sharing app to a loan system made of
            six services.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="btn primary" to="/projects">
              See the projects <ArrowRight aria-hidden="true" />
            </Link>
            <Link className="btn" to="/contact">
              Contact me
            </Link>
          </div>
        </div>
        <PickupSlip project={slip} />
      </section>

      <section className="border-t border-line py-20 sm:py-24">
        <div className="shell">
          <div className="mb-12 flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="display text-3xl sm:text-4xl">How my projects work</h2>
            <Link className="text-link" to="/projects">
              All projects <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          {first && <Project p={first} wide as="h3" />}
          <div className="mt-16 grid gap-16 md:grid-cols-2 md:gap-8">
            {others.map((p) => (
              <Project key={p.id || p.name} p={p} as="h3" />
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line py-20 sm:py-24">
        <div className="shell grid gap-12 lg:grid-cols-[7fr_5fr] lg:gap-16">
          <div>
            <h2 className="display text-3xl sm:text-4xl">About</h2>
            <p className="mt-6 max-w-prose text-lg leading-8 text-soft">
              {person.about}
            </p>
          </div>
          <dl className="self-end">
            {person.stats.map(([value, label]) => (
              <div
                key={label}
                className="flex items-baseline justify-between gap-6 border-t border-line py-4 last:border-b"
              >
                <dt className="text-soft">{label}</dt>
                <dd className="font-mono text-2xl tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}

function Skills() {
  const rows = useRows("skills", null);
  const all = useRows("projects", projects);
  const groups = rows
    ? rows.reduce((acc, x) => {
        (acc[x.category] ||= []).push(x.name);
        return acc;
      }, {})
    : skillGroups;
  const usedIn = (skill) =>
    all
      .filter((p) => (p.stack_json || p.stack || []).includes(skill))
      .map((p) => p.name)
      .join(", ");
  return (
    <Page
      title="Skills"
      lead="What I work with, and the projects on this site where you can see it in use."
    >
      <Meta
        title="Skills, Muhammed Risin P"
        description="Languages, frameworks, databases and tools used by Muhammed Risin P, with the projects that use them."
      />
      {Object.entries(groups).map(([group, items]) => (
        <section
          key={group}
          className="grid gap-3 border-t border-line py-6 last:border-b md:grid-cols-[1fr_3fr] md:gap-8"
        >
          <h2 className="text-lg font-medium leading-7">{group}</h2>
          <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {items.map((x) => (
              <li key={x} className="leading-7">
                {x}
                {usedIn(x) && (
                  <span className="block text-sm leading-5 text-muted">
                    {usedIn(x)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Page>
  );
}

function Experience() {
  const items = useRows("experience", experience);
  return (
    <Page
      title="Experience"
      lead="Python and APIs at Tata Consultancy Services, after a React internship."
    >
      <Meta
        title="Experience, Muhammed Risin P"
        description="Work experience of Muhammed Risin P at Tata Consultancy Services and Futura Labs."
      />
      {items.map((e) => (
        <article
          key={e.id || e.company}
          className="grid gap-4 border-t border-line py-10 last:border-b md:grid-cols-[1fr_3fr] md:gap-8"
        >
          <div className="text-soft">
            <p className="font-mono text-sm leading-7">{e.duration}</p>
            <p className="text-sm leading-6">{e.location}</p>
          </div>
          <div>
            <h2 className="display text-2xl">{e.company}</h2>
            <p className="mt-1 text-soft">{e.role}</p>
            <ul className="mt-6 max-w-prose space-y-4 leading-7">
              {(e.bullets_json || e.bullets || []).map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </article>
      ))}
    </Page>
  );
}

const NO_FILTERS = { language: "All", technology: "All", type: "All" };
function Projects() {
  const all = useRows("projects", projects),
    [filters, setFilters] = useState(NO_FILTERS);
  const stack = (p) => p.stack_json || p.stack || [];
  const type = (p) => p.project_type || p.type;
  const unique = (values) => ["All", ...new Set(values.filter(Boolean))];
  const options = [
    ["language", "Language", unique(all.map((p) => p.language))],
    ["technology", "Technology", unique(all.flatMap(stack))],
    ["type", "Type", unique(all.map(type))],
  ];
  const shown = all.filter(
    (p) =>
      (filters.language === "All" || p.language === filters.language) &&
      (filters.technology === "All" || stack(p).includes(filters.technology)) &&
      (filters.type === "All" || type(p) === filters.type),
  );
  return (
    <Page
      title="Projects"
      lead="Each one is drawn as the system it is. The orange line is the route the data takes."
    >
      <Meta
        title="Projects, Muhammed Risin P"
        description="Projects by Muhammed Risin P: file sharing, loan processing, workout tracking, real-time chat, patient intake and food ordering."
      />
      <div className="mb-12 grid gap-4 sm:flex sm:flex-wrap sm:items-end">
        {options.map(([key, label, values]) => (
          <label key={key} className="field sm:w-48">
            {label}
            <select
              value={filters[key]}
              onChange={(e) =>
                setFilters((f) => ({ ...f, [key]: e.target.value }))
              }
            >
              {values.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        ))}
        {Object.values(filters).some((x) => x !== "All") && (
          <button
            type="button"
            className="btn"
            onClick={() => setFilters(NO_FILTERS)}
          >
            Clear filters
          </button>
        )}
      </div>
      {shown.map((p) => (
        <div
          key={p.id || p.name}
          className="border-t border-line py-12 last:border-b"
        >
          <Project p={p} wide />
        </div>
      ))}
      <p role="status" className="text-soft">
        {!shown.length && "No projects match those filters"}
      </p>
    </Page>
  );
}

function Certifications() {
  const items = useRows("certifications", certifications, {
    order: "date",
    ascending: false,
  });
  return (
    <Page title="Certifications">
      <Meta
        title="Certifications, Muhammed Risin P"
        description="Certifications held by Muhammed Risin P."
      />
      <ul>
        {items.map((c) => (
          <li
            key={c.id || c.name}
            className="flex items-center gap-6 border-t border-line py-6 last:border-b"
          >
            {c.badge_url && (
              <img
                src={c.badge_url}
                alt=""
                className="h-14 w-14 rounded-lg object-contain"
              />
            )}
            <div className="flex-1">
              <h2 className="text-xl font-medium">{c.name}</h2>
              <p className="mt-1 text-soft">{c.issuer}</p>
            </div>
            {c.date && (
              <p className="font-mono text-sm text-muted">{formatDate(c.date)}</p>
            )}
          </li>
        ))}
      </ul>
    </Page>
  );
}

function Resume({ person }) {
  const [file, setFile] = useState(null),
    [loading, setLoading] = useState(configured);
  useEffect(() => {
    if (!configured) return;
    getRows("resume_files", "uploaded_at", false)
      .then((rows) => setFile(rows?.find((x) => x.file_url) || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);
  const url = file?.file_url;
  // Browsers ignore the download attribute across origins, so ask Supabase
  // Storage to send the file as an attachment instead.
  const downloadUrl = url?.includes("/storage/v1/object/public/")
    ? `${url}${url.includes("?") ? "&" : "?"}download`
    : url;
  return (
    <Page
      title="Resume"
      action={
        url && (
          <div className="flex flex-wrap gap-3">
            <a className="btn primary" href={downloadUrl} download>
              Download PDF <Download aria-hidden="true" />
            </a>
            <External className="btn" href={url}>
              Open in a tab
            </External>
          </div>
        )
      }
    >
      <Meta
        title="Resume, Muhammed Risin P"
        description="The resume of Muhammed Risin P, software developer."
      />
      {url ? (
        <iframe
          title={`${person.name} resume`}
          src={url}
          className="h-[80vh] w-full rounded-xl border border-line bg-card"
        />
      ) : loading ? (
        <p role="status" className="text-soft">
          Loading the resume
        </p>
      ) : (
        <Card className="max-w-2xl sm:!p-8">
          <h2 className="text-xl font-medium">The PDF is not online right now</h2>
          <p className="mt-2 leading-7 text-soft">
            Email me and I will send you the current version. The same history is
            on the experience page.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              className="btn primary"
              href={`mailto:${person.email}?subject=Resume%20request`}
            >
              Ask by email
            </a>
            <Link className="btn" to="/experience">
              See experience
            </Link>
          </div>
        </Card>
      )}
    </Page>
  );
}

const readingTime = (content) =>
  Math.max(1, Math.ceil((content || "").split(/\s+/).length / 200));
function Blog() {
  const [posts, setPosts] = useState(seedPosts);
  useEffect(() => {
    if (configured)
      getRows("posts", "published_at", false)
        .then((x) => x && setPosts(x.filter((p) => p.is_published)))
        .catch(() => {});
  }, []);
  return (
    <Page title="Blog" lead="Notes on what I learn while building software.">
      <Meta
        title="Blog, Muhammed Risin P"
        description="Notes on software engineering by Muhammed Risin P."
      />
      {posts.map((p) => (
        <article
          key={p.slug}
          className="grid gap-2 border-t border-line py-8 last:border-b md:grid-cols-[1fr_3fr] md:gap-8"
        >
          <p className="font-mono text-sm leading-8 text-muted">
            {p.published_at && formatDate(p.published_at)}
          </p>
          <div>
            <h2 className="display text-2xl">
              <Link
                to={`/blog/${p.slug}`}
                className="transition-colors duration-150 hover:text-accent"
              >
                {p.title}
              </Link>
            </h2>
            <p className="mt-2 max-w-prose leading-7 text-soft">{p.excerpt}</p>
            <p className="mt-3 text-sm text-muted">
              {[`${readingTime(p.content)} min read`, ...(p.tags_json || p.tags || [])].join(", ")}
            </p>
          </div>
        </article>
      ))}
      {!posts.length && <p className="text-soft">Nothing published yet</p>}
    </Page>
  );
}

function BlogPost() {
  const { slug } = useParams(),
    [post, setPost] = useState(() => seedPosts.find((p) => p.slug === slug)),
    [loading, setLoading] = useState(configured);
  useEffect(() => {
    if (!configured) return;
    supabase
      .from("posts")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setPost(data);
        setLoading(false);
      });
  }, [slug]);
  if (!post)
    return loading ? (
      <p role="status" className="shell py-20 text-soft">
        Loading the post
      </p>
    ) : (
      <NotFound />
    );
  return (
    <Page title={post.title} lead={post.excerpt}>
      <Meta
        title={`${post.title}, Muhammed Risin P`}
        description={post.excerpt}
      />
      <article className="prose">
        <Suspense fallback={null}>
          <Markdown>{post.content || ""}</Markdown>
        </Suspense>
      </article>
      <Link className="text-link mt-12" to="/blog">
        All posts <ArrowRight aria-hidden="true" />
      </Link>
    </Page>
  );
}

function Contact({ person }) {
  const [state, setState] = useState("idle");
  async function submit(e) {
    e.preventDefault();
    // React clears currentTarget once the handler yields, so keep the element.
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form));
    if (raw.website) {
      setState("sent");
      return;
    }
    if (!supabase) {
      setState("error");
      return;
    }
    setState("sending");
    try {
      const { error } = await supabase.from("contact_messages").insert({
        name: raw.name.trim(),
        email: raw.email.trim(),
        message: raw.message.trim(),
      });
      if (error) throw error;
      form.reset();
      setState("sent");
    } catch {
      setState("error");
    }
  }
  const mail = (
    <a className="underline underline-offset-4" href={`mailto:${person.email}`}>
      {person.email}
    </a>
  );
  return (
    <Page
      title="Contact"
      lead="Write to me about a role, a project or a problem you are working on."
    >
      <Meta
        title="Contact, Muhammed Risin P"
        description="Contact Muhammed Risin P about roles and software projects."
      />
      <div className="grid gap-16 lg:grid-cols-[7fr_5fr]">
        <form onSubmit={submit} className="grid gap-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <label className="field">
              Name
              <input required name="name" maxLength="100" autoComplete="name" />
            </label>
            <label className="field">
              Email
              <input
                required
                type="email"
                name="email"
                maxLength="160"
                autoComplete="email"
              />
            </label>
          </div>
          <label className="sr-only" aria-hidden="true">
            Website
            <input name="website" tabIndex="-1" autoComplete="off" />
          </label>
          <label className="field">
            Message
            <textarea required name="message" maxLength="3000" rows="7" />
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <button className="btn primary" disabled={state === "sending"}>
              {state === "sending" ? "Sending" : "Send message"}
            </button>
            <p role="status" className="leading-6">
              {state === "sent" && "Message sent. I will reply by email."}
              {state === "error" && (
                <span className="text-negative">
                  Your message was not sent. Please email {mail}
                </span>
              )}
            </p>
          </div>
        </form>
        <dl className="self-start">
          {[
            ["Email", mail],
            [
              "GitHub",
              <External key="g" href={person.github}>
                {handle(person.github)}
              </External>,
            ],
            [
              "LinkedIn",
              <External key="l" href={person.linkedin}>
                {handle(person.linkedin)}
              </External>,
            ],
            ["Based in", person.location],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line py-4 last:border-b"
            >
              <dt className="text-soft">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Page>
  );
}

function NotFound() {
  return (
    <Page
      title="Page not found"
      lead="The address may be mistyped, or the page has moved."
    >
      <Meta title="Page not found, Muhammed Risin P" noindex />
      <Link className="btn primary" to="/">
        Go to the home page
      </Link>
    </Page>
  );
}

// New pages open at the top, back and forward return to where you were. The
// browser cannot do the second part itself: it restores before React renders.
const scrollPositions = new Map();
function useScrollPosition() {
  const { key, pathname } = useLocation();
  const type = useNavigationType();
  useLayoutEffect(() => {
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, type === "POP" ? scrollPositions.get(key) || 0 : 0);
    const save = () => scrollPositions.set(key, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [key, pathname, type]);
}
export default function App() {
  const { pathname } = useLocation(),
    person = useProfile(),
    [siteSettings, setSiteSettings] = useState(DEFAULT_SITE_SETTINGS);
  useScrollPosition();
  useEffect(() => {
    if (configured)
      supabase
        .from("site_settings")
        .select("resume_enabled, certifications_enabled, blog_enabled")
        .eq("id", 1)
        .maybeSingle()
        .then(
          ({ data }) =>
            data && setSiteSettings({ ...DEFAULT_SITE_SETTINGS, ...data }),
        );
  }, [pathname]);
  const gated = (enabled, element) =>
    enabled ? element : <Navigate to="/" replace />;
  return (
    <Layout
      person={person}
      resumeEnabled={siteSettings.resume_enabled}
      certificationsEnabled={siteSettings.certifications_enabled}
      blogEnabled={siteSettings.blog_enabled}
    >
      <Routes>
        <Route path="/" element={<Home person={person} />} />
        <Route path="/skills" element={<Skills />} />
        <Route path="/experience" element={<Experience />} />
        <Route path="/projects" element={<Projects />} />
        <Route
          path="/certifications"
          element={gated(siteSettings.certifications_enabled, <Certifications />)}
        />
        <Route
          path="/resume"
          element={gated(siteSettings.resume_enabled, <Resume person={person} />)}
        />
        <Route
          path="/blog"
          element={gated(siteSettings.blog_enabled, <Blog />)}
        />
        <Route
          path="/blog/:slug"
          element={gated(siteSettings.blog_enabled, <BlogPost key={pathname} />)}
        />
        <Route path="/contact" element={<Contact person={person} />} />
        <Route
          path="/admin"
          element={
            <Suspense fallback={null}>
              <Meta title="Admin" noindex />
              <Admin />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
