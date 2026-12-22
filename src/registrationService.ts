import { DEFAULT_SITE_SETTINGS, readDatabase, writeDatabase } from "./dbService";
import type { Registration, SiteSettings } from "./types";

const KIRIMI_BASE_URL = "https://api.kirimi.id";
const KIRIMI_TIMEOUT_MS = 30_000;
const KIRIMI_META_TIMEOUT_MS = 12_000;

export async function saveNewRegistration(reg: Registration): Promise<void> {
  const db = readDatabase();
  db.registrations.unshift(reg);
  writeDatabase(db);
}

export async function recordRegistrationWaStatus(
  id: string,
  statusText: string,
  sent: boolean
): Promise<void> {
  const safeStatus = statusText.slice(0, 80);
  try {
    const db = readDatabase();
    const idx = db.registrations.findIndex((r) => r.id === id);
    if (idx !== -1) {
      db.registrations[idx].waNotifiedAt = sent ? new Date().toISOString() : null;
      db.registrations[idx].waNotifyStatus = safeStatus;
      writeDatabase(db);
    }
  } catch {
    // non-fatal
  }
}

function formatRupiahId(value: number): string {
  return `Rp ${Math.round(Number(value) || 0).toLocaleString("id-ID")}`;
}

function formatWibNow(): string {
  try {
    return (
      new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date()) + " WIB"
    );
  } catch {
    return new Date().toISOString();
  }
}

function normalizeWaReceiver(raw: string): string | null {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return null;
  if (trimmed.endsWith("@g.us")) {
    return /^[a-zA-Z0-9._-]+@g\.us$/.test(trimmed) ? trimmed : null;
  }
  let digits = trimmed.replace(/[\s\-()+]/g, "");
  if (!/^\d+$/.test(digits)) return null;
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  if (digits.length < 8 || digits.length > 16) return null;
  return digits;
}

function parseAdminWaReceivers(rawNumbers: string | undefined, fallbackNumber?: string): string[] {
  const source = String(rawNumbers || "").trim() || String(fallbackNumber || "").trim();
  if (!source) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of source.split(/[\n,;]+/)) {
    const normalized = normalizeWaReceiver(part);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(normalized);
    }
  }
  return result.slice(0, 10);
}

function renderRegistrationWaMessage(
  template: string | undefined,
  reg: {
    referenceCode: string;
    fullName: string;
    nik: string;
    email: string;
    whatsapp: string;
    branchName: string;
    packageName: string;
    packageSpeed: string;
    priceSnapshot: number;
    ppnPercentSnapshot: number;
    totalPriceSnapshot: number;
    address: string;
    coordinatesRaw: string;
    latitude: number | null;
    longitude: number | null;
  }
): string {
  const tpl =
    template && template.trim().length > 0
      ? template
      : DEFAULT_SITE_SETTINGS.registrationWaTemplate || "";

  const mapsUrl =
    reg.latitude !== null && reg.longitude !== null
      ? `https://www.google.com/maps?q=${reg.latitude},${reg.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          reg.coordinatesRaw || reg.address
        )}`;

  const ppnAmount = Math.round((reg.priceSnapshot * reg.ppnPercentSnapshot) / 100);
  const replacements: Record<string, string> = {
    "{{kode_ref}}": reg.referenceCode,
    "{{nama}}": reg.fullName,
    "{{nik}}": reg.nik,
    "{{email}}": reg.email,
    "{{whatsapp}}": reg.whatsapp,
    "{{cabang}}": reg.branchName,
    "{{paket}}": reg.packageName,
    "{{kecepatan}}": reg.packageSpeed,
    "{{harga}}": formatRupiahId(reg.priceSnapshot),
    "{{ppn}}": `${reg.ppnPercentSnapshot}% (${formatRupiahId(ppnAmount)})`,
    "{{total}}": formatRupiahId(reg.totalPriceSnapshot),
    "{{alamat}}": reg.address,
    "{{koordinat}}": reg.coordinatesRaw || "-",
    "{{maps_url}}": mapsUrl,
    "{{waktu}}": formatWibNow(),
  };

  let out = tpl;
  for (const [token, value] of Object.entries(replacements)) {
    out = out.split(token).join(value);
  }
  return out;
}

