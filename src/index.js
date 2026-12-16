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

function pruneStarsByWeek(starsByWeek = {}, maxWeeks = 12) {
  if (!isPlainObject(starsByWeek)) return {};
  const cutoffMs = Date.now() - maxWeeks * 7 * 24 * 60 * 60 * 1000;
  const pruned = {};

  for (const [key, dayMap] of Object.entries(starsByWeek)) {
    if (!isPlainObject(dayMap)) continue;
    const isoMatch = key.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoMatch) {
      const ts = Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
      if (ts < cutoffMs) continue;
    }
    const cleanDayMap = {};
    for (const [dk, val] of Object.entries(dayMap)) {
      if (val) cleanDayMap[dk] = true;
    }
    if (Object.keys(cleanDayMap).length > 0) {
      pruned[key] = cleanDayMap;
    }
  }

  return pruned;
}

function normalizeChildGoals(goalsList, maxWeeks = 12) {
  if (!Array.isArray(goalsList)) return null;
  return goalsList.map((g, idx) => {
    if (!isPlainObject(g)) return g;
    const targetNum = Math.min(7, Math.max(1, Number.parseInt(g.targetPerWeek, 10) || 3));
    return {
      id: String(g.id || `goal-${idx}`),
      icon: String(g.icon || "⭐").trim() || "⭐",
      title: String(g.title || "Goal").trim() || "Goal",
      targetPerWeek: targetNum,
      starsByWeek: pruneStarsByWeek(g.starsByWeek, maxWeeks)
    };
  });
}

