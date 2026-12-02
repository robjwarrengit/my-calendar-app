<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="my-family-calendar" />
  <title>The Warren Family · my-family-calendar</title>
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/manifest.webmanifest" />
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body {
      background-color: #F8FAFC;
      color: #0F172A;
      -webkit-tap-highlight-color: transparent;
    }
    .smooth-scroll {
      -webkit-overflow-scrolling: touch;
      scroll-behavior: auto;
    }
    @keyframes rewardPopFlash {
      0% { opacity: 0; transform: scale(0.72); }
      18% { opacity: 1; transform: scale(1.06); }
      72% { opacity: 1; transform: scale(1); }
      100% { opacity: 0; transform: scale(0.95); }
    }
    .reward-flash {
      animation: rewardPopFlash 1.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
  </style>
</head>
<body class="min-h-screen flex flex-col">
  <!-- Sticky Top Dashboard Header -->
  <header id="topHeaderBanner" class="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3 shrink-0 transition-colors">
    <div class="max-w-[1680px] mx-auto flex flex-wrap items-center justify-between gap-4">
      <!-- Top-Left Calendar Title + Funny Icon/Emoji -->
      <div class="flex items-center gap-2.5">
        <h1 class="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-900 leading-tight">The Warren Family</h1>
        <span id="headerTitleIcon" class="text-2xl sm:text-3xl leading-none select-none" aria-hidden="true">🐨</span>
      </div>

      <!-- Top-Right Weather (Left) + Time/Date (Far Top-Right) -->
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2.5 bg-amber-50/80 border border-amber-200/80 rounded-2xl px-3.5 py-2">
          <span class="text-xl leading-none">☀️</span>
          <div>
            <div class="text-sm font-extrabold text-slate-900 leading-tight">22°C</div>
            <div class="text-xs text-slate-500 leading-tight">Sunny &amp; Breezy</div>
          </div>
        </div>

        <div class="text-right">
          <div id="liveClock" class="text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900 leading-none">20:15</div>
          <div id="liveDateLine" class="text-sm font-semibold text-slate-600 mt-1">Friday 27 Nov</div>
        </div>
      </div>
    </div>
  </header>

  <!-- Body with Left Rail + Main Workspace -->
  <div class="flex-1 flex max-w-[1680px] w-full mx-auto min-h-0 h-[calc(100vh-76px)] overflow-hidden">
    <!-- Left Vertical Navigation Rail -->
    <aside class="w-24 sm:w-28 shrink-0 border-r border-slate-200/80 bg-white/85 p-2.5 flex flex-col justify-between">
      <div class="flex flex-col gap-1.5">
        <button id="navSchedule" onclick="setActiveSection('schedule')" class="flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-2xl bg-sky-50 text-sky-700 border border-sky-200/80 transition">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          <span class="text-xs font-bold">Schedule</span>
        </button>

        <button id="navRoutines" onclick="setActiveSection('routines')" class="flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-2xl text-slate-600 hover:bg-slate-100 transition">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="5"></circle>
            <line x1="12" y1="1" x2="12" y2="3"></line>
            <line x1="12" y1="21" x2="12" y2="23"></line>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
            <line x1="1" y1="12" x2="3" y2="12"></line>
            <line x1="21" y1="12" x2="23" y2="12"></line>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
          </svg>
          <span class="text-xs font-semibold">Routines</span>
        </button>

        <button id="navShopping" onclick="setActiveSection('shopping')" class="relative flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-2xl text-slate-600 hover:bg-slate-100 transition">
          <span id="shoppingBadge" class="absolute top-2 right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center">0</span>
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <span class="text-xs font-semibold text-center leading-tight">Shopping List</span>
        </button>

        <button id="navTodo" onclick="setActiveSection('todo')" class="relative flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-2xl text-slate-600 hover:bg-slate-100 transition">
          <span id="todoBadge" class="absolute top-2 right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">0</span>
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 11 12 14 22 4"></polyline>
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
          </svg>
          <span class="text-xs font-semibold">To-Do</span>
        </button>

        <button id="navPlans" onclick="setActiveSection('plans')" class="flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-2xl text-slate-600 hover:bg-slate-100 transition">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 8h1a4 4 0 0 1 0 8h-1"></path>
            <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>
            <line x1="6" y1="1" x2="6" y2="4"></line>
            <line x1="10" y1="1" x2="10" y2="4"></line>
            <line x1="14" y1="1" x2="14" y2="4"></line>
          </svg>
          <span class="text-xs font-semibold">Plans</span>
        </button>

        <button id="navSettings" onclick="setActiveSection('settings')" class="flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-2xl text-slate-600 hover:bg-slate-100 transition">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l-.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
          <span class="text-xs font-semibold text-center leading-tight">Settings &amp; Sync</span>
        </button>
      </div>

      <!-- Sync Button + Sync Time in Left Menu -->
      <div class="mt-4 flex flex-col items-center gap-1.5">
        <button onclick="manualSyncAll()" class="w-full flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-2xl bg-slate-50 text-slate-700 border border-slate-200/90 hover:bg-slate-100 active:scale-[0.99] transition">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
          </svg>
          <span class="text-xs font-bold">Sync</span>
        </button>
        <div id="syncMeta" class="text-[11px] font-medium text-slate-400 text-center leading-tight px-1">Connecting…</div>
      </div>
    </aside>

    <!-- Main Content -->
    <main id="mainContent" class="flex-1 px-4 pt-2 pb-3 flex flex-col gap-2.5 min-w-0 h-full overflow-hidden"></main>
  </div>

  <script>
    const COLOR_THEMES = {
      blue: {
        label: "Blue",
        swatch: "bg-blue-500",
        dot: "bg-blue-500",
        headerBg: "bg-blue-50/95 border-blue-200",
        pill: "bg-blue-50 border-blue-200 text-blue-900",
        card: "bg-blue-50 border-blue-200 text-blue-950",
        badgeBg: "bg-blue-600 text-white",
        rewardBg: "bg-blue-600 text-white border-blue-200",
        checkActive: "bg-blue-100 border-blue-300 text-blue-950 line-through",
        checkIdle: "bg-white border-blue-200 text-blue-800"
      },
      emerald: {
        label: "Green",
        swatch: "bg-emerald-500",
        dot: "bg-emerald-500",
        headerBg: "bg-emerald-50/95 border-emerald-200",
        pill: "bg-emerald-50 border-emerald-200 text-emerald-900",
        card: "bg-emerald-50 border-emerald-200 text-emerald-950",
        badgeBg: "bg-emerald-600 text-white",
        rewardBg: "bg-emerald-500 text-white border-emerald-100",
        checkActive: "bg-emerald-100 border-emerald-300 text-emerald-950 line-through",
        checkIdle: "bg-white border-emerald-200 text-emerald-800"
      },
      violet: {
        label: "Purple",
        swatch: "bg-violet-500",
        dot: "bg-violet-500",
        headerBg: "bg-violet-50/95 border-violet-200",
        pill: "bg-violet-50 border-violet-200 text-violet-900",
        card: "bg-violet-50 border-violet-200 text-violet-950",
        badgeBg: "bg-violet-600 text-white",
        rewardBg: "bg-violet-600 text-white border-violet-200",
        checkActive: "bg-violet-100 border-violet-300 text-violet-950 line-through",
        checkIdle: "bg-white border-violet-200 text-violet-800"
      },
      rose: {
        label: "Red",
        swatch: "bg-rose-500",
        dot: "bg-rose-500",
        headerBg: "bg-rose-50/95 border-rose-200",
        pill: "bg-rose-50 border-rose-200 text-rose-900",
        card: "bg-rose-50 border-rose-200 text-rose-950",
        badgeBg: "bg-rose-600 text-white",
        rewardBg: "bg-rose-500 text-white border-rose-100",
        checkActive: "bg-rose-100 border-rose-300 text-rose-950 line-through",
        checkIdle: "bg-white border-rose-200 text-rose-800"
      },
      teal: {
        label: "Teal",
        swatch: "bg-teal-500",
        dot: "bg-teal-500",
        headerBg: "bg-teal-50/95 border-teal-200",
        pill: "bg-teal-50 border-teal-200 text-teal-900",
        card: "bg-teal-50 border-teal-200 text-teal-950",
        badgeBg: "bg-teal-600 text-white",
        rewardBg: "bg-teal-600 text-white border-teal-200",
        checkActive: "bg-teal-100 border-teal-300 text-teal-950 line-through",
        checkIdle: "bg-white border-teal-200 text-teal-800"
      },
      amber: {
        label: "Yellow",
        swatch: "bg-amber-400",
        dot: "bg-amber-400",
        headerBg: "bg-amber-50/95 border-amber-200",
        pill: "bg-amber-50 border-amber-300 text-amber-950",
        card: "bg-amber-100/90 border-amber-300 text-amber-950",
        badgeBg: "bg-amber-400 text-amber-950",
        rewardBg: "bg-amber-400 text-amber-950 border-amber-600",
        checkActive: "bg-amber-200 border-amber-400 text-amber-950 line-through",
        checkIdle: "bg-white border-amber-300 text-amber-900"
      },
      orange: {
        label: "Orange",
        swatch: "bg-orange-400",
        dot: "bg-orange-400",
        headerBg: "bg-orange-50/95 border-orange-200",
        pill: "bg-orange-50 border-orange-300 text-orange-950",
        card: "bg-orange-100/90 border-orange-300 text-orange-950",
        badgeBg: "bg-orange-500 text-white",
        rewardBg: "bg-orange-400 text-orange-950 border-orange-600",
        checkActive: "bg-orange-200 border-orange-400 text-orange-950 line-through",
        checkIdle: "bg-white border-orange-300 text-orange-900"
      },
      sky: {
        label: "Sky",
        swatch: "bg-sky-500",
        dot: "bg-sky-500",
        headerBg: "bg-sky-50/95 border-sky-200",
        pill: "bg-sky-50 border-sky-200 text-sky-900",
        card: "bg-sky-50 border-sky-200 text-sky-950",
        badgeBg: "bg-sky-600 text-white",
        rewardBg: "bg-sky-600 text-white border-sky-200",
        checkActive: "bg-sky-100 border-sky-300 text-sky-950 line-through",
        checkIdle: "bg-white border-sky-200 text-sky-800"
      },
      indigo: {
        label: "Indigo",
        swatch: "bg-indigo-500",
        dot: "bg-indigo-500",
        headerBg: "bg-indigo-50/95 border-indigo-200",
        pill: "bg-indigo-50 border-indigo-200 text-indigo-900",
        card: "bg-indigo-50 border-indigo-200 text-indigo-950",
        badgeBg: "bg-indigo-600 text-white",
        rewardBg: "bg-indigo-600 text-white border-indigo-200",
        checkActive: "bg-indigo-100 border-indigo-300 text-indigo-950 line-through",
        checkIdle: "bg-white border-indigo-200 text-indigo-800"
      },
      pink: {
        label: "Pink",
        swatch: "bg-pink-500",
        dot: "bg-pink-500",
        headerBg: "bg-pink-50/95 border-pink-200",
        pill: "bg-pink-50 border-pink-200 text-pink-900",
        card: "bg-pink-50 border-pink-200 text-pink-950",
        badgeBg: "bg-pink-600 text-white",
        rewardBg: "bg-pink-600 text-white border-pink-200",
        checkActive: "bg-pink-100 border-pink-300 text-pink-950 line-through",
        checkIdle: "bg-white border-pink-200 text-pink-800"
      }
    };

    const BANNER_OPTIONS = [
      { key: "white", label: "White", swatch: "bg-white border border-slate-300", classes: "bg-white/95 border-slate-200" },
      ...Object.entries(COLOR_THEMES).map(([key, t]) => ({
        key,
        label: t.label,
        swatch: t.swatch,
        classes: t.headerBg
      }))
    ];

    const MEMBERS_BASE = [
      { id: "family", name: "Family", badge: "F", defaultColor: "blue" },
      { id: "nat", name: "Nat", badge: "N", defaultColor: "violet" },
      { id: "rob", name: "Rob", badge: "R", defaultColor: "rose" },
      { id: "hamish", name: "Hamish", badge: "H", defaultColor: "emerald" },
      { id: "seb", name: "Seb", badge: "S", defaultColor: "amber" }
    ];

    const FUNNY_ICONS = ["🐨", "🥷", "🦖", "🌮", "🦥", "🐙", "🤖", "🦄", "💩", "🧙‍♂️"];

    const WEEKDAYS = [
      { key: "mon", label: "Mon" },
      { key: "tue", label: "Tue" },
      { key: "wed", label: "Wed" },
      { key: "thu", label: "Thu" },
      { key: "fri", label: "Fri" },
      { key: "sat", label: "Sat" },
      { key: "sun", label: "Sun" }
    ];

    const ALL_DAY_KEYS = WEEKDAYS.map((w) => w.key);

    const DEFAULT_MORNING_ROUTINE = [
      { id: "m1", icon: "🥣", label: "Eat brekkie", days: [...ALL_DAY_KEYS], hamish: false, seb: false },
      { id: "m2", icon: "🪥", label: "Clean teeth", days: [...ALL_DAY_KEYS], hamish: false, seb: false },
      { id: "m3", icon: "👔", label: "Get dressed", days: [...ALL_DAY_KEYS], hamish: false, seb: false },
      { id: "m4", icon: "🎒", label: "Pack bag", days: [...ALL_DAY_KEYS], hamish: false, seb: false },
      { id: "m5", icon: "👟", label: "Shoes on", days: [...ALL_DAY_KEYS], hamish: false, seb: false }
    ];

    const DEFAULT_AFTERNOON_ROUTINE = [
      { id: "a1", icon: "🥪", label: "Lunchboxes out", days: [...ALL_DAY_KEYS], hamish: false, seb: false },
      { id: "a2", icon: "🧸", label: "Tidy play area", days: [...ALL_DAY_KEYS], hamish: false, seb: false },
      { id: "a3", icon: "🍽️", label: "Set table", days: [...ALL_DAY_KEYS], hamish: false, seb: false },
      { id: "a4", icon: "🧼", label: "Plates away", days: [...ALL_DAY_KEYS], hamish: false, seb: false }
    ];

    const STORAGE_KEY = "my_family_calendar_state_v19";
    const FALLBACK_EVENTS = buildSampleEvents();

    let state = loadState();
    let activeSection = "schedule"; // "schedule" | "routines" | "shopping" | "todo" | "plans" | "settings"
    let viewMode = "grid"; // "grid" | "list"
    let gridScaleMode = "compress"; // "compress" | "full"
    let stepDays = 7; // 7 (week-by-week) or 1
    let editingRoutine = false;
    let editingRoutineTarget = "morning"; // "morning" | "afternoon"
    let rewardCelebration = null; // { period: "morning"|"afternoon", childId: "hamish"|"seb", childName: "Hamish"|"Seb", key: number }
    let rewardTimerId = null;
    let pendingGridScrollHour = 8;
    let liveEvents = [];
    let feedStatuses = [];
    let usingFallback = true;
    let lastErrorMessage = "";
    let sharedSyncStatus = "Local only";
    let pushInFlight = null;
    let queuedPatch = null;

    function dateKey(d) {
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }

    function getTodayWeekdayMeta() {
      const now = new Date();
      const map = {
        0: { key: "sun", label: "Sun" },
        1: { key: "mon", label: "Mon" },
        2: { key: "tue", label: "Tue" },
        3: { key: "wed", label: "Wed" },
        4: { key: "thu", label: "Thu" },
        5: { key: "fri", label: "Fri" },
        6: { key: "sat", label: "Sat" }
      };
      return map[now.getDay()] || map[1];
    }

    function normalizeTaskDays(rawDays) {
      if (!Array.isArray(rawDays)) return [...ALL_DAY_KEYS];
      const validSet = new Set(ALL_DAY_KEYS);
      return rawDays.filter((d) => validSet.has(d));
    }

    function hydrateRoutineList(rawList, fallbackList) {
      const source = Array.isArray(rawList) && rawList.length ? rawList : fallbackList;
      return source.map((item) => ({
        ...item,
        days: normalizeTaskDays(item.days)
      }));
    }

    function isDailyTask(task) {
      const days = normalizeTaskDays(task.days);
      return ALL_DAY_KEYS.every((k) => days.includes(k));
    }

    function clearRoutineChecksInLists(morningList, afternoonList) {
      return {
        morning: morningList.map((r) => ({ ...r, hamish: false, seb: false })),
        afternoon: afternoonList.map((r) => ({ ...r, hamish: false, seb: false }))
      };
    }

    function ensureDailyRoutineReset() {
      const todayStr = dateKey(new Date());
      if (state.lastRoutineDateKey !== todayStr) {
        const cleared = clearRoutineChecksInLists(state.morningRoutine, state.afternoonRoutine);
        state.morningRoutine = cleared.morning;
        state.afternoonRoutine = cleared.afternoon;
        state.lastRoutineDateKey = todayStr;
        saveState({
          morningRoutine: state.morningRoutine,
          afternoonRoutine: state.afternoonRoutine,
          lastRoutineDateKey: state.lastRoutineDateKey
        });
        return true;
      }
      return false;
    }

    function getDefaultColors() {
      return MEMBERS_BASE.reduce((acc, m) => {
        acc[m.id] = m.defaultColor;
        return acc;
      }, {});
    }

    function getMembers() {
      return MEMBERS_BASE.map((m) => {
        const chosenColor = state.memberColors?.[m.id] || m.defaultColor;
        const theme = COLOR_THEMES[chosenColor] || COLOR_THEMES[m.defaultColor];
        return {
          ...m,
          color: chosenColor,
          ...theme
        };
      });
    }

    function getMondayWeekOffset() {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const day = now.getDay();
      return day === 0 ? -6 : 1 - day;
    }

    function normalizeRoutineMode(rawMode, rawMorningBool) {
      if (rawMode === "morning" || rawMode === "afternoon" || rawMode === "off") {
        return rawMode;
      }
      return rawMorningBool ? "morning" : "off";
    }

    function loadState() {
      const defaultMondayOffset = getMondayWeekOffset();
      const todayStr = dateKey(new Date());
      const baseDefaults = {
        startOffsetDays: defaultMondayOffset,
        showWeekend: false,
        routineMode: "off", // "off" | "morning" | "afternoon"
        lastRoutineDateKey: todayStr,
        titleIcon: "🐨",
        bannerColor: "white",
        memberColors: getDefaultColors(),
        selectedMembers: MEMBERS_BASE.map((m) => m.id),
        officeFlags: {},
        morningRoutine: structuredClone(DEFAULT_MORNING_ROUTINE),
        afternoonRoutine: structuredClone(DEFAULT_AFTERNOON_ROUTINE),
        shoppingList: [
          { id: "s1", text: "Milk & sourdough loaf", done: false },
          { id: "s2", text: "Bananas & apples", done: false }
        ],
        todos: [
          { id: "t1", text: "Check school excursion note for Hamish & Seb", done: false },
          { id: "t2", text: "Restock fruit & lunchbox snacks", done: false },
          { id: "t3", text: "Order weekend groceries", done: true }
        ],
        plans: [
          { id: "p1", title: "Saturday Beach / Park Morning", notes: "Pack hats, sunscreen & towels" }
        ],
        privacy: {
          stripNotes: true,
          hideLocation: false
        }
      };

      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          const rawMorningSource = Array.isArray(p.morningRoutine) && p.morningRoutine.length
            ? p.morningRoutine
            : (Array.isArray(p.routine) && p.routine.length ? p.routine : DEFAULT_MORNING_ROUTINE);
          let morningList = hydrateRoutineList(rawMorningSource, DEFAULT_MORNING_ROUTINE);
          let afternoonList = hydrateRoutineList(p.afternoonRoutine, DEFAULT_AFTERNOON_ROUTINE);

          const savedDateKey = typeof p.lastRoutineDateKey === "string" ? p.lastRoutineDateKey : todayStr;
          if (savedDateKey !== todayStr) {
            const cleared = clearRoutineChecksInLists(morningList, afternoonList);
            morningList = cleared.morning;
            afternoonList = cleared.afternoon;
          }

          return {
            ...baseDefaults,
            startOffsetDays: typeof p.startOffsetDays === "number" ? p.startOffsetDays : defaultMondayOffset,
            showWeekend: Boolean(p.showWeekend),
            routineMode: normalizeRoutineMode(p.routineMode, p.showMorningRoutine),
            lastRoutineDateKey: todayStr,
            titleIcon: typeof p.titleIcon === "string" && p.titleIcon.trim() ? p.titleIcon.trim() : "🐨",
            bannerColor: BANNER_OPTIONS.some((b) => b.key === p.bannerColor) ? p.bannerColor : "white",
            memberColors: {
              ...getDefaultColors(),
              ...(p.memberColors || {})
            },
            selectedMembers: Array.isArray(p.selectedMembers) && p.selectedMembers.length
              ? p.selectedMembers
              : MEMBERS_BASE.map((m) => m.id),
            officeFlags: p.officeFlags || {},
            morningRoutine: morningList,
            afternoonRoutine: afternoonList,
            shoppingList: Array.isArray(p.shoppingList) ? p.shoppingList : baseDefaults.shoppingList,
            todos: Array.isArray(p.todos) ? p.todos : baseDefaults.todos,
            plans: Array.isArray(p.plans) ? p.plans : baseDefaults.plans,
            privacy: {
              stripNotes: p.privacy?.stripNotes !== false,
              hideLocation: Boolean(p.privacy?.hideLocation)
            }
          };
        }
      } catch (_) {}

      return baseDefaults;
    }

    function saveState(sharedPatch = null) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (_) {}
      if (sharedPatch) {
        queueSharedPatch(sharedPatch);
      }
    }

    function isTypingInField() {
      const active = document.activeElement;
      if (!active) return false;
      const tag = active.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || active.isContentEditable;
    }

    function queueSharedPatch(patch) {
      queuedPatch = mergeQueuedPatches(queuedPatch, patch);
      flushSharedPatchQueue();
    }

    function mergeQueuedPatches(a, b) {
      if (!a) return b;
      if (!b) return a;
      return {
        ...a,
        ...b,
        officeFlags: (a.officeFlags || b.officeFlags)
          ? { ...(a.officeFlags || {}), ...(b.officeFlags || {}) }
          : undefined,
        memberColors: (a.memberColors || b.memberColors)
          ? { ...(a.memberColors || {}), ...(b.memberColors || {}) }
          : undefined
      };
    }

    async function flushSharedPatchQueue() {
      if (pushInFlight || !queuedPatch) return;
      const payload = queuedPatch;
      queuedPatch = null;
      sharedSyncStatus = "Saving…";
      updateSyncMetaText();

      pushInFlight = (async () => {
        try {
          const res = await fetch("/api/family-state", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload),
            redirect: "manual"
          });
          if (res.type === "opaqueredirect" || res.status === 302 || !res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }
          const t = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          sharedSyncStatus = `Shared ${t}`;
        } catch (_) {
          sharedSyncStatus = "Saved locally";
        } finally {
          pushInFlight = null;
          updateSyncMetaText();
          if (queuedPatch) {
            flushSharedPatchQueue();
          }
        }
      })();
    }

    function applyRemoteSharedState(remote) {
      if (!remote || typeof remote !== "object") return false;
      let changed = false;

      if (remote.officeFlags && typeof remote.officeFlags === "object") {
        const mergedOffice = { ...(state.officeFlags || {}) };
        for (const [k, v] of Object.entries(remote.officeFlags)) {
          if (v && typeof v === "object") {
            mergedOffice[k] = { ...(mergedOffice[k] || {}), ...v };
          }
        }
        if (JSON.stringify(mergedOffice) !== JSON.stringify(state.officeFlags)) {
          state.officeFlags = mergedOffice;
          changed = true;
        }
      }

      const todayStr = dateKey(new Date());
      const remoteDateKey = typeof remote.lastRoutineDateKey === "string" ? remote.lastRoutineDateKey : todayStr;

      if (Array.isArray(remote.morningRoutine) && remote.morningRoutine.length) {
        let nextMorning = hydrateRoutineList(remote.morningRoutine, DEFAULT_MORNING_ROUTINE);
        if (remoteDateKey !== todayStr) {
          nextMorning = nextMorning.map((r) => ({ ...r, hamish: false, seb: false }));
        }
        if (JSON.stringify(nextMorning) !== JSON.stringify(state.morningRoutine)) {
          state.morningRoutine = nextMorning;
          changed = true;
        }
      }

      if (Array.isArray(remote.afternoonRoutine) && remote.afternoonRoutine.length) {
        let nextAfternoon = hydrateRoutineList(remote.afternoonRoutine, DEFAULT_AFTERNOON_ROUTINE);
        if (remoteDateKey !== todayStr) {
          nextAfternoon = nextAfternoon.map((r) => ({ ...r, hamish: false, seb: false }));
        }
        if (JSON.stringify(nextAfternoon) !== JSON.stringify(state.afternoonRoutine)) {
          state.afternoonRoutine = nextAfternoon;
          changed = true;
        }
      }

      if (state.lastRoutineDateKey !== todayStr) {
        state.lastRoutineDateKey = todayStr;
      }

      if (Array.isArray(remote.todos) && JSON.stringify(remote.todos) !== JSON.stringify(state.todos)) {
        state.todos = remote.todos;
        changed = true;
      }

      if (Array.isArray(remote.shoppingList) && JSON.stringify(remote.shoppingList) !== JSON.stringify(state.shoppingList)) {
        state.shoppingList = remote.shoppingList;
        changed = true;
      }

      if (Array.isArray(remote.plans) && JSON.stringify(remote.plans) !== JSON.stringify(state.plans)) {
        state.plans = remote.plans;
        changed = true;
      }

      if (typeof remote.titleIcon === "string" && remote.titleIcon.trim() && remote.titleIcon.trim() !== state.titleIcon) {
        state.titleIcon = remote.titleIcon.trim();
        changed = true;
      }

      if (typeof remote.bannerColor === "string" && BANNER_OPTIONS.some((b) => b.key === remote.bannerColor) && remote.bannerColor !== state.bannerColor) {
        state.bannerColor = remote.bannerColor;
        changed = true;
      }

      if (remote.memberColors && typeof remote.memberColors === "object") {
        const nextColors = { ...getDefaultColors(), ...remote.memberColors };
        if (JSON.stringify(nextColors) !== JSON.stringify(state.memberColors)) {
          state.memberColors = nextColors;
          changed = true;
        }
      }

      if (changed) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (_) {}
      }
      return changed;
    }

    async function pullSharedState({ silent = false } = {}) {
      if (!silent) {
        sharedSyncStatus = "Syncing…";
        updateSyncMetaText();
      }
      try {
        const res = await fetch("/api/family-state", {
          cache: "no-store",
          redirect: "manual"
        });
        if (res.type === "opaqueredirect" || res.status === 302 || !res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        const didChange = applyRemoteSharedState(data.state || data);
        const t = new Date(data.syncedAt || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        sharedSyncStatus = `Shared ${t}`;
        updateSyncMetaText();
        if (didChange && !isTypingInField()) {
          render({ preserveScroll: true });
        }
      } catch (_) {
        sharedSyncStatus = "Local cache";
        updateSyncMetaText();
      }
    }

    function syncHeaderStyle() {
      const iconEl = document.getElementById("headerTitleIcon");
      if (iconEl) iconEl.textContent = state.titleIcon || "🐨";

      const headerEl = document.getElementById("topHeaderBanner");
      if (headerEl) {
        const opt = BANNER_OPTIONS.find((b) => b.key === state.bannerColor) || BANNER_OPTIONS[0];
        headerEl.className = `sticky top-0 z-30 backdrop-blur border-b px-4 py-3 shrink-0 transition-colors ${opt.classes}`;
      }
    }

    function setTitleIcon(val) {
      const clean = String(val || "").trim();
      if (!clean) return;
      state.titleIcon = clean;
      saveState({ titleIcon: state.titleIcon });
      syncHeaderStyle();
      render({ preserveScroll: true });
    }

    function setBannerColor(colorKey) {
      if (!BANNER_OPTIONS.some((b) => b.key === colorKey)) return;
      state.bannerColor = colorKey;
      saveState({ bannerColor: state.bannerColor });
      syncHeaderStyle();
      render({ preserveScroll: true });
    }

    function setMemberColor(memberId, colorKey) {
      if (!COLOR_THEMES[colorKey]) return;
      state.memberColors = {
        ...getDefaultColors(),
        ...(state.memberColors || {}),
        [memberId]: colorKey
      };
      saveState({ memberColors: state.memberColors });
      render({ preserveScroll: true });
    }

    function buildSampleEvents() {
      const monday = new Date();
      monday.setHours(0, 0, 0, 0);
      monday.setDate(monday.getDate() + getMondayWeekOffset());

      const mkTimed = (dayIdx, sh, sm, eh, em, memberId, title) => {
        const s = new Date(monday);
        s.setDate(monday.getDate() + dayIdx);
        s.setHours(sh, sm, 0, 0);
        const e = new Date(monday);
        e.setDate(monday.getDate() + dayIdx);
        e.setHours(eh, em, 0, 0);
        return { id: `t-${dayIdx}-${sh}-${memberId}-${title}`, memberId, title, start: s.toISOString(), end: e.toISOString(), allDay: false, location: "", notes: "" };
      };

      const mkAllDay = (dayIdx, memberId, title) => {
        const s = new Date(monday);
        s.setDate(monday.getDate() + dayIdx);
        s.setHours(0, 0, 0, 0);
        const e = new Date(monday);
        e.setDate(monday.getDate() + dayIdx);
        e.setHours(23, 59, 59, 999);
        return { id: `a-${dayIdx}-${memberId}-${title}`, memberId, title, start: s.toISOString(), end: e.toISOString(), allDay: true, location: "", notes: "" };
      };

      return [
        mkAllDay(0, "family", "Library Book Due"),
        mkAllDay(2, "hamish", "School Sports Carnival"),
        mkTimed(0, 8, 30, 9, 15, "nat", "School drop-off"),
        mkTimed(0, 9, 0, 11, 30, "rob", "Product roadmap sync"),
        mkTimed(0, 9, 30, 10, 45, "family", "Overlap check"),
        mkTimed(1, 9, 30, 10, 30, "rob", "Client design review"),
        mkTimed(2, 15, 30, 16, 30, "hamish", "Swimming lesson"),
        mkTimed(3, 16, 0, 17, 0, "seb", "Lego & reading time"),
        mkTimed(4, 10, 0, 11, 30, "family", "Friday catch-up")
      ];
    }

    async function loadLiveCalendarEvents(forceRefresh = false) {
      const params = new URLSearchParams({
        stripNotes: state.privacy.stripNotes ? "1" : "0",
        hideLocation: state.privacy.hideLocation ? "1" : "0",
        ...(forceRefresh ? { refresh: "1" } : {})
      });
      const res = await fetch(`/api/calendar/events?${params.toString()}`, {
        redirect: "manual"
      });
      if (res.type === "opaqueredirect" || res.status === 302) {
        throw new Error("Redirected by auth or Worker");
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} from /api/calendar/events`);
      }
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("Endpoint did not return JSON");
      }
      return await res.json();
    }

    async function refreshEvents(forceRefresh = false) {
      setSyncText("Syncing…");
      try {
        const data = await loadLiveCalendarEvents(forceRefresh);
        if (Array.isArray(data.events)) {
          liveEvents = data.events;
          feedStatuses = Array.isArray(data.feeds) ? data.feeds : [];
          usingFallback = false;
          lastErrorMessage = "";
          const t = new Date(data.syncedAt || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          setSyncText(`Synced ${t}`);
        } else {
          throw new Error("Invalid events payload");
        }
      } catch (err) {
        liveEvents = FALLBACK_EVENTS;
        usingFallback = true;
        lastErrorMessage = err?.message || "Failed to load live feeds";
        setSyncText("Sample data");
      }
      render({ preserveScroll: true });
    }

    async function manualSyncAll() {
      await Promise.all([
        refreshEvents(true),
        pullSharedState({ silent: false })
      ]);
    }

    function setSyncText(txt) {
      const el = document.getElementById("syncMeta");
      if (el) el.textContent = txt;
    }

    function updateSyncMetaText() {
      const el = document.getElementById("syncMeta");
      if (el) el.textContent = sharedSyncStatus;
    }

    function updateClock() {
      const now = new Date();
      const clockEl = document.getElementById("liveClock");
      const dateEl = document.getElementById("liveDateLine");
      if (clockEl) clockEl.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
      if (dateEl) dateEl.textContent = now.toLocaleDateString([], { weekday: "long", day: "numeric", month: "short" });
    }

    function handleTick() {
      updateClock();
      if (ensureDailyRoutineReset()) {
        render({ preserveScroll: true });
      }
    }

    function isWeekendDate(d) {
      const dow = d.getDay();
      return dow === 0 || dow === 6;
    }

    function getVisibleDays() {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() + state.startOffsetDays);

      const days = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        if (!state.showWeekend && isWeekendDate(d)) continue;
        days.push(d);
        if (!state.showWeekend && days.length === 5) break;
      }
      return days;
    }

    function getAllDayBounds(ev) {
      const sDate = new Date(ev.start);
      const eDate = new Date(ev.end || ev.start);

      const startLocal = new Date(sDate.getUTCFullYear(), sDate.getUTCMonth(), sDate.getUTCDate(), 0, 0, 0, 0);
      let endLocal = new Date(eDate.getUTCFullYear(), eDate.getUTCMonth(), eDate.getUTCDate(), 23, 59, 59, 999);

      if (
        eDate.getUTCHours() === 0 &&
        eDate.getUTCMinutes() === 0 &&
        eDate.getUTCSeconds() === 0 &&
        eDate.getUTCMilliseconds() === 0 &&
        endLocal > startLocal
      ) {
        endLocal = new Date(eDate.getUTCFullYear(), eDate.getUTCMonth(), eDate.getUTCDate() - 1, 23, 59, 59, 999);
      }

      if (endLocal < startLocal) {
        endLocal = new Date(startLocal.getFullYear(), startLocal.getMonth(), startLocal.getDate(), 23, 59, 59, 999);
      }

      return { startLocal, endLocal };
    }

    function getEventsForDay(dayDate) {
      const dayStart = new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate(), 0, 0, 0, 0);
      const dayEnd = new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate(), 23, 59, 59, 999);

      return liveEvents
        .filter((ev) => {
          if (!state.selectedMembers.includes(ev.memberId)) return false;
          if (ev.allDay) {
            const { startLocal, endLocal } = getAllDayBounds(ev);
            return startLocal <= dayEnd && endLocal >= dayStart;
          }
          const s = new Date(ev.start);
          const e = new Date(ev.end || ev.start);
          return s <= dayEnd && e >= dayStart;
        })
        .sort((a, b) => {
          if (a.allDay && !b.allDay) return -1;
          if (!a.allDay && b.allDay) return 1;
          return new Date(a.start) - new Date(b.start);
        });
    }

    function layoutTimedEvents(timedEvents) {
      const items = timedEvents.map((ev) => {
        const sMs = new Date(ev.start).getTime();
        const eMs = Math.max(sMs + 15 * 60 * 1000, new Date(ev.end || ev.start).getTime());
        return { ev, sMs, eMs, col: 0, cols: 1 };
      }).sort((a, b) => a.sMs - b.sMs || b.eMs - a.eMs);

      const clusters = [];
      let currentCluster = [];
      let clusterEnd = -Infinity;

      for (const item of items) {
        if (currentCluster.length === 0 || item.sMs < clusterEnd) {
          currentCluster.push(item);
          clusterEnd = Math.max(clusterEnd, item.eMs);
        } else {
          clusters.push(currentCluster);
          currentCluster = [item];
          clusterEnd = item.eMs;
        }
      }
      if (currentCluster.length > 0) clusters.push(currentCluster);

      for (const cluster of clusters) {
        const colEndTimes = [];
        for (const item of cluster) {
          let placedCol = -1;
          for (let c = 0; c < colEndTimes.length; c++) {
            if (colEndTimes[c] <= item.sMs) {
              placedCol = c;
              colEndTimes[c] = item.eMs;
              break;
            }
          }
          if (placedCol === -1) {
            placedCol = colEndTimes.length;
            colEndTimes.push(item.eMs);
          }
          item.col = placedCol;
        }
        const totalCols = Math.max(1, colEndTimes.length);
        for (const item of cluster) {
          item.cols = totalCols;
        }
      }

      return items;
    }

    function getOffice(key) {
      const cur = state.officeFlags[key] || {};
      return {
        nat: cur.nat === "office" ? "office" : "wfh",
        rob: cur.rob === "office" ? "office" : "wfh"
      };
    }

    function toggleOffice(key, person) {
      const cur = getOffice(key);
      const nextPersonVal = cur[person] === "office" ? "wfh" : "office";
      state.officeFlags[key] = {
        ...cur,
        [person]: nextPersonVal
      };
      saveState({
        officeFlags: {
          [key]: { [person]: nextPersonVal }
        }
      });
      render({ preserveScroll: true });
    }

    function renderOfficeTogglePair(dayDate) {
      if (isWeekendDate(dayDate)) return "";
      const key = dateKey(dayDate);
      const flags = getOffice(key);
      const natOffice = flags.nat === "office";
      const robOffice = flags.rob === "office";
      const bothOffice = natOffice && robOffice;

      const officeStyle = bothOffice
        ? "bg-orange-400 border-orange-500 text-slate-950 shadow-xs"
        : "bg-blue-100 border-blue-400 text-blue-950 shadow-2xs";
      const wfhStyle = "bg-white border-slate-200 text-slate-600 hover:bg-slate-50";

      return `
        <div class="grid grid-cols-2 gap-1.5 mt-1.5">
          <button onclick="toggleOffice('${key}', 'nat')" title="Switch Nat between Office and WFH" class="h-6 px-2 rounded-lg border text-[11px] font-bold flex items-center justify-center whitespace-nowrap transition ${
            natOffice ? officeStyle : wfhStyle
          }">
            <span>${natOffice ? "Nat Office" : "Nat WFH"}</span>
          </button>

          <button onclick="toggleOffice('${key}', 'rob')" title="Switch Rob between Office and WFH" class="h-6 px-2 rounded-lg border text-[11px] font-bold flex items-center justify-center whitespace-nowrap transition ${
            robOffice ? officeStyle : wfhStyle
          }">
            <span>${robOffice ? "Rob Office" : "Rob WFH"}</span>
          </button>
        </div>
      `;
    }

    function shiftWindow(direction) {
      state.startOffsetDays += direction * stepDays;
      pendingGridScrollHour = 8;
      saveState();
      render();
    }

    function goToday() {
      state.startOffsetDays = 0;
      pendingGridScrollHour = 8;
      saveState();
      render();
    }

    function setStep(days) {
      stepDays = days;
      pendingGridScrollHour = 8;
      render();
    }

    function toggleWeekend() {
      state.showWeekend = !state.showWeekend;
      pendingGridScrollHour = 8;
      saveState();
      render();
    }

    function toggleGridScaleMode() {
      gridScaleMode = gridScaleMode === "compress" ? "full" : "compress";
      pendingGridScrollHour = 8;
      render();
    }

    function cycleRoutineMode() {
      const order = ["off", "morning", "afternoon"];
      const idx = order.indexOf(state.routineMode);
      state.routineMode = order[(idx + 1) % order.length];
      if (state.routineMode === "off") {
        editingRoutine = false;
      }
      pendingGridScrollHour = 8;
      saveState();
      render();
    }

    function getRoutineListByPeriod(period) {
      return period === "afternoon" ? state.afternoonRoutine : state.morningRoutine;
    }

    function setRoutineListByPeriod(period, nextList) {
      if (period === "afternoon") {
        state.afternoonRoutine = nextList;
      } else {
        state.morningRoutine = nextList;
      }
    }

    function getRoutineSharedPatch() {
      return {
        morningRoutine: state.morningRoutine,
        afternoonRoutine: state.afternoonRoutine,
        lastRoutineDateKey: state.lastRoutineDateKey
      };
    }

    function toggleEditRoutine(period = null) {
      if (period) {
        if (editingRoutine && editingRoutineTarget === period) {
          editingRoutine = false;
        } else {
          editingRoutineTarget = period;
          editingRoutine = true;
        }
      } else {
        editingRoutine = !editingRoutine;
        if (editingRoutine) {
          editingRoutineTarget = state.routineMode === "afternoon" ? "afternoon" : "morning";
        }
      }
      render({ preserveScroll: true });
    }

    function triggerRewardCelebration(period, child) {
      const childMember = memberObj(child);
      rewardCelebration = {
        period,
        childId: child,
        childName: childMember.name,
        key: Date.now()
      };
      if (rewardTimerId) {
        clearTimeout(rewardTimerId);
      }
      rewardTimerId = setTimeout(() => {
        rewardCelebration = null;
        rewardTimerId = null;
        render({ preserveScroll: true });
      }, 1450);
    }

    function toggleRoutineCheck(period, id, child) {
      const list = getRoutineListByPeriod(period);
      const row = list.find((r) => r.id === id);
      if (!row) return;

      const todayKeyStr = getTodayWeekdayMeta().key;
      const todaysTasks = list.filter((r) => normalizeTaskDays(r.days).includes(todayKeyStr));
      const wasAllDone = todaysTasks.length > 0 && todaysTasks.every((r) => Boolean(r[child]));

      row[child] = !row[child];
      state.lastRoutineDateKey = dateKey(new Date());

      const isNowAllDone = todaysTasks.length > 0 && todaysTasks.every((r) => Boolean(r[child]));
      if (!wasAllDone && isNowAllDone && row[child]) {
        triggerRewardCelebration(period, child);
      }

      saveState(getRoutineSharedPatch());
      render({ preserveScroll: true });
    }

    function toggleTaskDaily(period, id) {
      const list = getRoutineListByPeriod(period);
      const row = list.find((r) => r.id === id);
      if (!row) return;
      row.days = isDailyTask(row) ? [] : [...ALL_DAY_KEYS];
      saveState(getRoutineSharedPatch());
      render({ preserveScroll: true });
    }

    function toggleTaskDay(period, id, dayKeyStr) {
      const list = getRoutineListByPeriod(period);
      const row = list.find((r) => r.id === id);
      if (!row) return;
      const cur = new Set(normalizeTaskDays(row.days));
      if (cur.has(dayKeyStr)) {
        cur.delete(dayKeyStr);
      } else {
        cur.add(dayKeyStr);
      }
      row.days = ALL_DAY_KEYS.filter((k) => cur.has(k));
      saveState(getRoutineSharedPatch());
      render({ preserveScroll: true });
    }

    function updateRoutineLabel(period, id, value) {
      const list = getRoutineListByPeriod(period);
      const row = list.find((r) => r.id === id);
      if (!row) return;
      row.label = value;
      saveState(getRoutineSharedPatch());
    }

    function updateRoutineIcon(period, id, value) {
      const list = getRoutineListByPeriod(period);
      const row = list.find((r) => r.id === id);
      if (!row) return;
      row.icon = value.trim() || "⭐";
      saveState(getRoutineSharedPatch());
      render({ preserveScroll: true });
    }

    function addRoutineTask(e, period) {
      e.preventDefault();
      const labelEl = document.getElementById(`newRoutineLabel-${period}`);
      const iconEl = document.getElementById(`newRoutineIcon-${period}`);
      const label = (labelEl?.value || "").trim();
      const icon = (iconEl?.value || "").trim() || "⭐";
      if (!label) return;
      const prefix = period === "afternoon" ? "a" : "m";
      const todayKeyStr = getTodayWeekdayMeta().key;
      const list = getRoutineListByPeriod(period);
      list.push({
        id: `${prefix}-${Date.now()}`,
        icon,
        label,
        days: [todayKeyStr],
        hamish: false,
        seb: false
      });
      saveState(getRoutineSharedPatch());
      render({ preserveScroll: true });
    }

    function removeRoutineTask(period, id) {
      const list = getRoutineListByPeriod(period);
      if (list.length <= 1) return;
      setRoutineListByPeriod(period, list.filter((r) => r.id !== id));
      saveState(getRoutineSharedPatch());
      render({ preserveScroll: true });
    }

    function resetRoutineChecks(period) {
      const list = getRoutineListByPeriod(period);
      setRoutineListByPeriod(period, list.map((r) => ({ ...r, hamish: false, seb: false })));
      state.lastRoutineDateKey = dateKey(new Date());
      if (rewardCelebration?.period === period) {
        rewardCelebration = null;
      }
      saveState(getRoutineSharedPatch());
      render({ preserveScroll: true });
    }

    function setViewMode(mode) {
      viewMode = mode;
      pendingGridScrollHour = 8;
      render();
    }

    function setActiveSection(sec) {
      activeSection = sec;
      if (sec === "schedule") {
        pendingGridScrollHour = 8;
      }
      const map = {
        schedule: "navSchedule",
        routines: "navRoutines",
        shopping: "navShopping",
        todo: "navTodo",
        plans: "navPlans",
        settings: "navSettings"
      };
      Object.entries(map).forEach(([k, id]) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.className = k === sec
          ? "relative flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-2xl bg-sky-50 text-sky-700 border border-sky-200/80 transition"
          : "relative flex flex-col items-center justify-center gap-1 py-3 px-2 rounded-2xl text-slate-600 hover:bg-slate-100 transition";
      });
      render();
    }

    function toggleMember(id) {
      if (state.selectedMembers.includes(id)) {
        if (state.selectedMembers.length === 1) return;
        state.selectedMembers = state.selectedMembers.filter((m) => m !== id);
      } else {
        state.selectedMembers.push(id);
      }
      saveState();
      render({ preserveScroll: true });
    }

    function syncBadges() {
      const todoBadge = document.getElementById("todoBadge");
      if (todoBadge) {
        todoBadge.textContent = String(state.todos.filter((t) => !t.done).length);
      }
      const shoppingBadge = document.getElementById("shoppingBadge");
      if (shoppingBadge) {
        shoppingBadge.textContent = String(state.shoppingList.filter((i) => !i.done).length);
      }
    }

    function renderFilterAndNavBar() {
      const members = getMembers();
      const memberBtns = members.map((m) => {
        const active = state.selectedMembers.includes(m.id);
        const count = liveEvents.filter((e) => e.memberId === m.id).length;
        return `
          <button onclick="toggleMember('${m.id}')" class="flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold transition ${
            active ? m.pill : "bg-slate-100 border-slate-200 text-slate-400 opacity-65"
          }">
            <span class="w-2 h-2 rounded-full ${m.dot}"></span>
            <span>${m.name}</span>
            <span class="px-1.5 py-0.2 rounded-full bg-white/80 text-slate-700 text-[10px]">${count}</span>
          </button>
        `;
      }).join("");

      const navLeft = `
        <div class="flex flex-wrap items-center gap-2">
          <div class="flex items-center bg-slate-100 p-0.5 rounded-xl">
            <button onclick="shiftWindow(-1)" class="w-7 h-7 rounded-lg hover:bg-white font-bold text-slate-700">&lsaquo;</button>
            <button onclick="goToday()" class="px-2.5 h-7 rounded-lg hover:bg-white text-xs font-bold text-slate-800">Today</button>
            <button onclick="shiftWindow(1)" class="w-7 h-7 rounded-lg hover:bg-white font-bold text-slate-700">&rsaquo;</button>
          </div>

          <div class="flex items-center bg-slate-100 p-0.5 rounded-xl">
            <button onclick="setStep(7)" class="px-2.5 h-7 rounded-lg text-xs font-bold transition ${stepDays === 7 ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"}">7d</button>
            <button onclick="setStep(1)" class="px-2.5 h-7 rounded-lg text-xs font-bold transition ${stepDays === 1 ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"}">1d</button>
          </div>
        </div>
      `;

      return `
        <div class="flex flex-wrap items-center justify-between gap-2 px-0.5 py-0.5 shrink-0">
          ${navLeft}
          <div class="flex flex-wrap items-center gap-1.5">
            ${memberBtns}
          </div>
        </div>
      `;
    }

    function memberObj(id) {
      const members = getMembers();
      return members.find((m) => m.id === id) || members[0];
    }

    function fmtRange(ev) {
      if (ev.allDay) return "All day";
      const opts = { hour: "numeric", minute: "2-digit" };
      return `${new Date(ev.start).toLocaleTimeString([], opts)}–${new Date(ev.end || ev.start).toLocaleTimeString([], opts)}`;
    }

    function renderRewardFlashOverlay(period, large = false) {
      if (!rewardCelebration || rewardCelebration.period !== period) return "";
      const childMember = memberObj(rewardCelebration.childId);
      const badgeStyle = childMember.rewardBg || "bg-emerald-500 text-white border-emerald-100";
      return `
        <div key="${rewardCelebration.key}" class="pointer-events-none absolute inset-0 z-30 flex items-center justify-center rounded-2xl bg-slate-900/10 backdrop-blur-[1px]">
          <div class="reward-flash flex flex-col items-center gap-1 rounded-3xl px-5 py-3.5 shadow-xl border-2 ${badgeStyle}">
            <svg class="${large ? "w-14 h-14" : "w-10 h-10"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span class="${large ? "text-base" : "text-xs"} font-extrabold tracking-tight">${esc(rewardCelebration.childName)} All Done!</span>
          </div>
        </div>
      `;
    }

    function renderRoutineCard(period, { large = false } = {}) {
      const isAfternoon = period === "afternoon";
      const todayMeta = getTodayWeekdayMeta();
      const heading = isAfternoon
        ? `Afternoon Routine · ${todayMeta.label}`
        : `Morning Routine · ${todayMeta.label}`;
      const subBadge = isAfternoon ? "Evening" : "Morning";
      const placeholder = isAfternoon
        ? "New afternoon task for Hamish & Seb…"
        : "New morning task for Hamish & Seb…";
      const isEditingThis = editingRoutine && (!large || editingRoutineTarget === period);
      const list = getRoutineListByPeriod(period);
      const visibleList = isEditingThis
        ? list
        : list.filter((r) => normalizeTaskDays(r.days).includes(todayMeta.key));
      const hamishMember = memberObj("hamish");
      const sebMember = memberObj("seb");

      const containerClasses = large
        ? "relative bg-white rounded-3xl border border-slate-200 p-5 shadow-2xs flex flex-col gap-3.5 min-h-0 overflow-y-auto smooth-scroll"
        : "relative bg-white rounded-2xl border border-sky-200 p-3 shadow-sm flex flex-col gap-2 shrink-0 max-h-[225px] overflow-y-auto smooth-scroll";

      const gridClasses = large
        ? "grid grid-cols-1 gap-2.5"
        : "grid grid-cols-1 md:grid-cols-2 gap-1.5";

      return `
        <section class="${containerClasses}">
          ${renderRewardFlashOverlay(period, large)}
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-xl leading-none">${isAfternoon ? "🌇" : "🌅"}</span>
              <h2 class="${large ? "text-lg sm:text-xl" : "text-sm"} font-extrabold text-slate-900 truncate">${heading}</h2>
              ${large ? `<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold">${subBadge}</span>` : ""}
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <button onclick="toggleEditRoutine('${period}')" class="px-3 ${large ? "py-1.5 text-xs" : "py-1 text-xs"} rounded-xl border font-bold transition ${
                isEditingThis ? "bg-sky-50 border-sky-300 text-sky-800" : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
              }">${isEditingThis ? "Done" : "Edit"}</button>
              <button onclick="resetRoutineChecks('${period}')" class="px-3 ${large ? "py-1.5 text-xs" : "py-1 text-xs"} rounded-xl bg-slate-100 hover:bg-slate-200 font-semibold text-slate-700">
                Reset
              </button>
            </div>
          </div>

          ${isEditingThis ? `
            <form onsubmit="addRoutineTask(event, '${period}')" class="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-xl p-2">
              <input id="newRoutineIcon-${period}" type="text" maxlength="4" placeholder="⭐" class="w-12 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm text-center" />
              <input id="newRoutineLabel-${period}" type="text" placeholder="${esc(placeholder)}" class="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs" />
              <button class="px-3.5 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-bold hover:bg-sky-700">Add Task</button>
            </form>
          ` : ""}

          <div class="${gridClasses}">
            ${visibleList.length === 0
              ? `<div class="col-span-full rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-4 text-xs sm:text-sm text-slate-500 text-center">No routine tasks scheduled for ${todayMeta.label}. Tap Edit to assign days.</div>`
              : visibleList.map((r) => {
                  const taskDays = normalizeTaskDays(r.days);
                  const daily = isDailyTask(r);
                  return `
                    <div class="flex items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/60 ${large ? "px-4 py-3" : "px-2.5 py-1.5"}">
                      ${isEditingThis ? `
                        <div class="flex flex-col gap-1.5 flex-1 min-w-0">
                          <div class="flex items-center gap-1.5 min-w-0">
                            <input type="text" value="${esc(r.icon || "⭐")}" onchange="updateRoutineIcon('${period}', '${r.id}', this.value)" class="w-9 rounded-lg border border-slate-300 bg-white px-1 py-0.5 text-sm text-center shrink-0" />
                            <input type="text" value="${esc(r.label)}" onchange="updateRoutineLabel('${period}', '${r.id}', this.value)" class="flex-1 min-w-0 rounded-lg border border-slate-300 bg-white px-2 py-0.5 text-xs font-bold text-slate-800" />
                            <button onclick="removeRoutineTask('${period}', '${r.id}')" title="Delete task" class="px-2 py-0.5 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 shrink-0">✕</button>
                          </div>
                          <div class="flex flex-wrap items-center gap-1">
                            <button
                              type="button"
                              onclick="toggleTaskDaily('${period}', '${r.id}')"
                              class="px-2 py-0.5 rounded-md border text-[10px] font-extrabold transition ${
                                daily
                                  ? "bg-sky-600 border-sky-600 text-white"
                                  : "bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                              }"
                            >Daily</button>
                            ${WEEKDAYS.map((wd) => {
                              const active = taskDays.includes(wd.key);
                              return `
                                <button
                                  type="button"
                                  onclick="toggleTaskDay('${period}', '${r.id}', '${wd.key}')"
                                  class="px-1.5 py-0.5 rounded-md border text-[10px] font-bold transition ${
                                    active
                                      ? "bg-sky-100 border-sky-400 text-sky-950"
                                      : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
                                  }"
                                >${wd.label}</button>
                              `;
                            }).join("")}
                          </div>
                        </div>
                      ` : `
                        <div class="flex items-center gap-2.5 min-w-0">
                          <span class="${large ? "text-xl" : "text-sm"} shrink-0">${esc(r.icon || "⭐")}</span>
                          <span class="${large ? "text-base" : "text-xs"} font-bold text-slate-800 whitespace-normal break-words leading-snug">${esc(r.label)}</span>
                        </div>
                        <div class="flex items-center ${large ? "gap-2" : "gap-1.5"} shrink-0">
                          <button onclick="toggleRoutineCheck('${period}', '${r.id}', 'hamish')" class="${large ? "px-3.5 py-2 rounded-xl text-xs sm:text-sm" : "px-2.5 py-1 rounded-lg text-[11px]"} border font-bold transition ${
                            r.hamish ? hamishMember.checkActive : hamishMember.checkIdle
                          }">${r.hamish ? "✓ Hamish" : "Hamish"}</button>
                          <button onclick="toggleRoutineCheck('${period}', '${r.id}', 'seb')" class="${large ? "px-3.5 py-2 rounded-xl text-xs sm:text-sm" : "px-2.5 py-1 rounded-lg text-[11px]"} border font-bold transition ${
                            r.seb ? sebMember.checkActive : sebMember.checkIdle
                          }">${r.seb ? "✓ Seb" : "Seb"}</button>
                        </div>
                      `}
                    </div>
                  `;
                }).join("")}
          </div>
        </section>
      `;
    }

    function renderDedicatedRoutines() {
      const todayMeta = getTodayWeekdayMeta();
      document.getElementById("mainContent").innerHTML = `
        <div class="flex items-center justify-between gap-2 px-0.5 pt-0.5 shrink-0">
          <h2 class="text-lg font-extrabold text-slate-900">Family Routines · ${todayMeta.label}</h2>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-0">
          ${renderRoutineCard("morning", { large: true })}
          ${renderRoutineCard("afternoon", { large: true })}
        </div>
      `;
    }

    function applyGridScrollPosition(hourH, savedScrollTop = null, preserveScroll = false) {
      if (viewMode !== "grid") return;
      const scroller = document.getElementById("timeGridScrollPane");
      if (!scroller) return;

      const prevBehavior = scroller.style.scrollBehavior;
      scroller.style.scrollBehavior = "auto";

      if (pendingGridScrollHour !== null) {
        const targetHour = pendingGridScrollHour;
        pendingGridScrollHour = null;
        const stickyHdr = document.getElementById("timeGridStickyHeader");
        const stickyOffset = stickyHdr ? Math.max(0, stickyHdr.offsetHeight - 24) : 0;
        const desired = Math.max(0, targetHour * hourH - stickyOffset);
        const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        scroller.scrollTop = Math.min(desired, maxScroll);
      } else if (preserveScroll && typeof savedScrollTop === "number") {
        const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        scroller.scrollTop = Math.min(savedScrollTop, maxScroll);
      }

      scroller.style.scrollBehavior = prevBehavior;
    }

    function renderSchedule({ preserveScroll = false } = {}) {
      const prevScroller = document.getElementById("timeGridScrollPane");
      const savedScrollTop = prevScroller ? prevScroller.scrollTop : 0;

      const days = getVisibleDays();
      const todayKey = dateKey(new Date());
      const colCount = days.length;
      const routineOpen = state.routineMode !== "off";
      const isCompressed = gridScaleMode === "compress";
      const panelHeightClass = routineOpen
        ? "max-h-[calc(100vh-460px)] min-h-[170px]"
        : "max-h-[calc(100vh-195px)] min-h-[260px]";

      let calendarBody = "";
      let computedHourH = 0;

      if (viewMode === "list") {
        calendarBody = `
          <div class="smooth-scroll overflow-auto flex-1 ${panelHeightClass} rounded-2xl transition-[max-height] duration-200">
            <div class="grid gap-3 h-full min-h-[340px]" style="grid-template-columns: repeat(${colCount}, minmax(180px, 1fr))">
              ${days.map((d) => {
                const k = dateKey(d);
                const isToday = k === todayKey;
                const events = getEventsForDay(d);
                return `
                  <section class="bg-white rounded-2xl border ${isToday ? "border-sky-400" : "border-slate-200"} flex flex-col min-h-[340px] shadow-2xs">
                    <div class="sticky top-0 z-20 bg-white/95 backdrop-blur rounded-t-2xl px-2.5 py-2 border-b border-slate-100">
                      <div class="flex items-center gap-1.5 flex-nowrap min-w-0">
                        <span class="text-sm sm:text-base font-extrabold text-slate-900 leading-tight truncate">${d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })}</span>
                        ${isToday ? '<span class="px-1 py-0.5 rounded bg-sky-100 text-sky-700 text-[9px] font-extrabold uppercase tracking-tight shrink-0 leading-none">Today</span>' : ""}
                      </div>
                      ${renderOfficeTogglePair(d)}
                    </div>

                    <div class="p-2.5 flex flex-col gap-2 flex-1">
                      ${events.length === 0
                        ? '<div class="flex-1 rounded-xl border border-dashed border-slate-200/80 flex items-center justify-center text-xs text-slate-400">No events scheduled</div>'
                        : events.map((ev) => {
                            const m = memberObj(ev.memberId);
                            return `
                              <div class="rounded-xl border p-2.5 ${m.card}">
                                <div class="flex items-start justify-between gap-1.5">
                                  <span class="text-xs font-extrabold whitespace-normal break-words leading-snug">${esc(ev.title)}</span>
                                  <span class="w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center shrink-0 ${m.badgeBg}">${m.badge}</span>
                                </div>
                                <div class="text-[11px] opacity-85 mt-1 whitespace-normal break-words leading-snug">${fmtRange(ev)}</div>
                              </div>
                            `;
                          }).join("")}
                    </div>
                  </section>
                `;
              }).join("")}
            </div>
          </div>
        `;
      } else {
        const startHour = 0;
        const endHour = 24;
        const totalHours = endHour - startHour;
        const hours = Array.from({ length: totalHours }, (_, i) => startHour + i);

        // Keep hourH anchored around 8am-8pm (Compress) or 8am-5pm (Full) regardless of Routine drawer
        const baseViewportPx = Math.max(320, window.innerHeight - 315);
        const hourH = isCompressed
          ? Math.max(26, Math.floor(baseViewportPx / 12))
          : Math.max(48, Math.floor(baseViewportPx / 9));
        computedHourH = hourH;
        const gridH = totalHours * hourH;

        calendarBody = `
          <div id="timeGridScrollPane" class="smooth-scroll bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-auto flex-1 ${panelHeightClass} transition-[max-height] duration-200">
            <div class="min-w-[820px]">
              <div id="timeGridStickyHeader" class="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-3 pt-2 pb-1.5 grid gap-2" style="grid-template-columns: 60px repeat(${colCount}, minmax(0, 1fr))">
                <div class="text-[10px] font-bold uppercase text-slate-400 self-end pb-0.5">Time</div>
                ${days.map((d) => {
                  const isToday = dateKey(d) === todayKey;
                  return `
                    <div class="px-0.5 min-w-0">
                      <div class="flex items-center gap-1 flex-nowrap min-w-0">
                        <span class="text-[13px] sm:text-sm font-extrabold text-slate-900 leading-tight truncate">${d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" })}</span>
                        ${isToday ? '<span class="px-1 py-0.5 rounded bg-sky-100 text-sky-700 text-[9px] font-extrabold uppercase tracking-tight shrink-0 leading-none">Today</span>' : ""}
                      </div>
                      ${renderOfficeTogglePair(d)}
                    </div>
                  `;
                }).join("")}
              </div>

              <div class="border-b border-slate-200 bg-slate-50/70 px-3 py-1 grid gap-2 items-start" style="grid-template-columns: 60px repeat(${colCount}, minmax(0, 1fr))">
                <div class="text-[10px] font-bold uppercase text-slate-400 pt-1">All Day</div>
                ${days.map((d) => {
                  const allDayEvs = getEventsForDay(d).filter((e) => e.allDay);
                  return `
                    <div class="flex flex-col gap-1 min-h-[22px] px-0.5">
                      ${allDayEvs.map((ev) => {
                        const m = memberObj(ev.memberId);
                        return `
                          <div class="rounded-lg border px-2 py-0.5 text-[11px] font-bold flex items-start justify-between gap-1 ${m.card}">
                            <span class="whitespace-normal break-words leading-snug">${esc(ev.title)}</span>
                            <span class="w-4 h-4 rounded-full text-[9px] font-extrabold flex items-center justify-center shrink-0 mt-0.5 ${m.badgeBg}">${m.badge}</span>
                          </div>
                        `;
                      }).join("")}
                    </div>
                  `;
                }).join("")}
              </div>

              <div class="px-3 py-1 grid gap-2" style="grid-template-columns: 60px repeat(${colCount}, minmax(0, 1fr))">
                <div class="relative" style="height:${gridH}px">
                  ${hours.map((h) => {
                    const top = h * hourH;
                    const lbl = new Date(2026, 0, 1, h, 0).toLocaleTimeString([], { hour: "numeric" });
                    return `<div style="top:${top + 2}px" class="absolute right-2 text-[10px] font-medium text-slate-400 leading-none">${lbl}</div>`;
                  }).join("")}
                </div>

                ${days.map((d) => {
                  const timed = getEventsForDay(d).filter((e) => !e.allDay);
                  const laidOut = layoutTimedEvents(timed);
                  return `
                    <div class="relative rounded-xl bg-slate-50/50 border border-slate-200/70" style="height:${gridH}px">
                      ${hours.map((h) => `<div style="top:${h * hourH}px" class="absolute inset-x-0 border-t border-slate-200/70"></div>`).join("")}
                      ${laidOut.map(({ ev, col, cols }) => {
                        const m = memberObj(ev.memberId);
                        const s = new Date(ev.start);
                        const e = new Date(ev.end || ev.start);
                        const sDec = Math.max(0, s.getHours() + s.getMinutes() / 60);
                        const eDec = Math.min(24, Math.max(sDec + 0.5, e.getHours() + e.getMinutes() / 60));
                        const topPx = sDec * hourH;
                        const minH = isCompressed ? Math.max(18, (eDec - sDec) * hourH) : Math.max(36, (eDec - sDec) * hourH);
                        const widthPct = 100 / cols;
                        const leftPct = col * widthPct;

                        return `
                          <div style="top:${topPx}px;min-height:${minH}px;left:calc(${leftPct}% + 3px);width:calc(${widthPct}% - 6px)" class="absolute z-10 hover:z-20 rounded-lg border px-1.5 py-0.5 ${m.card} shadow-2xs overflow-hidden">
                            <div class="flex items-start justify-between gap-1">
                              <div class="min-w-0 flex-1">
                                <div class="text-[11px] font-extrabold whitespace-normal break-words leading-tight">${esc(ev.title)}</div>
                                ${isCompressed ? "" : `<div class="text-[11px] opacity-85 whitespace-normal break-words leading-snug mt-0.5">${fmtRange(ev)}</div>`}
                              </div>
                              <span class="w-3.5 h-3.5 rounded-full text-[9px] font-extrabold flex items-center justify-center shrink-0 ${m.badgeBg}">${m.badge}</span>
                            </div>
                          </div>
                        `;
                      }).join("")}
                    </div>
                  `;
                }).join("")}
              </div>
            </div>
          </div>
        `;
      }

      const routineLabel =
        state.routineMode === "morning"
          ? "Routine: Morning"
          : state.routineMode === "afternoon"
            ? "Routine: Afternoon"
            : "Routine: Off";

      const scaleToggleBtn = viewMode === "grid"
        ? `
          <button onclick="toggleGridScaleMode()" title="Toggle between Compressed (8am-8pm framed, scrollable) and Full height time grid" class="h-8 px-3 rounded-xl border text-xs font-bold transition ${
            isCompressed ? "bg-sky-50 border-sky-300 text-sky-900" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
          }">
            ${isCompressed ? "Compress" : "Full"}
          </button>
        `
        : "";

      const weekendToggleBtn = `
        <button onclick="toggleWeekend()" class="h-8 px-3 rounded-xl border text-xs font-bold transition ${
          state.showWeekend ? "bg-sky-50 border-sky-300 text-sky-900" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
        }">
          ${state.showWeekend ? "Weekend: On" : "Weekend: Off"}
        </button>
      `;

      const bottomToolbar = `
        <div class="mt-auto flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl border border-slate-200 px-3.5 py-2 shadow-2xs shrink-0">
          <div class="flex flex-wrap items-center gap-2">
            <div class="flex items-center bg-slate-100 p-0.5 rounded-xl">
              <button onclick="setViewMode('list')" class="px-3.5 h-8 rounded-lg text-xs font-bold transition ${viewMode === "list" ? "bg-sky-100 text-sky-950 shadow-2xs" : "text-slate-700"}">List Cards</button>
              <button onclick="setViewMode('grid')" class="px-3.5 h-8 rounded-lg text-xs font-bold transition ${viewMode === "grid" ? "bg-sky-100 text-sky-950 shadow-2xs" : "text-slate-700"}">Time Grid</button>
            </div>
            ${scaleToggleBtn}
            ${weekendToggleBtn}
          </div>

          <button onclick="cycleRoutineMode()" title="Cycle between Off, Morning, and Afternoon routine" class="flex items-center gap-2 h-8 px-3.5 rounded-xl border text-xs font-bold transition ${
            routineOpen ? "bg-sky-50 border-sky-300 text-sky-900" : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
          }">
            <span>${routineLabel}</span>
          </button>
        </div>
      `;

      const drawerHtml = state.routineMode === "off" ? "" : renderRoutineCard(state.routineMode, { large: false });

      document.getElementById("mainContent").innerHTML =
        renderFilterAndNavBar() +
        calendarBody +
        drawerHtml +
        bottomToolbar;

      if (viewMode === "grid") {
        applyGridScrollPosition(computedHourH, savedScrollTop, preserveScroll);
      }
    }

    function renderShopping() {
      const hasDone = state.shoppingList.some((i) => i.done);
      document.getElementById("mainContent").innerHTML = `
        <section class="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex flex-col gap-4 overflow-y-auto">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-base font-extrabold text-slate-900">Shopping List</h2>
            ${hasDone ? `<button onclick="clearCheckedShopping()" class="px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700">Clear Checked</button>` : ""}
          </div>
          <form onsubmit="addShoppingItem(event)" class="flex gap-2">
            <input id="shoppingInput" type="text" placeholder="Add item to shopping list…" class="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <button class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Add</button>
          </form>
          <ul class="divide-y divide-slate-100">
            ${state.shoppingList.length === 0
              ? `<li class="py-6 text-center text-sm text-slate-400">Your shopping list is empty.</li>`
              : state.shoppingList.map((item) => `
                <li class="py-2.5 flex items-center justify-between gap-3">
                  <button onclick="toggleShoppingItem('${item.id}')" class="flex items-center gap-2.5 text-left flex-1">
                    <span class="w-5 h-5 rounded-md border flex items-center justify-center text-xs font-bold ${item.done ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-300"}">${item.done ? "✓" : ""}</span>
                    <span class="text-sm ${item.done ? "line-through text-slate-400" : "text-slate-800"}">${esc(item.text)}</span>
                  </button>
                  <button onclick="delShoppingItem('${item.id}')" class="text-xs text-slate-400 hover:text-rose-600">Remove</button>
                </li>
              `).join("")}
          </ul>
        </section>
      `;
    }

    function addShoppingItem(e) {
      e.preventDefault();
      const v = (document.getElementById("shoppingInput")?.value || "").trim();
      if (!v) return;
      state.shoppingList.unshift({ id: `s-${Date.now()}`, text: v, done: false });
      saveState({ shoppingList: state.shoppingList });
      render({ preserveScroll: true });
    }

    function toggleShoppingItem(id) {
      const it = state.shoppingList.find((t) => t.id === id);
      if (!it) return;
      it.done = !it.done;
      saveState({ shoppingList: state.shoppingList });
      render({ preserveScroll: true });
    }

    function delShoppingItem(id) {
      state.shoppingList = state.shoppingList.filter((t) => t.id !== id);
      saveState({ shoppingList: state.shoppingList });
      render({ preserveScroll: true });
    }

    function clearCheckedShopping() {
      state.shoppingList = state.shoppingList.filter((t) => !t.done);
      saveState({ shoppingList: state.shoppingList });
      render({ preserveScroll: true });
    }

    function renderTodo() {
      document.getElementById("mainContent").innerHTML = `
        <section class="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex flex-col gap-4 overflow-y-auto">
          <h2 class="text-base font-extrabold text-slate-900">To-Do</h2>
          <form onsubmit="addTodo(event)" class="flex gap-2">
            <input id="todoInput" type="text" placeholder="Add task…" class="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <button class="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold">Add</button>
          </form>
          <ul class="divide-y divide-slate-100">
            ${state.todos.map((t) => `
              <li class="py-2.5 flex items-center justify-between gap-3">
                <button onclick="toggleTodo('${t.id}')" class="flex items-center gap-2.5 text-left flex-1">
                  <span class="w-5 h-5 rounded-md border flex items-center justify-center text-xs font-bold ${t.done ? "bg-sky-600 border-sky-600 text-white" : "border-slate-300"}">${t.done ? "✓" : ""}</span>
                  <span class="text-sm ${t.done ? "line-through text-slate-400" : "text-slate-800"}">${esc(t.text)}</span>
                </button>
                <button onclick="delTodo('${t.id}')" class="text-xs text-slate-400 hover:text-rose-600">Remove</button>
              </li>
            `).join("")}
          </ul>
        </section>
      `;
    }

    function addTodo(e) {
      e.preventDefault();
      const v = (document.getElementById("todoInput")?.value || "").trim();
      if (!v) return;
      state.todos.unshift({ id: String(Date.now()), text: v, done: false });
      saveState({ todos: state.todos });
      render({ preserveScroll: true });
    }

    function toggleTodo(id) {
      const it = state.todos.find((t) => t.id === id);
      if (!it) return;
      it.done = !it.done;
      saveState({ todos: state.todos });
      render({ preserveScroll: true });
    }

    function delTodo(id) {
      state.todos = state.todos.filter((t) => t.id !== id);
      saveState({ todos: state.todos });
      render({ preserveScroll: true });
    }

    function renderPlans() {
      document.getElementById("mainContent").innerHTML = `
        <section class="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex flex-col gap-4 overflow-y-auto">
          <h2 class="text-base font-extrabold text-slate-900">Plans</h2>
          <form onsubmit="addPlan(event)" class="grid grid-cols-1 md:grid-cols-3 gap-2">
            <input id="planTitle" type="text" placeholder="Plan title…" class="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input id="planNotes" type="text" placeholder="Details…" class="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <button class="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold">Add Plan</button>
          </form>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${state.plans.map((p) => `
              <div class="rounded-xl border border-slate-200 p-3.5 flex items-start justify-between gap-2">
                <div>
                  <div class="text-sm font-extrabold text-slate-900">${esc(p.title)}</div>
                  <div class="text-xs text-slate-500 mt-0.5">${esc(p.notes || "")}</div>
                </div>
                <button onclick="delPlan('${p.id}')" class="text-xs text-slate-400 hover:text-rose-600">Remove</button>
              </div>
            `).join("")}
          </div>
        </section>
      `;
    }

    function addPlan(e) {
      e.preventDefault();
      const title = (document.getElementById("planTitle")?.value || "").trim();
      const notes = (document.getElementById("planNotes")?.value || "").trim();
      if (!title) return;
      state.plans.unshift({ id: String(Date.now()), title, notes });
      saveState({ plans: state.plans });
      render({ preserveScroll: true });
    }

    function delPlan(id) {
      state.plans = state.plans.filter((p) => p.id !== id);
      saveState({ plans: state.plans });
      render({ preserveScroll: true });
    }

    function renderSettings() {
      const members = getMembers();
      const colorKeys = Object.keys(COLOR_THEMES);

      const activeBannerObj = BANNER_OPTIONS.find((b) => b.key === state.bannerColor) || BANNER_OPTIONS[0];
      const bannerSwatches = BANNER_OPTIONS.map((opt) => {
        const selected = state.bannerColor === opt.key;
        return `
          <button
            onclick="setBannerColor('${opt.key}')"
            title="${opt.label}"
            aria-label="Top banner ${opt.label}"
            class="w-6 h-6 rounded-full ${opt.swatch} transition flex items-center justify-center ${
              selected ? "ring-2 ring-offset-2 ring-slate-900 scale-105" : "opacity-80 hover:opacity-100"
            }"
          ></button>
        `;
      }).join("");

      const memberColorRows = members.map((m) => `
        <div class="flex flex-wrap items-center justify-between gap-2 py-2.5 border-b border-slate-100">
          <div class="flex items-center gap-2">
            <span class="w-3 h-3 rounded-full ${m.dot}"></span>
            <span class="text-sm font-bold text-slate-900">${esc(m.name)}</span>
            <span class="text-xs text-slate-400">(${esc(COLOR_THEMES[m.color]?.label || m.color)})</span>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            ${colorKeys.map((ck) => {
              const ct = COLOR_THEMES[ck];
              const selected = m.color === ck;
              return `
                <button
                  onclick="setMemberColor('${m.id}', '${ck}')"
                  title="${ct.label}"
                  aria-label="${m.name} ${ct.label}"
                  class="w-6 h-6 rounded-full ${ct.swatch} transition flex items-center justify-center ${
                    selected ? "ring-2 ring-offset-2 ring-slate-900 scale-105" : "opacity-75 hover:opacity-100"
                  }"
                ></button>
              `;
            }).join("")}
          </div>
        </div>
      `).join("");

      const presetIconBtns = FUNNY_ICONS.map((ic) => {
        const active = state.titleIcon === ic;
        return `
          <button
            onclick="setTitleIcon('${ic}')"
            class="w-9 h-9 rounded-xl border text-lg flex items-center justify-center transition ${
              active ? "bg-sky-50 border-sky-400 shadow-2xs" : "bg-white border-slate-200 hover:bg-slate-50"
            }"
          >${ic}</button>
        `;
      }).join("");

      document.getElementById("mainContent").innerHTML = `
        <section class="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex flex-col gap-5 overflow-y-auto">
          <div>
            <h2 class="text-base font-extrabold text-slate-900">Settings &amp; Sync</h2>
            <p class="text-xs text-slate-500">Secrets supported: <code>ICS_URL_FAMILY</code>, <code>ICS_URL_NAT</code>, <code>ICS_URL_ROB</code>, <code>ICS_URL_HAMISH</code>, <code>ICS_URL_SEB</code> · KV binding: <code>FAMILY_STATE</code>.</p>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div class="flex items-center gap-2">
              <span class="text-sm font-bold text-slate-900">Top Banner Color</span>
              <span class="text-xs text-slate-400">(${esc(activeBannerObj.label)})</span>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              ${bannerSwatches}
            </div>
          </div>

          <div class="flex flex-col gap-2.5 border-b border-slate-100 pb-4">
            <div class="text-sm font-bold text-slate-900">Title Icon / Emoji</div>
            <div class="flex flex-wrap items-center gap-2">
              ${presetIconBtns}
              <input
                id="customTitleIconInput"
                type="text"
                maxlength="6"
                value="${esc(state.titleIcon || "🐨")}"
                onchange="setTitleIcon(this.value)"
                aria-label="Custom title icon or emoji"
                class="w-20 rounded-xl border border-slate-300 px-2.5 py-1.5 text-sm text-center font-bold"
              />
            </div>
          </div>

          <div class="flex flex-col">
            <div class="text-sm font-bold text-slate-900 mb-1">Calendar Colors</div>
            ${memberColorRows}
          </div>

          <div class="flex flex-col">
            <label class="flex items-center justify-between py-2 border-b border-slate-100 text-sm font-medium">
              <span>Strip event notes on fetch</span>
              <input type="checkbox" ${state.privacy.stripNotes ? "checked" : ""} onchange="setPriv('stripNotes', this.checked)" class="w-4 h-4" />
            </label>
            <label class="flex items-center justify-between py-2 border-b border-slate-100 text-sm font-medium">
              <span>Hide event locations</span>
              <input type="checkbox" ${state.privacy.hideLocation ? "checked" : ""} onchange="setPriv('hideLocation', this.checked)" class="w-4 h-4" />
            </label>
          </div>

          <div class="text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-700">
            ${usingFallback
              ? `Showing sample data (${esc(lastErrorMessage || "check ICS secrets / Worker deployment")}).`
              : esc(JSON.stringify(feedStatuses))}
          </div>
        </section>
      `;
    }

    function setPriv(k, v) {
      state.privacy[k] = Boolean(v);
      saveState();
      refreshEvents(true);
    }

    function esc(s) {
      return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    function render({ preserveScroll = false } = {}) {
      ensureDailyRoutineReset();
      updateClock();
      syncHeaderStyle();
      syncBadges();
      if (activeSection === "schedule") renderSchedule({ preserveScroll });
      else if (activeSection === "routines") renderDedicatedRoutines();
      else if (activeSection === "shopping") renderShopping();
      else if (activeSection === "todo") renderTodo();
      else if (activeSection === "plans") renderPlans();
      else if (activeSection === "settings") renderSettings();
    }

    updateClock();
    setInterval(handleTick, 30000);
    setInterval(() => pullSharedState({ silent: true }), 20000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        pullSharedState({ silent: true });
      }
    });
    window.addEventListener("resize", () => {
      if (activeSection === "schedule" && viewMode === "grid") {
        renderSchedule({ preserveScroll: true });
      }
    });
    render();
    refreshEvents(false);
    pullSharedState({ silent: false });
  </script>
</body>
</html>
