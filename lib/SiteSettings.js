import "server-only";
import { query } from "@/lib/db";
import { DEFAULT_FESTIVITY, parseFestivity } from "@/utils/festivities";

export const FESTIVITY_CACHE_TAG = "festivity";

// No row yet means the default. A stored value that's no longer valid (an
// effect since removed) shows nothing rather than something unexpected.
export const readFestivity = async () => {
  const [row] = await query(
    `SELECT value FROM site_settings WHERE key = 'festivity'`,
  );
  if (!row) return DEFAULT_FESTIVITY;
  return parseFestivity(row.value) ?? { mode: "off", until: null };
};

export const saveFestivity = (setting) =>
  query(
    `INSERT INTO site_settings (key, value) VALUES ('festivity', $1::jsonb)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
    [JSON.stringify(setting)],
  );
