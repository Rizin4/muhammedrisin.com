import { useEffect, useState } from "react";
import { LogOut, Plus, Trash2 } from "lucide-react";
import { Card } from "./components";
import { supabase, configured, getRows } from "./lib/supabase";

// Lists are edited as plain text, one item per line.
const listText = (value) => (value || []).join("\n");
const parseList = (text) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
const statsText = (value) =>
  listText((value || []).map((stat) => [].concat(stat).join(" | ")));
const parseStats = (text) =>
  parseList(text).map((line) => {
    const [value, ...label] = line.split("|").map((part) => part.trim());
    if (!value || !label.join(""))
      throw Error(`Write each stat as "value | label". Check: ${line}`);
    return [value, label.join(" | ")];
  });
const message = (error) =>
  error?.message || "Something went wrong.";
const withoutUndefined = (object) =>
  Object.fromEntries(
    Object.entries(object).filter(([, value]) => value !== undefined),
  );

async function saveRow(table, row) {
  if (!supabase) throw Error("Supabase not configured");
  const clean = withoutUndefined(row);
  if (clean.id) {
    const { id, ...changes } = clean;
    const { data, error } = await supabase
      .from(table)
      .update(changes)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await supabase
    .from(table)
    .insert(clean)
    .select()
    .single();
  if (error) throw error;
  return data;
}

async function deleteRow(table, id) {
  if (!supabase) throw Error("Supabase not configured");
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw error;
  return true;
}

/** Asks first, and reports failures instead of dropping them. */
async function confirmDelete(table, item, setStatus) {
  if (!window.confirm("Delete this record? This cannot be undone.")) return false;
  try {
    if (item.id) await deleteRow(table, item.id);
    setStatus("Deleted.");
    return true;
  } catch (err) {
    setStatus(message(err));
    return false;
  }
}

async function uploadResumeFile(file) {
  if (!supabase) throw Error("Supabase not configured");
  if (!file) throw Error("Choose a PDF file first.");
  if (file.type && file.type !== "application/pdf") {
    throw Error("Resume must be a PDF file.");
  }
  const safeName = file.name.replace(/[^a-z0-9._-]/gi, "-").toLowerCase();
  const path = `resume/${Date.now()}-${safeName}`;
  const { error } = await supabase.storage
    .from("portfolio")
    .upload(path, file, {
      contentType: file.type || "application/pdf",
      upsert: true,
    });
  if (error) throw error;
  const { data } = supabase.storage.from("portfolio").getPublicUrl(path);
  return data.publicUrl;
}

function AdminProfile() {
  const [profile, setProfile] = useState({
    name: "",
    title: "",
    headline: "",
    intro: "",
    photo_url: "",
    location: "",
    email: "",
    phone: "",
    github: "",
    linkedin: "",
    about: "",
    stats_json: "",
  });
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (configured) {
      supabase
        .from("profile")
        .select("*")
        .order("id")
        .limit(1)
        .maybeSingle()
        .then(({ data, error }) => {
          if (error) setStatus(message(error));
          else if (data) {
            setProfile({
              ...data,
              stats_json: statsText(data.stats_json),
            });
          }
        });
    }
  }, []);
  const updateField = (field, value) =>
    setProfile((p) => ({ ...p, [field]: value }));
  const save = async (e) => {
    e.preventDefault();
    setStatus("Saving…");
    try {
      const row = {
        ...profile,
        stats_json: parseStats(profile.stats_json),
      };
      const saved = await saveRow("profile", row);
      setProfile({ ...saved, stats_json: statsText(saved.stats_json) });
      setStatus("Profile saved.");
    } catch (err) {
      setStatus(message(err));
    }
  };
  return (
    <Card className="admin-editor">
      <p>Edit the portfolio profile record stored in Supabase.</p>
      <form onSubmit={save}>
        <label>
          Name
          <input
            value={profile.name || ""}
            onChange={(e) => updateField("name", e.target.value)}
            placeholder="Name"
          />
        </label>
        <label>
          Title
          <input
            value={profile.title || ""}
            onChange={(e) => updateField("title", e.target.value)}
            placeholder="Title"
          />
        </label>
        <label>
          Home page headline
          <textarea
            value={profile.headline || ""}
            onChange={(e) => updateField("headline", e.target.value)}
            rows={2}
          />
        </label>
        <label>
          Home page intro
          <textarea
            value={profile.intro || ""}
            onChange={(e) => updateField("intro", e.target.value)}
            rows={3}
          />
        </label>
        <label>
          Location
          <input
            value={profile.location || ""}
            onChange={(e) => updateField("location", e.target.value)}
            placeholder="Location"
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={profile.email || ""}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="Email"
          />
        </label>
        <label>
          Phone
          <input
            value={profile.phone || ""}
            onChange={(e) => updateField("phone", e.target.value)}
            placeholder="Phone"
          />
        </label>
        <label>
          GitHub URL
          <input
            value={profile.github || ""}
            onChange={(e) => updateField("github", e.target.value)}
            placeholder="https://github.com/..."
          />
        </label>
        <label>
          LinkedIn URL
          <input
            value={profile.linkedin || ""}
            onChange={(e) => updateField("linkedin", e.target.value)}
            placeholder="https://linkedin.com/in/..."
          />
        </label>
        <label>
          Photo URL
          <input
            value={profile.photo_url || ""}
            onChange={(e) => updateField("photo_url", e.target.value)}
            placeholder="https://..."
          />
        </label>
        <label>
          About
          <textarea
            value={profile.about || ""}
            onChange={(e) => updateField("about", e.target.value)}
            rows={6}
            placeholder="About text"
          />
        </label>
        <label>
          Stats, one per line, as value | label
          <textarea
            value={profile.stats_json || ""}
            onChange={(e) => updateField("stats_json", e.target.value)}
            rows={3}
            placeholder="1+ | Year of experience"
          />
        </label>
        <button className="btn primary">Save profile</button>
        <p className="notice">{status}</p>
      </form>
    </Card>
  );
}

