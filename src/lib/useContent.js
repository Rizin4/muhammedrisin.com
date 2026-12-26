import { useEffect, useState } from "react";
import { supabase, configured, getRows } from "./supabase";

// Kept for the visit, so going back to a page shows its content at once while
// a fresh copy loads.
const cache = new Map();

function useQuery(key, load, refresh) {
  const [result, setResult] = useState({ key });
  useEffect(() => {
    let active = true;
    const finish = (next) => active && setResult({ key, ...next });
    if (!configured) finish({ status: "error" });
    else
      load()
        .then((data) => {
          cache.set(key, data);
          finish({ status: "ready" });
        })
        .catch(() => finish({ status: "error" }));
    return () => {
      active = false;
    };
    // `key` identifies the query, `load` is a new function on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, refresh]);
  const data = cache.get(key);
  // Content already on screen is worth more than an error about refreshing it.
  const status = data !== undefined ? "ready" : (result.key === key && result.status) || "loading";
  return { data, status };
}

/** All rows of a table, with status "loading", "ready" or "error". */
export function useRows(table, { order = "order", ascending = true } = {}) {
  const { data, status } = useQuery(table, () => getRows(table, order, ascending));
  return { rows: data || [], status };
}

export function usePost(slug) {
  const { data, status } = useQuery(`posts/${slug}`, async () => {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();
    if (error) throw error;
    return data;
  });
  return { post: data, status };
}

// The phone number is left out on purpose: no public page shows it.
const PUBLIC_PROFILE_FIELDS =
  "name,title,headline,intro,photo_url,location,email,github,linkedin,about,stats_json";

/** Loads again when `refresh` changes, so admin edits show without a reload. */
export function useProfile(refresh) {
  const { data, status } = useQuery(
    "profile",
    async () => {
      const { data, error } = await supabase
        .from("profile")
        .select(PUBLIC_PROFILE_FIELDS)
        .order("id")
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    refresh,
  );
  const stats = (data?.stats_json || []).filter(
    (x) => Array.isArray(x) && x.length === 2,
  );
  return { ...data, stats, status };
}
