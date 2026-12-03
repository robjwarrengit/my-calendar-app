const SHARED_STATE_KEY = "shared_v1";

const FEED_MAP = {
  family: "ICS_URL_FAMILY",
  nat: "ICS_URL_NAT",
  rob: "ICS_URL_ROB",
  hamish: "ICS_URL_HAMISH",
  seb: "ICS_URL_SEB"
};

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extraHeaders
    }
  });
}

function isPlainObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function mergeOfficeFlags(base = {}, patch = {}) {
  const next = { ...base };
  for (const [dayKey, flags] of Object.entries(patch || {})) {
    if (!isPlainObject(flags)) continue;
    const prevDay = isPlainObject(next[dayKey]) ? next[dayKey] : {};
    next[dayKey] = {
      ...prevDay,
      ...(flags.nat === "office" || flags.nat === "wfh" ? { nat: flags.nat } : {}),
      ...(flags.rob === "office" || flags.rob === "wfh" ? { rob: flags.rob } : {})
    };
  }
  return next;
}

function applySharedPatch(current = {}, body = {}) {
  const hasTitleIcon = typeof body.titleIcon === "string";
  return {
    officeFlags: mergeOfficeFlags(current.officeFlags, body.officeFlags),
    morningRoutine: Array.isArray(body.morningRoutine) ? body.morningRoutine : (current.morningRoutine || null),
    afternoonRoutine: Array.isArray(body.afternoonRoutine) ? body.afternoonRoutine : (current.afternoonRoutine || null),
    lastRoutineDateKey: typeof body.lastRoutineDateKey === "string"
      ? body.lastRoutineDateKey
      : (current.lastRoutineDateKey || null),
    todos: Array.isArray(body.todos) ? body.todos : (current.todos || null),
    shoppingList: Array.isArray(body.shoppingList) ? body.shoppingList : (current.shoppingList || null),
    plans: Array.isArray(body.plans) ? body.plans : (current.plans || null),
    titleIcon: hasTitleIcon
      ? body.titleIcon.trim()
      : (typeof current.titleIcon === "string" ? current.titleIcon : null),
    bannerColor: typeof body.bannerColor === "string" && body.bannerColor.trim()
      ? body.bannerColor.trim()
      : (current.bannerColor || null),
    memberColors: isPlainObject(body.memberColors)
      ? { ...(current.memberColors || {}), ...body.memberColors }
      : (current.memberColors || null),
    updatedAt: Date.now()
  };
}

export async function handleFamilyStateRequest(request, env) {
  if (!env.FAMILY_STATE) {
    return jsonResponse({ error: "FAMILY_STATE KV binding missing" }, 500);
  }

  if (request.method === "GET") {
    const stored = (await env.FAMILY_STATE.get(SHARED_STATE_KEY, "json")) || {};
    return jsonResponse({ state: stored, syncedAt: Date.now() });
  }

  if (request.method === "POST") {
    let body = {};
    try {
      body = await request.json();
    } catch (_) {
      return jsonResponse({ error: "Invalid JSON body" }, 400);
    }

    const current = (await env.FAMILY_STATE.get(SHARED_STATE_KEY, "json")) || {};
    const merged = applySharedPatch(current, body);
    await env.FAMILY_STATE.put(SHARED_STATE_KEY, JSON.stringify(merged));

    return jsonResponse({ state: merged, syncedAt: merged.updatedAt });
  }

  return jsonResponse({ error: "Method not allowed" }, 405);
}

function mapWmoWeather(code, isDay = 1, windKmh = 0) {
  const c = Number(code);
  const breezy = Number(windKmh) >= 24;

  if (c === 0) {
    return {
      icon: isDay ? "☀️" : "🌙",
      condition: breezy ? "Clear & Breezy" : (isDay ? "Sunny" : "Clear Sky")
    };
  }
  if (c === 1 || c === 2) {
    return {
      icon: isDay ? "⛅" : "☁️",
      condition: breezy ? "Partly Cloudy & Breezy" : "Partly Cloudy"
    };
  }
  if (c === 3) {
    return { icon: "☁️", condition: "Overcast" };
  }
  if (c === 45 || c === 48) {
    return { icon: "🌫️", condition: "Foggy" };
  }
  if ([51, 53, 55, 56, 57].includes(c)) {
    return { icon: "🌦️", condition: "Light Drizzle" };
  }
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(c)) {
    return { icon: "🌧️", condition: c >= 65 || c === 82 ? "Heavy Rain" : "Showers" };
  }
  if ([95, 96, 99].includes(c)) {
    return { icon: "⛈️", condition: "Thunderstorms" };
  }
  return { icon: isDay ? "🌤️" : "🌙", condition: "Sydney" };
}