function EditableList({
  description,
  items,
  onAdd,
  renderItem,
  children,
}) {
  return (
    <div className="admin-list">
      <p>{description}</p>
      {items.length ? (
        items.map(renderItem)
      ) : (
        <Card>
          <p>No records found yet.</p>
        </Card>
      )}
      <button type="button" className="btn primary" onClick={onAdd}>
        <Plus /> Add new
      </button>
      {children}
    </div>
  );
}

function AdminSkills() {
  const [items, setItems] = useState([]),
    [status, setStatus] = useState("");
  useEffect(() => {
    getRows("skills", "order")
      .then((rows) => setItems(rows || []))
      .catch((err) => setStatus(message(err)));
  }, []);
  const change = (idx, field, value) =>
    setItems((xs) =>
      xs.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    );
  const add = () =>
    setItems((xs) => [
      ...xs,
      { category: "General", name: "", icon_url: "", order: xs.length },
    ]);
  const save = async (item) => {
    setStatus("Saving…");
    try {
      const row = { ...item, order: Number(item.order) || 0 };
      const saved = await saveRow("skills", row);
      setItems((xs) => xs.map((x) => (x === item ? saved : x)));
      setStatus("Saved.");
    } catch (err) {
      setStatus(message(err));
    }
  };
  const remove = async (item, idx) => {
    if (await confirmDelete("skills", item, setStatus))
      setItems((xs) => xs.filter((_, i) => i !== idx));
  };
  return (
    <EditableList
      description="Edit your skills stored in Supabase."
      items={items}
      setItems={setItems}
      onAdd={add}
      renderItem={(item, idx) => (
        <Card key={item.id || idx} className="admin-editor">
          <label>
            Category
            <input
              value={item.category || ""}
              onChange={(e) => change(idx, "category", e.target.value)}
            />
          </label>
          <label>
            Name
            <input
              value={item.name || ""}
              onChange={(e) => change(idx, "name", e.target.value)}
            />
          </label>
          <label>
            Icon class/URL
            <input
              value={item.icon_url || ""}
              onChange={(e) => change(idx, "icon_url", e.target.value)}
            />
          </label>
          <label>
            Order
            <input
              type="number"
              value={item.order || 0}
              onChange={(e) => change(idx, "order", e.target.value)}
            />
          </label>
          <div className="admin-actions">
            <button className="btn" onClick={() => save(item)}>
              Save
            </button>
            <button className="btn danger" onClick={() => remove(item, idx)}>
              <Trash2 /> Delete
            </button>
          </div>
        </Card>
      )}
    >
      <p className="notice">{status}</p>
    </EditableList>
  );
}

