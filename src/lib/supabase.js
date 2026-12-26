import { createClient } from "@supabase/supabase-js";
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const configured = Boolean(url && key);
export const supabase = configured ? createClient(url, key) : null;
export async function getRows(table, order = "order", ascending = true) {
  if (!supabase) return null;
  let q = supabase.from(table).select("*");
  if (order) q = q.order(order, { ascending, nullsFirst: false });
  const { data, error } = await q;
  if (error) throw error;
  return data;
}