function applySharedPatch(current = {}, body = {}) {
  const hasTitleIcon = typeof body.titleIcon === "string";
  const nextHamishGoals = Array.isArray(body.hamishGoals)
    ? normalizeChildGoals(body.hamishGoals, 12)
    : (Array.isArray(current.hamishGoals) ? normalizeChildGoals(current.hamishGoals, 12) : null);
  const nextSebGoals = Array.isArray(body.sebGoals)
    ? normalizeChildGoals(body.sebGoals, 12)
    : (Array.isArray(current.sebGoals) ? normalizeChildGoals(current.sebGoals, 12) : null);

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
    hamishGoals: nextHamishGoals,
    sebGoals: nextSebGoals,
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

function parseIcsRrule(rruleStr) {
  if (!rruleStr) return null;
  const parts = {};
  for (const seg of String(rruleStr).split(";")) {
    const eqIdx = seg.indexOf("=");
    if (eqIdx === -1) continue;
    const key = seg.slice(0, eqIdx).trim().toUpperCase();
    const val = seg.slice(eqIdx + 1).trim().toUpperCase();
    parts[key] = val;
  }
  if (!parts.FREQ) return null;
  const interval = Math.max(1, Number.parseInt(parts.INTERVAL || "1", 10) || 1);
  const count = parts.COUNT ? Math.max(1, Number.parseInt(parts.COUNT, 10) || 1) : null;
  let untilDate = null;
  if (parts.UNTIL) {
    const parsedUntil = parseIcsDateValue(parts.UNTIL, {});
    if (parsedUntil && !Number.isNaN(parsedUntil.date.getTime())) {
      untilDate = parsedUntil.date;
    }
  }
  const byDay = parts.BYDAY
    ? parts.BYDAY.split(",").map((d) => d.trim()).filter(Boolean)
    : [];
  const byMonthDay = parts.BYMONTHDAY
    ? parts.BYMONTHDAY.split(",").map((n) => Number.parseInt(n, 10)).filter((n) => !Number.isNaN(n))
    : [];
  const byMonth = parts.BYMONTH
    ? parts.BYMONTH.split(",").map((n) => Number.parseInt(n, 10)).filter((n) => !Number.isNaN(n))
    : [];
  return {
    freq: parts.FREQ,
    interval,
    count,
    untilDate,
    byDay,
    byMonthDay,
    byMonth
  };
}

const ICS_DAY_MAP = {
  SU: 0,
  MO: 1,
  TU: 2,
  WE: 3,
  TH: 4,
  FR: 5,
  SA: 6
};

function expandRruleOccurrences(startDate, rrule, windowStart, windowEnd, maxOccurrences = 400) {
  const occurrences = [];
  const hardLimitDate = rrule.untilDate && rrule.untilDate < windowEnd ? rrule.untilDate : windowEnd;
  const startMs = startDate.getTime();
  let generatedCount = 0;

  if (rrule.freq === "DAILY") {
    for (let step = 0; occurrences.length < maxOccurrences; step++) {
      const cand = new Date(startMs + step * rrule.interval * 86400000);
      if (cand > hardLimitDate) break;
      if (rrule.count && step >= rrule.count) break;
      if (cand >= windowStart) {
        occurrences.push(cand);
      }
    }
    return occurrences;
  }

  if (rrule.freq === "WEEKLY") {
    const allowedDays = rrule.byDay.length
      ? rrule.byDay.map((tok) => ICS_DAY_MAP[tok.slice(-2)]).filter((d) => d !== undefined)
      : [startDate.getUTCDay()];

    const weekStartUtc = new Date(Date.UTC(
      startDate.getUTCFullYear(),
      startDate.getUTCMonth(),
      startDate.getUTCDate() - startDate.getUTCDay(),
      startDate.getUTCHours(),
      startDate.getUTCMinutes(),
      startDate.getUTCSeconds(),
      startDate.getUTCMilliseconds()
    ));

    for (let w = 0; occurrences.length < maxOccurrences; w++) {
      const baseWeek = new Date(weekStartUtc.getTime() + w * rrule.interval * 7 * 86400000);
      if (baseWeek > hardLimitDate) break;
      for (const dow of allowedDays) {
        const cand = new Date(baseWeek.getTime() + dow * 86400000);
        if (cand.getTime() < startMs) continue;
        generatedCount += 1;
        if (rrule.count && generatedCount > rrule.count) return occurrences;
        if (rrule.untilDate && cand > rrule.untilDate) return occurrences;
        if (cand >= windowStart && cand <= hardLimitDate) {
          occurrences.push(cand);
          if (occurrences.length >= maxOccurrences) return occurrences;
        }
      }
    }
    return occurrences;
  }

  if (rrule.freq === "MONTHLY") {
    const targetDay = rrule.byMonthDay.length ? rrule.byMonthDay[0] : startDate.getUTCDate();
    for (let m = 0; occurrences.length < maxOccurrences; m++) {
      const monthIndex = startDate.getUTCMonth() + m * rrule.interval;
      const year = startDate.getUTCFullYear() + Math.floor(monthIndex / 12);
      const month = ((monthIndex % 12) + 12) % 12;
      const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
      const day = Math.min(targetDay, daysInMonth);
      const cand = new Date(Date.UTC(
        year,
        month,
        day,
        startDate.getUTCHours(),
        startDate.getUTCMinutes(),
        startDate.getUTCSeconds(),
        startDate.getUTCMilliseconds()
      ));
      if (cand > hardLimitDate) break;
      if (cand.getTime() < startMs) continue;
      generatedCount += 1;
      if (rrule.count && generatedCount > rrule.count) break;
      if (rrule.untilDate && cand > rrule.untilDate) break;
      if (cand >= windowStart && cand <= hardLimitDate) {
        occurrences.push(cand);
      }
    }
    return occurrences;
  }

  if (rrule.freq === "YEARLY") {
    const month = rrule.byMonth.length ? rrule.byMonth[0] - 1 : startDate.getUTCMonth();
    const day = rrule.byMonthDay.length ? rrule.byMonthDay[0] : startDate.getUTCDate();
    for (let y = 0; occurrences.length < maxOccurrences; y++) {
      const year = startDate.getUTCFullYear() + y * rrule.interval;
      const cand = new Date(Date.UTC(
        year,
        month,
        day,
        startDate.getUTCHours(),
        startDate.getUTCMinutes(),
        startDate.getUTCSeconds(),
        startDate.getUTCMilliseconds()
      ));
      if (cand > hardLimitDate) break;
      if (cand.getTime() < startMs) continue;
      generatedCount += 1;
      if (rrule.count && generatedCount > rrule.count) break;
      if (rrule.untilDate && cand > rrule.untilDate) break;
      if (cand >= windowStart && cand <= hardLimitDate) {
        occurrences.push(cand);
      }
    }
    return occurrences;
  }

  if (startDate >= windowStart && startDate <= hardLimitDate) {
    occurrences.push(new Date(startMs));
  }
  return occurrences;
}

function parseIcsEvents(icsText, { memberId, stripNotes = true, hideLocation = false } = {}) {
  const unfolded = unfoldIcsLines(icsText);
  const lines = unfolded.split("\n");
  const rawEvents = [];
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
        dtend: null,
        rrule: "",
        recurrenceId: null,
        exdates: []
      };
      continue;
    }

    if (line === "END:VEVENT") {
      if (current && current.dtstart) {
        rawEvents.push(current);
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
    else if (parsedLine.name === "RRULE") current.rrule = parsedLine.value;
    else if (parsedLine.name === "RECURRENCE-ID") current.recurrenceId = parsedLine;
    else if (parsedLine.name === "EXDATE") {
      for (const token of String(parsedLine.value || "").split(",")) {
        const cleaned = token.trim();
        if (cleaned) current.exdates.push({ value: cleaned, params: parsedLine.params || {} });
      }
    }
  }

  const windowStart = new Date(Date.UTC(2025, 0, 1, 0, 0, 0, 0));
  const windowEnd = new Date(Date.UTC(2027, 11, 31, 23, 59, 59, 999));

  const excludedByUid = new Map();
  const overridesByUid = new Map();

  for (const item of rawEvents) {
    if (!item.uid) continue;
    if (item.exdates.length) {
      const set = excludedByUid.get(item.uid) || new Set();
      for (const ex of item.exdates) {
        const exParsed = parseIcsDateValue(ex.value, ex.params);
        if (exParsed && !Number.isNaN(exParsed.date.getTime())) {
          set.add(exParsed.date.toISOString().slice(0, 10));
          set.add(String(exParsed.date.getTime()));
        }
      }
      excludedByUid.set(item.uid, set);
    }
    if (item.recurrenceId) {
      const recParsed = parseIcsDateValue(item.recurrenceId.value, item.recurrenceId.params);
      if (recParsed && !Number.isNaN(recParsed.date.getTime())) {
        const set = overridesByUid.get(item.uid) || new Set();
        set.add(recParsed.date.toISOString().slice(0, 10));
        set.add(String(recParsed.date.getTime()));
        overridesByUid.set(item.uid, set);
      }
    }
  }

  const events = [];
  rawEvents.forEach((item, idx) => {
    const startParsed = parseIcsDateValue(item.dtstart.value, item.dtstart.params);
    if (!startParsed || Number.isNaN(startParsed.date.getTime())) return;

    const endParsed = item.dtend
      ? parseIcsDateValue(item.dtend.value, item.dtend.params)
      : null;

    const allDay = Boolean(
      startParsed.allDay ||
      item.dtstart.params?.VALUE === "DATE" ||
      (endParsed && endParsed.allDay)
    );

    let defaultEndDate;
    if (endParsed && !Number.isNaN(endParsed.date.getTime())) {
      defaultEndDate = endParsed.date;
    } else if (allDay) {
      defaultEndDate = new Date(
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
      defaultEndDate = new Date(startParsed.date.getTime() + 60 * 60 * 1000);
    }

    const durationMs = Math.max(0, defaultEndDate.getTime() - startParsed.date.getTime());
    const parsedRrule = !item.recurrenceId && item.rrule ? parseIcsRrule(item.rrule) : null;

    const occurrenceStarts = parsedRrule
      ? expandRruleOccurrences(startParsed.date, parsedRrule, windowStart, windowEnd)
      : [startParsed.date];

    const excludedSet = item.uid ? excludedByUid.get(item.uid) : null;
    const overrideSet = !item.recurrenceId && item.uid ? overridesByUid.get(item.uid) : null;

    for (const occStart of occurrenceStarts) {
      const occDayKey = occStart.toISOString().slice(0, 10);
      const occMsKey = String(occStart.getTime());
      if (excludedSet && (excludedSet.has(occDayKey) || excludedSet.has(occMsKey))) {
        continue;
      }
      if (overrideSet && (overrideSet.has(occDayKey) || overrideSet.has(occMsKey))) {
        continue;
      }

      const occEnd = new Date(occStart.getTime() + durationMs);
      const baseId = item.uid || `${memberId}-${startParsed.date.getTime()}-${idx}`;
      const occId = parsedRrule ? `${baseId}-${occDayKey}` : baseId;

      events.push({
        id: occId,
        memberId,
        title: unescapeIcsText(item.summary || "Busy"),
        start: occStart.toISOString(),
        end: occEnd.toISOString(),
        allDay,
        location: hideLocation ? "" : unescapeIcsText(item.location || ""),
        notes: stripNotes ? "" : unescapeIcsText(item.description || "")
      });
    }
  });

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