function AdminExperience() {
  const [items, setItems] = useState([]),
    [status, setStatus] = useState("");
  useEffect(() => {
    getRows("experience", "order")
      .then((rows) =>
        setItems(
          (rows || []).map((x) => ({
            ...x,
            bullets_json: listText(x.bullets_json),
          })),
        ),
      )
      .catch((err) => setStatus(message(err)));
  }, []);
  const change = (idx, field, value) =>
    setItems((xs) =>
      xs.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    );
  const add = () =>
    setItems((xs) => [
      ...xs,
      {
        company: "",
        role: "",
        duration: "",
        location: "",
        bullets_json: "",
        order: xs.length,
      },
    ]);
  const save = async (item) => {
    setStatus("Saving…");
    try {
      const row = {
        ...item,
        bullets_json: parseList(item.bullets_json),
        order: Number(item.order) || 0,
      };
      const saved = await saveRow("experience", row);
      setItems((xs) =>
        xs.map((x) =>
          x === item
            ? { ...saved, bullets_json: listText(saved.bullets_json) }
            : x,
        ),
      );
      setStatus("Saved.");
    } catch (err) {
      setStatus(message(err));
    }
  };
  const remove = async (item, idx) => {
    if (await confirmDelete("experience", item, setStatus))
      setItems((xs) => xs.filter((_, i) => i !== idx));
  };
  return (
    <EditableList
      description="Manage your experience timeline records."
      items={items}
      setItems={setItems}
      onAdd={add}
      renderItem={(item, idx) => (
        <Card key={item.id || idx} className="admin-editor">
          <label>
            Company
            <input
              value={item.company || ""}
              onChange={(e) => change(idx, "company", e.target.value)}
            />
          </label>
          <label>
            Role
            <input
              value={item.role || ""}
              onChange={(e) => change(idx, "role", e.target.value)}
            />
          </label>
          <label>
            Duration
            <input
              value={item.duration || ""}
              onChange={(e) => change(idx, "duration", e.target.value)}
            />
          </label>
          <label>
            Location
            <input
              value={item.location || ""}
              onChange={(e) => change(idx, "location", e.target.value)}
            />
          </label>
          <label>
            Bullet points, one per line
            <textarea
              value={item.bullets_json || ""}
              onChange={(e) => change(idx, "bullets_json", e.target.value)}
              rows={8}
            />
          </label>
          <label>
            Order
            <input
              type="number"
              value={item.order || 0}
              onChange={(e) => change(idx, "order", e.target.value)}
            />
          </label>
          <div className="admin-actions">
            <button className="btn" onClick={() => save(item)}>
              Save
            </button>
            <button className="btn danger" onClick={() => remove(item, idx)}>
              <Trash2 /> Delete
            </button>
          </div>
        </Card>
      )}
    >
      <p className="notice">{status}</p>
    </EditableList>
  );
}

