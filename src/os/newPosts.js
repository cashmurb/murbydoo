import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase.js";

/* Tracks whether the visitor has seen the latest writing, for the dot on the
   web icon. The mark is kept per browser, so it is a nicety and never
   something the site depends on. */

const KEY = "murb.posts.seen";

function readSeen() {
  try { return localStorage.getItem(KEY) || ""; } catch { return ""; }
}

/* Call this when dump is opened. Timestamps are ISO strings, which compare
   correctly as plain text, so no date parsing is needed. */
export function markPostsSeen(iso) {
  try { localStorage.setItem(KEY, iso || new Date().toISOString()); } catch { /* private window */ }
}

export function useUnreadPosts() {
  const [state, setState] = useState({ count: 0, latest: null });

  useEffect(() => {
    supabase.from("articles")
      .select("title, slug, published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(20)
      .then(({ data }) => {
        const rows = data || [];
        const seen = readSeen();
        const fresh = rows.filter((r) => r.published_at && r.published_at > seen);
        setState({ count: fresh.length, latest: rows[0] || null });
      });
  }, []);

  return state;
}