async function fetchSydneyWeatherPayload(forceRefresh = false) {
  const apiUrl = "https://api.open-meteo.com/v1/forecast?latitude=-33.8688&longitude=151.2093&current=temperature_2m,weather_code,wind_speed_10m,is_day&timezone=Australia%2FSydney";
  const targetUrl = forceRefresh ? `${apiUrl}&_cb=${Date.now()}` : apiUrl;

  const res = await fetch(targetUrl, {
    cf: forceRefresh
      ? { cacheTtl: 0, cacheEverything: false }
      : { cacheTtl: 900, cacheEverything: true }
  });

  if (!res.ok) {
    throw new Error(`Weather HTTP ${res.status}`);
  }

  const data = await res.json();
  const cur = data?.current || {};
  const tempC = typeof cur.temperature_2m === "number" ? Math.round(cur.temperature_2m) : null;
  const windKmh = typeof cur.wind_speed_10m === "number" ? Math.round(cur.wind_speed_10m) : 0;
  const mapped = mapWmoWeather(cur.weather_code, cur.is_day ?? 1, windKmh);

  return {
    city: "Sydney",
    tempC: tempC !== null ? tempC : 22,
    condition: mapped.condition,
    icon: mapped.icon,
    windKmh,
    updatedAt: Date.now()
  };
}

function unfoldIcsLines(icsText) {
  return String(icsText || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\n[ \t]/g, "");
}

function unescapeIcsText(val) {
  return String(val || "")
    .replace(/\\n/gi, "\n")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .replace(/\\\\/g, "\\");
}