function AdminProjects() {
  const [items, setItems] = useState([]),
    [status, setStatus] = useState("");
  useEffect(() => {
    getRows("projects", "order")
      .then((rows) =>
        setItems(
          (rows || []).map((x) => ({
            ...x,
            stack_json: listText(x.stack_json),
            tags_json: listText(x.tags_json),
          })),
        ),
      )
      .catch((err) => setStatus(message(err)));
  }, []);
  const change = (idx, field, value) =>
    setItems((xs) =>
      xs.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    );
  const add = () =>
    setItems((xs) => [
      ...xs,
      {
        name: "",
        subtitle: "",
        description: "",
        language: "",
        project_type: "",
        stack_json: "",
        github_url: "",
        live_url: "",
        tags_json: "",
        cover_url: "",
        order: xs.length,
      },
    ]);
  const save = async (item) => {
    setStatus("Saving…");
    try {
      const row = {
        ...item,
        stack_json: parseList(item.stack_json),
        tags_json: parseList(item.tags_json),
        order: Number(item.order) || 0,
      };
      const saved = await saveRow("projects", row);
      setItems((xs) =>
        xs.map((x) =>
          x === item
            ? {
                ...saved,
                stack_json: listText(saved.stack_json),
                tags_json: listText(saved.tags_json),
              }
            : x,
        ),
      );
      setStatus("Saved.");
    } catch (err) {
      setStatus(message(err));
    }
  };
  const remove = async (item, idx) => {
    if (await confirmDelete("projects", item, setStatus))
      setItems((xs) => xs.filter((_, i) => i !== idx));
  };
  return (
    <EditableList
      description="Manage your project records and links."
      items={items}
      setItems={setItems}
      onAdd={add}
      renderItem={(item, idx) => (
        <Card key={item.id || idx} className="admin-editor">
          <label>
            Name
            <input
              value={item.name || ""}
              onChange={(e) => change(idx, "name", e.target.value)}
            />
          </label>
          <label>
            Subtitle
            <input
              value={item.subtitle || ""}
              onChange={(e) => change(idx, "subtitle", e.target.value)}
            />
          </label>
          <label>
            Description
            <textarea
              value={item.description || ""}
              onChange={(e) => change(idx, "description", e.target.value)}
              rows={3}
            />
          </label>
          <label>
            Language
            <input
              value={item.language || ""}
              onChange={(e) => change(idx, "language", e.target.value)}
            />
          </label>
          <label>
            Type
            <input
              value={item.project_type || ""}
              onChange={(e) => change(idx, "project_type", e.target.value)}
            />
          </label>
          <label>
            Stack, one per line
            <textarea
              value={item.stack_json || ""}
              onChange={(e) => change(idx, "stack_json", e.target.value)}
              rows={4}
            />
          </label>
          <label>
            Tags, one per line
            <textarea
              value={item.tags_json || ""}
              onChange={(e) => change(idx, "tags_json", e.target.value)}
              rows={2}
            />
          </label>
          <label>
            GitHub URL
            <input
              value={item.github_url || ""}
              onChange={(e) => change(idx, "github_url", e.target.value)}
            />
          </label>
          <label>
            Live URL
            <input
              value={item.live_url || ""}
              onChange={(e) => change(idx, "live_url", e.target.value)}
            />
          </label>
          <label>
            Cover URL
            <input
              value={item.cover_url || ""}
              onChange={(e) => change(idx, "cover_url", e.target.value)}
            />
          </label>
          <label>
            Order
            <input
              type="number"
              value={item.order || 0}
              onChange={(e) => change(idx, "order", e.target.value)}
            />
          </label>
          <div className="admin-actions">
            <button className="btn" onClick={() => save(item)}>
              Save
            </button>
            <button className="btn danger" onClick={() => remove(item, idx)}>
              <Trash2 /> Delete
            </button>
          </div>
        </Card>
      )}
    >
      <p className="notice">{status}</p>
    </EditableList>
  );
}

