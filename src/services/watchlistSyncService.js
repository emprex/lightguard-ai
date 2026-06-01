import { supabase } from "../lib/supabaseClient";

function toDatabaseRow(item, userId) {
  return {
    user_id: userId,
    address: item.address,
    label: item.label,
    note: item.note || "",
    title: item.title || "",
    risk_level: item.riskLevel || "",
    score: typeof item.score === "number" ? item.score : null,
    saved_at: item.savedAt || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

function fromDatabaseRow(row) {
  return {
    id: row.id,
    address: row.address,
    label: row.label,
    note: row.note || "",
    title: row.title || "Synced address",
    riskLevel: row.risk_level || "Unknown",
    score: typeof row.score === "number" ? row.score : null,
    savedAt: row.saved_at,
  };
}

export async function getCurrentSession() {
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  return data.session;
}

export async function sendMagicLink(email) {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const redirectTo = window.location.origin;

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: redirectTo,
    },
  });

  if (error) {
    throw error;
  }
}

export async function signOut() {
  if (!supabase) {
    return;
  }

  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}

export function onAuthChange(callback) {
  if (!supabase) {
    return () => {};
  }

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });

  return () => subscription.unsubscribe();
}

export async function fetchCloudWatchlist(userId) {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("watchlist_items")
    .select("*")
    .eq("user_id", userId)
    .order("saved_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data.map(fromDatabaseRow);
}

export async function saveWatchlistItemToCloud(item, userId) {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  if (!userId) {
    throw new Error("You must be signed in first.");
  }

  const row = toDatabaseRow(item, userId);

  const { data, error } = await supabase
    .from("watchlist_items")
    .upsert(row, {
      onConflict: "user_id,address",
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return fromDatabaseRow(data);
}

export async function pushWatchlistToCloud(watchlist, userId) {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const rows = watchlist.map((item) => toDatabaseRow(item, userId));

  if (rows.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("watchlist_items")
    .upsert(rows, {
      onConflict: "user_id,address",
    })
    .select("*")
    .order("saved_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data.map(fromDatabaseRow);
}

export async function deleteCloudWatchlistItem(address, userId) {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { error } = await supabase
    .from("watchlist_items")
    .delete()
    .eq("user_id", userId)
    .eq("address", address);

  if (error) {
    throw error;
  }
}