function parseIcsDateValue(rawVal, params = {}) {
  const clean = String(rawVal || "").trim();
  if (!clean) return null;

  const dateOnlyMatch = clean.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (dateOnlyMatch) {
    const y = Number(dateOnlyMatch[1]);
    const m = Number(dateOnlyMatch[2]) - 1;
    const d = Number(dateOnlyMatch[3]);
    return {
      date: new Date(Date.UTC(y, m, d, 0, 0, 0, 0)),
      allDay: true
    };
  }

  const dtMatch = clean.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/i);
  if (dtMatch) {
    const y = Number(dtMatch[1]);
    const m = Number(dtMatch[2]) - 1;
    const d = Number(dtMatch[3]);
    const hh = Number(dtMatch[4]);
    const mm = Number(dtMatch[5]);
    const ss = Number(dtMatch[6]);
    const isUtc = Boolean(dtMatch[7]);

    if (isUtc) {
      return {
        date: new Date(Date.UTC(y, m, d, hh, mm, ss, 0)),
        allDay: false
      };
    }

    const tz = params.TZID || "Australia/Sydney";
    const isoNaive = `${String(y).padStart(4, "0")}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
    const parsedLocal = new Date(isoNaive);
    if (!Number.isNaN(parsedLocal.getTime())) {
      try {
        const utcGuess = new Date(Date.UTC(y, m, d, hh, mm, ss, 0));
        const fmt = new Intl.DateTimeFormat("en-CA", {
          timeZone: tz,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false
        });
        const parts = Object.fromEntries(
          fmt.formatToParts(utcGuess)
            .filter((p) => p.type !== "literal")
            .map((p) => [p.type, p.value])
        );
        const asTzMs = Date.UTC(
          Number(parts.year),
          Number(parts.month) - 1,
          Number(parts.day),
          Number(parts.hour) === 24 ? 0 : Number(parts.hour),
          Number(parts.minute),
          Number(parts.second),
          0
        );
        const offsetMs = asTzMs - utcGuess.getTime();
        return {
          date: new Date(utcGuess.getTime() - offsetMs),
          allDay: false
        };
      } catch (_) {
        return { date: parsedLocal, allDay: false };
      }
    }
  }

  const fallback = new Date(clean);
  if (!Number.isNaN(fallback.getTime())) {
    return { date: fallback, allDay: false };
  }
  return null;
}

function parseIcsLine(line) {
  const colonIdx = line.indexOf(":");
  if (colonIdx === -1) return null;
  const left = line.slice(0, colonIdx);
  const value = line.slice(colonIdx + 1);
  const segments = left.split(";");
  const name = segments[0].trim().toUpperCase();
  const params = {};
  for (let i = 1; i < segments.length; i++) {
    const eqIdx = segments[i].indexOf("=");
    if (eqIdx !== -1) {
      const k = segments[i].slice(0, eqIdx).trim().toUpperCase();
      const v = segments[i].slice(eqIdx + 1).trim().replace(/^"|"$/g, "");
      params[k] = v;
    }
  }
  return { name, params, value };
}

function parseIcsEvents(icsText, { memberId, stripNotes = true, hideLocation = false } = {}) {
  const unfolded = unfoldIcsLines(icsText);
  const lines = unfolded.split("\n");
  const events = [];
  let current = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line === "BEGIN:VEVENT") {
      current = {
        uid: "",
        summary: "",
        description: "",
        location: "",
        dtstart: null,
        dtend: null
      };
      continue;
    }

    if (line === "END:VEVENT") {
      if (current && current.dtstart) {
        const startParsed = parseIcsDateValue(current.dtstart.value, current.dtstart.params);
        if (startParsed && !Number.isNaN(startParsed.date.getTime())) {
          const endParsed = current.dtend
            ? parseIcsDateValue(current.dtend.value, current.dtend.params)
            : null;

          const allDay = Boolean(
            startParsed.allDay ||
            current.dtstart.params?.VALUE === "DATE" ||
            (endParsed && endParsed.allDay)
          );

          let endDate;
          if (endParsed && !Number.isNaN(endParsed.date.getTime())) {
            endDate = endParsed.date;
          } else if (allDay) {
            endDate = new Date(
              Date.UTC(
                startParsed.date.getUTCFullYear(),
                startParsed.date.getUTCMonth(),
                startParsed.date.getUTCDate(),
                23,
                59,
                59,
                999
              )
            );
          } else {
            endDate = new Date(startParsed.date.getTime() + 60 * 60 * 1000);
          }

          events.push({
            id: current.uid || `${memberId}-${startParsed.date.getTime()}-${events.length}`,
            memberId,
            title: unescapeIcsText(current.summary || "Busy"),
            start: startParsed.date.toISOString(),
            end: endDate.toISOString(),
            allDay,
            location: hideLocation ? "" : unescapeIcsText(current.location || ""),
            notes: stripNotes ? "" : unescapeIcsText(current.description || "")
          });
        }
      }
      current = null;
      continue;
    }

    if (!current) continue;

    const parsedLine = parseIcsLine(line);
    if (!parsedLine) continue;

    if (parsedLine.name === "UID") current.uid = parsedLine.value;
    else if (parsedLine.name === "SUMMARY") current.summary = parsedLine.value;
    else if (parsedLine.name === "DESCRIPTION") current.description = parsedLine.value;
    else if (parsedLine.name === "LOCATION") current.location = parsedLine.value;
    else if (parsedLine.name === "DTSTART") current.dtstart = parsedLine;
    else if (parsedLine.name === "DTEND") current.dtend = parsedLine;
  }

  return events;
}

async function fetchCalendarEventsPayload(request, env) {
  const url = new URL(request.url);
  const stripNotes = url.searchParams.get("stripNotes") !== "0";
  const hideLocation = url.searchParams.get("hideLocation") === "1";
  const forceRefresh = url.searchParams.get("refresh") === "1";

  const feeds = [];
  const events = [];

  for (const [memberId, secretName] of Object.entries(FEED_MAP)) {
    const rawUrl = String(env[secretName] || "").trim().replace(/^["']|["']$/g, "");
    if (!rawUrl) {
      feeds.push({ memberId, status: "unconfigured" });
      continue;
    }

    const feedUrl = rawUrl.replace(/^webcals?:\/\//i, "https://");

    try {
      const targetUrl = forceRefresh
        ? `${feedUrl}${feedUrl.includes("?") ? "&" : "?"}_cb=${Date.now()}`
        : feedUrl;

      const res = await fetch(targetUrl, {
        cf: forceRefresh
          ? { cacheTtl: 0, cacheEverything: false }
          : { cacheTtl: 300, cacheEverything: true }
      });

      if (!res.ok) {
        feeds.push({ memberId, status: `error:${res.status}` });
        continue;
      }

      const icsText = await res.text();
      const parsed = parseIcsEvents(icsText, { memberId, stripNotes, hideLocation });
      events.push(...parsed);
      feeds.push({ memberId, status: "ok", count: parsed.length });
    } catch (err) {
      feeds.push({ memberId, status: `fetch_error:${err?.message || "unknown"}` });
    }
  }

  return {
    events,
    feeds,
    syncedAt: Date.now()
  };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/api/family-state") {
      return await handleFamilyStateRequest(request, env);
    }

    if (url.pathname === "/api/weather") {
      if (request.method !== "GET") {
        return jsonResponse({ error: "Method not allowed" }, 405);
      }
      try {
        const forceRefresh = url.searchParams.get("refresh") === "1";
        const weather = await fetchSydneyWeatherPayload(forceRefresh);
        return jsonResponse(weather);
      } catch (err) {
        return jsonResponse({
          city: "Sydney",
          tempC: 22,
          condition: "Sunny & Breezy",
          icon: "☀️",
          fallback: true,
          error: err?.message || "Weather unavailable"
        });
      }
    }

    if (url.pathname === "/api/calendar/events") {
      if (request.method !== "GET") {
        return jsonResponse({ error: "Method not allowed" }, 405);
      }
      try {
        const payload = await fetchCalendarEventsPayload(request, env);
        return jsonResponse(payload);
      } catch (err) {
        return jsonResponse({ error: err?.message || "Failed to load calendar events" }, 500);
      }
    }

    if (env.ASSETS) {
      return await env.ASSETS.fetch(request);
    }

    return new Response("Not found", { status: 404 });
  }
};