function AdminCertifications() {
  const [items, setItems] = useState([]),
    [status, setStatus] = useState("");
  useEffect(() => {
    getRows("certifications", "id")
      .then((rows) => setItems(rows || []))
      .catch((err) => setStatus(message(err)));
  }, []);
  const change = (idx, field, value) =>
    setItems((xs) =>
      xs.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    );
  const add = () =>
    setItems((xs) => [
      ...xs,
      { name: "", issuer: "", badge_url: "", date: "" },
    ]);
  const save = async (item) => {
    setStatus("Saving…");
    try {
      const row = { ...item, date: item.date || null };
      const saved = await saveRow("certifications", row);
      setItems((xs) => xs.map((x) => (x === item ? saved : x)));
      setStatus("Saved.");
    } catch (err) {
      setStatus(message(err));
    }
  };
  const remove = async (item, idx) => {
    if (await confirmDelete("certifications", item, setStatus))
      setItems((xs) => xs.filter((_, i) => i !== idx));
  };
  return (
    <EditableList
      description="Edit certifications displayed on the portfolio."
      items={items}
      setItems={setItems}
      onAdd={add}
      renderItem={(item, idx) => (
        <Card key={item.id || idx} className="admin-editor">
          <label>
            Name
            <input
              value={item.name || ""}
              onChange={(e) => change(idx, "name", e.target.value)}
            />
          </label>
          <label>
            Issuer
            <input
              value={item.issuer || ""}
              onChange={(e) => change(idx, "issuer", e.target.value)}
            />
          </label>
          <label>
            Badge URL
            <input
              value={item.badge_url || ""}
              onChange={(e) => change(idx, "badge_url", e.target.value)}
            />
          </label>
          <label>
            Date
            <input
              type="date"
              value={item.date || ""}
              onChange={(e) => change(idx, "date", e.target.value)}
            />
          </label>
          <div className="admin-actions">
            <button className="btn" onClick={() => save(item)}>
              Save
            </button>
            <button className="btn danger" onClick={() => remove(item, idx)}>
              <Trash2 /> Delete
            </button>
          </div>
        </Card>
      )}
    >
      <p className="notice">{status}</p>
    </EditableList>
  );
}

function AdminBlog() {
  const [items, setItems] = useState([]),
    [status, setStatus] = useState("");
  useEffect(() => {
    getRows("posts", "published_at", false)
      .then((rows) =>
        setItems(
          (rows || []).map((x) => ({ ...x, tags_json: listText(x.tags_json) })),
        ),
      )
      .catch((err) => setStatus(message(err)));
  }, []);
  const change = (idx, field, value) =>
    setItems((xs) =>
      xs.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    );
  const add = () =>
    setItems((xs) => [
      ...xs,
      {
        title: "",
        slug: "",
        excerpt: "",
        content: "",
        tags_json: "",
        is_published: false,
      },
    ]);
  const save = async (item) => {
    setStatus("Saving…");
    try {
      const row = { ...item, tags_json: parseList(item.tags_json) };
      const saved = await saveRow("posts", row);
      setItems((xs) =>
        xs.map((x) =>
          x === item ? { ...saved, tags_json: listText(saved.tags_json) } : x,
        ),
      );
      setStatus("Saved.");
    } catch (err) {
      setStatus(message(err));
    }
  };
  const remove = async (item, idx) => {
    if (await confirmDelete("posts", item, setStatus))
      setItems((xs) => xs.filter((_, i) => i !== idx));
  };
  return (
    <EditableList
      description="Manage your blog posts stored in Supabase."
      items={items}
      setItems={setItems}
      onAdd={add}
      renderItem={(item, idx) => (
        <Card key={item.id || idx} className="admin-editor">
          <label>
            Title
            <input
              value={item.title || ""}
              onChange={(e) => change(idx, "title", e.target.value)}
            />
          </label>
          <label>
            Slug
            <input
              value={item.slug || ""}
              onChange={(e) => change(idx, "slug", e.target.value)}
              placeholder="my-post-slug"
            />
          </label>
          <label>
            Excerpt
            <textarea
              value={item.excerpt || ""}
              onChange={(e) => change(idx, "excerpt", e.target.value)}
              rows={2}
            />
          </label>
          <label>
            Content
            <textarea
              value={item.content || ""}
              onChange={(e) => change(idx, "content", e.target.value)}
              rows={14}
            />
          </label>
          <label>
            Tags, one per line
            <textarea
              value={item.tags_json || ""}
              onChange={(e) => change(idx, "tags_json", e.target.value)}
              rows={2}
            />
          </label>
          <label className="switch-row">
            <input
              type="checkbox"
              checked={Boolean(item.is_published)}
              onChange={(e) => change(idx, "is_published", e.target.checked)}
            />{" "}
            Published
          </label>
          <div className="admin-actions">
            <button className="btn" onClick={() => save(item)}>
              Save
            </button>
            <button className="btn danger" onClick={() => remove(item, idx)}>
              <Trash2 /> Delete
            </button>
          </div>
        </Card>
      )}
    >
      <p className="notice">{status}</p>
    </EditableList>
  );
}

