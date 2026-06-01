import { supabase } from "../lib/supabaseClient";

function toDatabaseRow(scanResult, userId) {
  return {
    user_id: userId,
    address: scanResult.normalizedAddress || scanResult.rawAddress || "",
    status: scanResult.status,
    title: scanResult.title || "",
    risk_level: scanResult.riskLevel || "",
    score: typeof scanResult.score === "number" ? scanResult.score : null,
    confidence:
      typeof scanResult.riskReport?.confidence === "number"
        ? scanResult.riskReport.confidence
        : null,
    summary: scanResult.summary || "",
    explorer_url: scanResult.explorer?.url || "",
    risk_report: scanResult.riskReport || null,
    scanned_at: scanResult.scannedAt || new Date().toISOString(),
  };
}

function fromDatabaseRow(row) {
  return {
    id: row.id,
    address: row.address,
    status: row.status,
    title: row.title || "Cloud scan",
    riskLevel: row.risk_level || "Unknown",
    score: typeof row.score === "number" ? row.score : null,
    confidence: typeof row.confidence === "number" ? row.confidence : null,
    summary: row.summary || "",
    explorerUrl: row.explorer_url || "",
    riskReport: row.risk_report || null,
    scannedAt: row.scanned_at,
  };
}

export async function saveCloudScan(scanResult, userId) {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  if (!userId) {
    throw new Error("You must be signed in to save cloud scans.");
  }

  if (!scanResult || scanResult.status === "empty") {
    return null;
  }

  const row = toDatabaseRow(scanResult, userId);

  const { data, error } = await supabase
    .from("scan_history_items")
    .insert(row)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return fromDatabaseRow(data);
}

export async function fetchCloudScanHistory(userId, limit = 10) {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  if (!userId) {
    throw new Error("You must be signed in to read cloud scans.");
  }

  const { data, error, count } = await supabase
    .from("scan_history_items")
    .select("*", { count: "exact" })
    .eq("user_id", userId)
    .order("scanned_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  return {
    items: data.map(fromDatabaseRow),
    count: count ?? data.length,
  };
}

export async function deleteCloudScan(scanId, userId) {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { error } = await supabase
    .from("scan_history_items")
    .delete()
    .eq("id", scanId)
    .eq("user_id", userId);

  if (error) {
    throw error;
  }
}
