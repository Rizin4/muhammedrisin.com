import { useEffect, useState } from "react";
import { profile as seedProfile } from "../data";
import { supabase, configured, getRows } from "./supabase";

/**
 * Rows from Supabase, falling back to the seed content when Supabase is not
 * configured, the request fails, or the table is empty.
 */
export function useRows(table, seed, { order = "order", ascending = true } = {}) {
  const [rows, setRows] = useState(seed);
  useEffect(() => {
    if (!configured) return;
    let active = true;
    getRows(table, order, ascending)
      .then((data) => active && data?.length && setRows(data))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [table, order, ascending]);
  return rows;
}

// The phone number is left out on purpose: no public page shows it.
const PUBLIC_PROFILE_FIELDS =
  "name,title,photo_url,location,email,github,linkedin,about,stats_json";

export function useProfile() {
  const [person, setPerson] = useState(seedProfile);
  useEffect(() => {
    if (!configured) return;
    let active = true;
    supabase
      .from("profile")
      .select(PUBLIC_PROFILE_FIELDS)
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (!active || !data) return;
        const { stats_json, ...fields } = data;
        const filled = Object.fromEntries(
          Object.entries(fields).filter(([, value]) => value),
        );
        const stats = (stats_json || []).filter(
          (x) => Array.isArray(x) && x.length === 2,
        );
        setPerson({
          ...seedProfile,
          ...filled,
          stats: stats.length ? stats : seedProfile.stats,
        });
      });
    return () => {
      active = false;
    };
  }, []);
  return person;
}