function AdminMessages() {
  const [items, setItems] = useState([]),
    [status, setStatus] = useState("");
  useEffect(() => {
    getRows("contact_messages", "created_at", false)
      .then((rows) => setItems(rows || []))
      .catch((err) => setStatus(message(err)));
  }, []);
  const markRead = async (item) => {
    if (!item.id) return;
    setStatus("Updating…");
    try {
      await saveRow("contact_messages", { ...item, is_read: true });
      setItems((xs) =>
        xs.map((x) => (x.id === item.id ? { ...x, is_read: true } : x)),
      );
      setStatus("Marked read.");
    } catch (err) {
      setStatus(message(err));
    }
  };
  const remove = async (item, idx) => {
    if (await confirmDelete("contact_messages", item, setStatus))
      setItems((xs) => xs.filter((_, i) => i !== idx));
  };
  return (
    <div className="admin-list">
      <p>Review contact form submissions from the site.</p>
      {items.length ? (
        items.map((item, idx) => (
          <Card key={item.id || idx} className="admin-editor">
            <p>
              <strong>{item.name}</strong> ({item.email})
            </p>
            <p>{item.message}</p>
            <p>
              <small>{new Date(item.created_at).toLocaleString()}</small>
            </p>
            <p>Status: {item.is_read ? "Read" : "New"}</p>
            <div className="admin-actions">
              <button className="btn" onClick={() => markRead(item)}>
                Mark read
              </button>
              <button
                className="btn danger" onClick={() => remove(item, idx)}
              >
                <Trash2 /> Delete
              </button>
            </div>
          </Card>
        ))
      ) : (
        <Card>
          <p>No messages.</p>
        </Card>
      )}
      <p className="notice">{status}</p>
    </div>
  );
}

function AdminResume() {
  const [items, setItems] = useState([]),
    [uploading, setUploading] = useState(false),
    [status, setStatus] = useState("");
  useEffect(() => {
    getRows("resume_files", "uploaded_at", false)
      .then((rows) => setItems(rows || []))
      .catch((err) => setStatus(message(err)));
  }, []);
  const change = (idx, field, value) =>
    setItems((xs) =>
      xs.map((x, i) => (i === idx ? { ...x, [field]: value } : x)),
    );
  const add = () =>
    setItems((xs) => [...xs, { label: `Resume ${new Date().toLocaleString("en-IN")}`, file_url: "" }]);
  const save = async (item) => {
    setStatus("Saving…");
    try {
      const saved = await saveRow("resume_files", item);
      setItems((xs) => xs.map((x) => (x === item ? saved : x)));
      setStatus("Saved.");
    } catch (err) {
      setStatus(message(err));
    }
  };
  const upload = async (item, idx, file) => {
    setUploading(true);
    setStatus("Uploading…");
    try {
      const file_url = await uploadResumeFile(file);
      const row = {
        ...item,
        file_url,
        uploaded_at: new Date().toISOString(),
      };
      const saved = await saveRow("resume_files", row);
      setItems((xs) => xs.map((x, i) => (i === idx ? saved : x)));
      setStatus("Uploaded and saved.");
    } catch (err) {
      setStatus(message(err));
    } finally {
      setUploading(false);
    }
  };
  const remove = async (item, idx) => {
    if (await confirmDelete("resume_files", item, setStatus))
      setItems((xs) => xs.filter((_, i) => i !== idx));
  };
  return (
    <EditableList
      description="Upload or paste the PDF URL shown on the resume page. The newest record is used."
      items={items}
      onAdd={add}
      renderItem={(item, idx) => (
        <Card key={item.id || idx} className="admin-editor">
          <label>
            Label
            <input
              value={item.label || ""}
              onChange={(e) => change(idx, "label", e.target.value)}
            />
          </label>
          <label>
            Public PDF URL
            <input
              type="url"
              value={item.file_url || ""}
              onChange={(e) => change(idx, "file_url", e.target.value)}
              required
            />
          </label>
          <label>
            Upload PDF
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => upload(item, idx, e.target.files?.[0])}
              disabled={uploading}
            />
          </label>
          <div className="admin-actions">
            <button type="button" className="btn" onClick={() => save(item)}>
              Save
            </button>
            <button
              type="button"
              className="btn danger" onClick={() => remove(item, idx)}
            >
              <Trash2 /> Delete
            </button>
          </div>
        </Card>
      )}
    >
      <p className="notice">{status}</p>
    </EditableList>
  );
}

