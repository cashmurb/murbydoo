import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase.js";

const KEY = "murb.posts.seen";

function readSeen() {
  try { return localStorage.getItem(KEY) || ""; } catch { return ""; }
}

export function markPostsSeen(iso) {
  try { localStorage.setItem(KEY, iso || new Date().toISOString()); } catch { return; }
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