async function resolveKirimiDeviceId(
  preferred: string,
  userCode: string,
  secret: string,
  defaultDeviceId: string
): Promise<string> {
  const explicit = (preferred || defaultDeviceId || "").trim();
  if (explicit) return explicit;
  try {
    const res = await fetch(`${KIRIMI_BASE_URL}/v1/list-devices`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_code: userCode, secret, page: 1, limit: 20 }),
      signal: AbortSignal.timeout(KIRIMI_META_TIMEOUT_MS),
    });
    const body = await res.json().catch(() => ({} as any));
    const list = Array.isArray(body?.data)
      ? body.data
      : Array.isArray(body?.data?.devices)
      ? body.data.devices
      : Array.isArray(body?.data?.items)
      ? body.data.items
      : [];
    const connected = list.find((d: any) => {
      const s = String(d?.status || d?.connection_status || "").toLowerCase();
      return s === "connected" || s === "open" || s === "ready";
    });
    const chosen = connected || list[0];
    return chosen ? String(chosen.device_id || chosen.id || "").trim() : "";
  } catch {
    return "";
  }
}

export async function sendRegistrationWaNotification(
  settings: SiteSettings,
  reg: {
    referenceCode: string;
    fullName: string;
    nik: string;
    email: string;
    whatsapp: string;
    branchName: string;
    packageName: string;
    packageSpeed: string;
    priceSnapshot: number;
    ppnPercentSnapshot: number;
    totalPriceSnapshot: number;
    address: string;
    coordinatesRaw: string;
    latitude: number | null;
    longitude: number | null;
  }
): Promise<{
  ok: boolean;
  statusText: string;
}> {
  if (settings.registrationWaEnabled === false) {
    return { ok: false, statusText: "disabled" };
  }

  const userCode = (process.env.KIRIMI_USER_CODE || "").trim();
  const secret = (process.env.KIRIMI_SECRET || "").trim();
  const defaultDeviceId = (process.env.KIRIMI_DEVICE_ID || "").trim();

  if (!userCode || !secret) {
    return { ok: false, statusText: "kirimi_not_configured" };
  }

  const receivers = parseAdminWaReceivers(settings.registrationWaAdminNumbers, settings.whatsapp);
  if (receivers.length === 0) {
    return { ok: false, statusText: "no_receiver" };
  }

  const deviceId = await resolveKirimiDeviceId(
    settings.registrationWaDeviceId || "",
    userCode,
    secret,
    defaultDeviceId
  );
  if (!deviceId) {
    return { ok: false, statusText: "device_missing" };
  }

  const messageText = renderRegistrationWaMessage(settings.registrationWaTemplate, reg);
  let sentCount = 0;
  let failedCount = 0;

  for (let i = 0; i < receivers.length; i++) {
    const receiver = receivers[i];
    const clientMsgId = `reg_${reg.referenceCode}_${Date.now()}_${i}`
      .replace(/[^a-zA-Z0-9._:-]/g, "_")
      .slice(0, 128);
    try {
      const res = await fetch(`${KIRIMI_BASE_URL}/v1/send-message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": clientMsgId,
        },
        body: JSON.stringify({
          user_code: userCode,
          secret,
          device_id: deviceId,
          receiver,
          message: messageText,
          clientMsgId,
        }),
        signal: AbortSignal.timeout(KIRIMI_TIMEOUT_MS),
      });
      const body = await res.json().catch(() => ({} as any));
      if (Boolean(body?.success)) sentCount++;
      else failedCount++;
    } catch {
      failedCount++;
    }
  }

  const statusText =
    sentCount > 0 && failedCount === 0
      ? `sent (${sentCount}/${receivers.length})`
      : sentCount > 0
      ? `partial (${sentCount}/${receivers.length})`
      : "failed";

  return { ok: sentCount > 0, statusText };
}