function AdminSettings() {
  const [settings, setSettings] = useState({
      resume_enabled: true,
      certifications_enabled: true,
      blog_enabled: true,
    }),
    [status, setStatus] = useState("");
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
            setSettings((current) => ({
              ...current,
              ...data,
            })),
        );
  }, []);
  const update = (key, value) =>
    setSettings((current) => ({ ...current, [key]: value }));
  const save = async () => {
    const { error } = await supabase
      .from("site_settings")
      .upsert({ id: 1, ...settings });
    setStatus(error ? error.message : "Saved.");
  };
  return (
    <Card className="admin-editor">
      <p>Manage optional public sections stored in Supabase.</p>
      <label className="switch-row">
        <input
          type="checkbox"
          checked={settings.resume_enabled}
          onChange={(e) => update("resume_enabled", e.target.checked)}
        />
        <span>
          {settings.resume_enabled ? "Resume is visible" : "Resume is hidden"}
        </span>
      </label>
      <label className="switch-row">
        <input
          type="checkbox"
          checked={settings.certifications_enabled}
          onChange={(e) =>
            update("certifications_enabled", e.target.checked)
          }
        />
        <span>
          {settings.certifications_enabled
            ? "Certifications are visible"
            : "Certifications are hidden"}
        </span>
      </label>
      <label className="switch-row">
        <input
          type="checkbox"
          checked={settings.blog_enabled}
          onChange={(e) => update("blog_enabled", e.target.checked)}
        />
        <span>{settings.blog_enabled ? "Blog is visible" : "Blog is hidden"}</span>
      </label>
      <button className="btn primary" onClick={save}>
        Save settings
      </button>
      <p className="notice">{status}</p>
    </Card>
  );
}

export default function Admin() {
  const [session, setSession] = useState(null),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [section, setSection] = useState("Profile"),
    [status, setStatus] = useState("");
  useEffect(() => {
    supabase?.auth.getSession().then(({ data }) => setSession(data.session));
    const x = supabase?.auth.onAuthStateChange((_, s) => setSession(s));
    return () => x?.data.subscription.unsubscribe();
  }, []);
  async function login(e) {
    e.preventDefault();
    if (!supabase) {
      setStatus("Add Supabase credentials first.");
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setStatus(error?.message || "");
  }
  if (!session)
    return (
      <div className="admin-login">
        <Card>
          <h1 className="display text-2xl">Admin sign in</h1>
          <form onSubmit={login}>
            <label className="field">
              Email
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="field">
              Password
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <button className="btn primary">Sign in</button>
            <p className="notice">
              {status || (!configured ? "Supabase is not configured yet." : "")}
            </p>
          </form>
        </Card>
      </div>
    );
  const sections = [
    "Profile",
    "Skills",
    "Experience",
    "Projects",
    "Certifications",
    "Blog",
    "Resume",
    "Messages",
    "Settings",
  ];
  const content = {
    Profile: <AdminProfile />,
    Skills: <AdminSkills />,
    Experience: <AdminExperience />,
    Projects: <AdminProjects />,
    Certifications: <AdminCertifications />,
    Blog: <AdminBlog />,
    Resume: <AdminResume />,
    Messages: <AdminMessages />,
    Settings: <AdminSettings />,
  };
  return (
    <div className="admin">
      <aside>
        {sections.map((x) => (
          <button
            key={x}
            className={section === x ? "active" : ""}
            onClick={() => setSection(x)}
          >
            {x}
          </button>
        ))}
        <button
          onClick={() => supabase.auth.signOut()}
        >
          <LogOut /> Sign out
        </button>
      </aside>
      <section>
        <h1 className="display mb-8 text-3xl">{section}</h1>
        {content[section] || (
          <Card>
            <p>Select a section to manage.</p>
          </Card>
        )}
      </section>
    </div>
  );
}
