"use strict";

/* ==========================================================================
   tasks.js — tareas, listas y parámetros (todo se guarda en este dispositivo)

   Datos (localStorage "flucti:data:v1"):
     params: parámetros por defecto: los que reciben las listas nuevas
     lists:  listas { id, kind, name, hidden, showCompleted, sort, params, layout, highlight, links, filter }; name null = nombre por defecto ("Actual")
             kind: "own" (independiente: tiene sus propias tareas) o "linked" (dependiente: no guarda tareas, muestra
             las de otras listas independientes)
             links: (dependientes) [{ listId }]; sus parámetros no se crean: son todos los distintos de las listas de origen
             filter: (dependientes) requisitos sobre los parámetros de esta lista: { match, groups: [{ match, conditions }] }
             (cada grupo une sus condiciones con Y/"all" u O/"any"; "match" une los grupos entre sí)
             params: los parámetros de esa lista (cada una tiene los suyos); el que lleva ref: true es el referente de la lista
             (el que se escribe en el recuadro de la lista y da nombre a las tareas; por defecto, el título)
             layout: cómo se ve cada parámetro en la lista y en qué orden { id, style, color }
             highlight: qué tareas se resaltan { match, groups: [{ match, conditions: [{ param, op, value }] }], color, blink }
             (el orden del array es el orden en que se ven las listas)
     tasks:  tareas { id, listId, kind, title, values, recurrence, done, completedAt, createdAt }
     events: períodos de los horarios { id, scheduleId, kind: "once", title, values (con period: { start, end, allDay }), taskIds, createdAt }
             Un horario es una lista con kind "schedule" (days: 0 = automático, 1 a 7 = días fijos): se mueve, oculta y
             renombra como cualquier lista, y sus parámetros (título, período y color por defecto) se editan igual.

   Norma: ninguna actualización borra las tareas guardadas. Al cambiar el formato de los datos se
   guarda antes una copia de seguridad, y las tareas completadas se marcan en vez de eliminarse.
   ========================================================================== */
(() => {
  const { t, tn } = I18n;
  const { h, icon, uid, clone, dates, segmented, dropdown, datePicker, timePicker, richEditor, richHtml, richPlain } = UI;
  const { toDateString, parseDateString, diffDays, todayString, addDays, addMonths, WEEK_ORDER, weekdayName, dayNumber, pad2 } = dates;
  const $ = (id) => document.getElementById(id);

  const STORAGE_KEY = "flucti:data:v1";
  const STATE_VERSION = 5;
  const STRIKE_DELAY = 380; // tiempo que se ve la tarea tachada
  const LEAVE_DURATION = 320; // duración de la animación de salida

  /* ------------------------------------------------------------------------
     Fechas en pantalla
     ------------------------------------------------------------------------ */
  function shortDate(text, today) {
    const sameYear = text.slice(0, 4) === today.slice(0, 4);
    const options = { weekday: "short", day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }) };
    return new Intl.DateTimeFormat(I18n.current().locale, options).format(parseDateString(text));
  }

  // Texto de una fecha con hora opcional: "Hoy", "Mañana 18:00", "mié 12 nov", "Vencida · 3 nov"…
  function dateLabel(value, today) {
    const diff = diffDays(value.date, today);
    let text;
    if (diff === 0) text = t("due.today");
    else if (diff === 1) text = t("due.tomorrow");
    else if (diff < 0) text = t("due.overdue", { date: shortDate(value.date, today) });
    else text = shortDate(value.date, today);
    return { text: text + (value.time ? ` ${value.time}` : ""), diff };
  }

  // Texto de un período: "Todo el día", "10:00–11:30" o, si abarca varios días, "mié 12 nov 10:00 – jue 13 nov 09:00".
  function periodText(p) {
    const today = todayString();
    const day = (x) => shortDate(x.date, today) + (p.allDay || !x.time ? "" : ` ${x.time}`);
    if (p.start.date === p.end.date) return p.allDay ? t("event.allDay") : `${p.start.time}–${p.end.time}`;
    return `${day(p.start)} – ${day(p.end)}`;
  }

  /* ------------------------------------------------------------------------
     Parámetros de las tareas
     Los que trae la app tienen una definición fija (BUILTIN); del usuario solo se guarda
     en qué tipos de tarea aparecen (once / recurring) y si son obligatorios.
     Todos se pueden quitar excepto el título. Al quitar un parámetro no se borra lo que ya
     tienen guardado las tareas: si se vuelve a añadir, reaparece.
     ------------------------------------------------------------------------ */
  const TYPES = ["text", "textarea", "number", "date", "select", "checkbox"];

  const BUILTIN = {
    title: { type: "text", kinds: ["once", "recurring"] }, // por defecto es el referente de la lista: mientras lo sea no se puede quitar ni hacer opcional
    description: { type: "textarea", kinds: ["once", "recurring"] },
    due: { type: "date", kinds: ["once"] },
    date: { type: "date", kinds: ["recurring"] },
    repeat: { type: "recurrence", kinds: ["recurring"], alwaysRequired: true },
    planned: { type: "date", kinds: ["once", "recurring"] },
    source: { type: "text", kinds: ["once", "recurring"] }, // solo en las dependientes: nombre de la lista de la que viene la tarea
    energy: { type: "select", kinds: ["once", "recurring"] }, // sus opciones se editan como las de cualquier lista desplegable
    // Solo en los horarios (event: true). Sus períodos son de un único tipo ("once"); el período no se puede quitar.
    period: { type: "period", kinds: ["once"], alwaysRequired: true, fixed: true, event: true },
    color: { type: "color", kinds: ["once"], event: true }, // color del período; sin él, el del tema
  };

  // Por defecto: descripción, vencimiento (hora opcional), planificación (opcional) y energía.
  const DEFAULT_PARAMS = [
    { id: "title", once: true, recurring: true, required: true, ref: true },
    { id: "description", once: true, recurring: true, required: false },
    { id: "due", once: true, recurring: false, required: false },
    { id: "date", once: false, recurring: true, required: true },
    { id: "repeat", once: false, recurring: true, required: true },
    { id: "planned", once: true, recurring: true, required: false },
    { id: "energy", once: true, recurring: true, required: false },
  ];

  // Parámetros de un horario al crearlo: título, período (inicio y final, o todo el día) y color.
  const DEFAULT_EVENT_PARAMS = [
    { id: "title", once: true, recurring: false, required: true, ref: true },
    { id: "period", once: true, recurring: false, required: true },
    { id: "color", once: true, recurring: false, required: false },
  ];

  // Opciones de la energía al empezar, de más a menos. Se pueden cambiar, quitar y añadir otras.
  const DEFAULT_ENERGY = [
    { id: "high", color: "#dc2626" },
    { id: "medium", color: "#ca8a04" },
    { id: "low", color: "#16a34a" },
  ];
  const DEFAULT_SORT = [
    { by: "due", dir: "asc" }, // primero las que vencen antes
    { by: "energy", dir: "desc" }, // y, a igual fecha, las que más energía suponen
  ];

  // Resaltado: las tareas que cumplen las condiciones se pintan de un color (o parpadean). Por defecto, las que vencen mañana.
  // color: "auto" (el del tema) o un color #rrggbb. Las condiciones van en grupos: dentro de cada grupo se cumplen todas
  // ("all", Y) o alguna ("any", O) y, entre grupos, también ("match" de la raíz).
  const DEFAULT_HIGHLIGHT = { match: "all", color: "auto", blink: false, groups: [{ match: "all", conditions: [{ param: "due", op: "inDays", value: 1 }] }] };
  const HL_OPS = {
    date: ["before", "beforeOrToday", "today", "afterOrToday", "after", "daysAgo", "inDays", "daysAgoOrMore", "inDaysOrMore", "empty", "notEmpty"],
    select: ["is", "isNot", "empty", "notEmpty"],
    text: ["contains", "empty", "notEmpty"],
    number: ["gt", "lt", "eq", "empty", "notEmpty"],
    checkbox: ["checked", "unchecked"],
  };
  // "overdue" y "withinDays" son de versiones anteriores: "overdue" pasa a "before"; "withinDays" se sigue entendiendo, pero ya no se ofrece.
  const HL_NEEDS = { daysAgo: "number", inDays: "number", daysAgoOrMore: "number", inDaysOrMore: "number", withinDays: "number", is: "select", isNot: "select", contains: "text", gt: "number", lt: "number", eq: "number" };
  const hlGroup = (type) => (type === "textarea" ? "text" : type);

  // Cómo se ve un parámetro en las tareas de una lista: título, descripción, dato (texto pequeño),
  // etiqueta (palabra con contorno), etiqueta de color (rellena) u oculto.
  const STYLES = ["title", "description", "meta", "tag", "badge", "hidden"];
  const PALETTE = ["#2563eb", "#0d9488", "#16a34a", "#ca8a04", "#ea580c", "#dc2626", "#c026d3", "#64748b"];
  const DEFAULT_COLOR = PALETTE[0];
  const isColor = (v) => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
  const defaultStyle = (id, ref = false) => (ref || id === "title" ? "title" : id === "description" ? "description" : id === "source" ? "tag" : id === "color" ? "hidden" : "meta");

  // Color del texto que se lee bien sobre un fondo (blanco u oscuro según lo claro que sea).
  function inkFor(color) {
    const n = parseInt(color.slice(1), 16);
    const luminance = (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
    return luminance > 0.6 ? "#1e293b" : "#ffffff";
  }
  /* ------------------------------------------------------------------------
     Estado: carga, normalización, copia de seguridad, migración y guardado
     ------------------------------------------------------------------------ */
  // Una lista nueva empieza con los parámetros por defecto (una copia: cambiar los de una lista no toca los demás).
  function makeList({ id = uid(), name = null, params = DEFAULT_PARAMS, kind = "own" } = {}) {
    return {
      id,
      kind,
      name,
      ...(kind === "schedule" ? { days: 1, fullDays: 7, step: { n: 1, unit: "day" }, bigStep: { n: 1, unit: "month" }, showPast: true, showDoneTimers: true, alarm: "default", height: 0, hour: 0, taskLayout: null } : {}), // días a la vez (en el menú y ampliado), cuánto mueven la flecha simple y la doble, alto del bloque y alto de una hora en rem (0 = el de siempre); taskLayout: aspecto de las tareas en sus períodos (null = el de siempre)
      links: [],
      filter: { match: "all", groups: [] },
      hidden: false,
      pinned: false, // fijada: no se mueve de su sitio al repartirse las listas (pinCol, pinRow: su columna y fila)
      pinCol: null,
      pinRow: 0,
      showCompleted: false,
      sort: clone(DEFAULT_SORT),
      params: clone(params),
      layout: params.map((p) => ({ id: p.id, style: defaultStyle(p.id, p.ref === true), color: DEFAULT_COLOR })),
      highlight: clone(DEFAULT_HIGHLIGHT),
    };
  }

  function defaultState() {
    const list = makeList();
    return {
      version: STATE_VERSION,
      params: DEFAULT_PARAMS.map((p) => ({ ...p })),
      lists: [list],
      currentListId: list.id,
      tasks: [],
      events: [],
      settings: normalizeSettings(null),
    };
  }

  // Ajustes generales de la aplicación. timerPlace: dónde se pone la ventana flotante de los temporizadores al salir de Flucti.
  function normalizeSettings(raw) {
    const place = raw && raw.timerPlace;
    return {
      timerPlace: {
        v: place && (place.v === "top" || place.v === "bottom") ? place.v : "bottom",
        h: place && ["left", "center", "right"].includes(place.h) ? place.h : "right",
      },
      // copia de seguridad automática en un archivo: cada n minutos, horas o días
      backup: {
        enabled: Boolean(raw && raw.backup && raw.backup.enabled),
        n: raw && raw.backup && Number.isInteger(raw.backup.n) && raw.backup.n >= 1 && raw.backup.n <= 999 ? raw.backup.n : 30,
        unit: raw && raw.backup && ["minute", "hour", "day"].includes(raw.backup.unit) ? raw.backup.unit : "minute",
      },
      // color de fondo de la aplicación: "sun" (sigue al sol), "sky" (al cielo: sol y tiempo, como siempre), "white" o "black"
      background: raw && ["sun", "sky", "white", "black"].includes(raw.background) ? raw.background : "sky",
    };
  }

  // Opciones de una lista desplegable: { id, label, color }. Las guardadas como texto (versiones anteriores)
  // pasan a objetos con el mismo texto como id, para que los valores de las tareas sigan valiendo.
  // En la energía el nombre es opcional: sin él se usa el texto traducido.
  function normalizeOptions(raw, fallback) {
    const options = [];
    const seen = new Set();
    for (const o of Array.isArray(raw) ? raw : []) {
      const id = typeof o === "string" ? o : o && typeof o.id === "string" ? o.id : "";
      if (!id || seen.has(id)) continue;
      seen.add(id);
      const label = typeof o === "string" ? o : typeof o.label === "string" && o.label.trim() ? o.label : null;
      const color = o && isColor(o.color) ? o.color : PALETTE[options.length % PALETTE.length];
      options.push(label ? { id, label, color } : fallback ? { id, color } : { id, label: id, color });
    }
    return options.length || !fallback ? options : clone(fallback);
  }

  // Parámetros válidos de una lista o de los de por defecto. Siempre hay uno (y solo uno) que es el referente:
  // un parámetro de texto o de texto largo (por defecto, el título).
  function normalizeParams(raw, scope = "task") {
    const params = [];
    const seen = new Set();
    for (const p of Array.isArray(raw) ? raw : []) {
      if (!p || typeof p.id !== "string" || seen.has(p.id)) continue;
      const def = BUILTIN[p.id];
      if (def && (scope === "event" ? def.event || p.id === "title" : !def.event)) {
        seen.add(p.id);
        const entry = {
          id: p.id,
          once: def.kinds.includes("once") && p.once === true,
          recurring: def.kinds.includes("recurring") && p.recurring === true,
          required: def.alwaysRequired === true || p.required === true,
        };
        if (p.ref === true) entry.ref = true;
        if (def.type === "select") entry.options = normalizeOptions(p.options, DEFAULT_ENERGY);
        params.push(entry);
      } else if (TYPES.includes(p.type) && typeof p.name === "string" && p.name) {
        seen.add(p.id);
        const entry = {
          id: p.id,
          type: p.type,
          name: p.name,
          options: p.type === "select" ? normalizeOptions(p.options) : undefined,
          once: p.once === true,
          recurring: p.recurring === true,
          required: p.required === true,
        };
        if (p.ref === true) entry.ref = true;
        params.push(entry);
      }
    }

    // Referente: el marcado (si sigue siendo de texto), si no el título y, si no, el primer parámetro de texto.
    const textual = (p) => p.id !== "source" && ["text", "textarea"].includes(BUILTIN[p.id] ? BUILTIN[p.id].type : p.type);
    let ref = params.find((p) => p.ref && textual(p)) || params.find((p) => p.id === "title") || params.find(textual);
    if (!ref) {
      ref = { ...DEFAULT_PARAMS[0] };
      params.unshift(ref);
    }
    if (scope === "event" && !params.some((p) => p.id === "period")) params.splice(1, 0, { ...DEFAULT_EVENT_PARAMS[1] }); // el período nunca falta
    for (const p of params) delete p.ref;
    Object.assign(ref, { ref: true, once: true, recurring: true, required: true });
    return params;
  }

  // Aspecto guardado de los parámetros de una lista: orden, estilo y color (lo que falte lo completa layoutOf).
  function normalizeLayout(raw) {
    const layout = [];
    const seen = new Set();
    for (const e of Array.isArray(raw) ? raw : []) {
      if (!e || typeof e.id !== "string" || seen.has(e.id) || !STYLES.includes(e.style)) continue;
      seen.add(e.id);
      layout.push({ id: e.id, style: e.style, color: isColor(e.color) ? e.color : DEFAULT_COLOR });
    }
    return layout;
  }

  // Temporizador de un período: seconds (duración), strict (sin pausa), elapsed (ms ya hechos), startedAt (ms: cuándo se puso en marcha, o null) y done.
  function normalizeTimer(raw) {
    if (!raw || typeof raw !== "object" || !Number.isFinite(raw.seconds) || raw.seconds < 1) return null;
    const seconds = Math.min(99 * 3600 + 59 * 60 + 59, Math.floor(raw.seconds));
    return {
      seconds,
      strict: raw.strict === true,
      elapsed: Number.isFinite(raw.elapsed) && raw.elapsed > 0 ? Math.min(raw.elapsed, seconds * 1000) : 0,
      startedAt: Number.isFinite(raw.startedAt) && raw.startedAt > 0 ? raw.startedAt : null,
      done: raw.done === true,
    };
  }

  // Cuánto se mueve el horario con una flecha: n días, semanas o meses.
  function normalizeStep(raw, fallback) {
    return raw && Number.isInteger(raw.n) && raw.n >= 1 && raw.n <= 999 && ["day", "week", "month"].includes(raw.unit) ? { n: raw.n, unit: raw.unit } : { ...fallback };
  }

  // Aspecto de las tareas dentro de los períodos de un horario: como el de una lista, pero por parámetro "de cualquier lista"
  // (key: ver taskKeyOf). null = sin personalizar.
  function normalizeTaskLayout(raw) {
    if (!Array.isArray(raw)) return null;
    const out = [];
    const seen = new Set();
    for (const e of raw) {
      if (!e || typeof e.key !== "string" || seen.has(e.key) || !STYLES.includes(e.style)) continue;
      seen.add(e.key);
      out.push({ key: e.key, style: e.style, color: isColor(e.color) ? e.color : DEFAULT_COLOR });
    }
    return out;
  }

  // Condiciones válidas (sin las de operaciones desconocidas).
  function normalizeConditions(raw) {
    const ops = new Set([...Object.values(HL_OPS).flat(), "overdue", "withinDays"]);
    return (Array.isArray(raw) ? raw : [])
      .filter((c) => c && typeof c.param === "string" && ops.has(c.op))
      .map((c) => ({ param: c.param, op: c.op === "overdue" ? "before" : c.op, value: c.value === undefined || c.value === null ? "" : c.value }));
  }

  // Requisitos { match, groups }. El formato anterior ({ match, conditions }) pasa a un único grupo.
  function normalizeRequirements(raw) {
    const r = raw && typeof raw === "object" ? raw : {};
    if (Array.isArray(r.groups)) {
      const groups = r.groups
        .filter((g) => g && typeof g === "object")
        .map((g) => ({ match: g.match === "any" ? "any" : "all", conditions: normalizeConditions(g.conditions) }));
      return { match: r.match === "any" ? "any" : "all", groups };
    }
    const conditions = normalizeConditions(r.conditions);
    return { match: "all", groups: conditions.length ? [{ match: r.match === "any" ? "any" : "all", conditions }] : [] };
  }

  // Resaltado guardado de una lista; las listas anteriores a esta función empiezan con el resaltado por defecto.
  function normalizeHighlight(raw) {
    if (!raw || typeof raw !== "object") return clone(DEFAULT_HIGHLIGHT);
    return { ...normalizeRequirements(raw), color: isColor(raw.color) ? raw.color : "auto", blink: raw.blink === true };
  }

  // Períodos: { start: { date, time }, end: { date, time }, allDay }. "stamp" son los minutos desde 1970 (para comparar y sumar).
  function stamp(p) {
    return dayNumber(p.date) * 1440 + (p.time ? Number(p.time.slice(0, 2)) * 60 + Number(p.time.slice(3)) : 0);
  }

  function periodValid(p) {
    if (!p || !p.start || !p.end || !p.start.date || !p.end.date) return false;
    if (p.allDay) return p.end.date >= p.start.date;
    return Boolean(p.start.time && p.end.time) && stamp(p.end) > stamp(p.start);
  }

  // Rellenado pero con el final antes del inicio (para avisar con un texto concreto).
  function periodReversed(p) {
    return Boolean(p && p.start.date && p.end.date && (p.allDay || (p.start.time && p.end.time))) && !periodValid(p);
  }

  function normalizePeriod(raw) {
    if (!raw || typeof raw !== "object") return null;
    const part = (x) => ({ date: x && /^\d{4}-\d{2}-\d{2}$/.test(x.date) ? x.date : "", time: x && /^\d{2}:\d{2}$/.test(x.time) ? x.time : "" });
    const period = { start: part(raw.start), end: part(raw.end), allDay: raw.allDay === true };
    if (period.allDay) period.start.time = period.end.time = "";
    return periodValid(period) ? period : null;
  }

  // "Este día y los siguientes" elimina una repetición y todas las que vienen después: queda un último día (until).
  function untilOf(raw, anchor) {
    return typeof raw.until === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.until) && raw.until >= anchor ? { until: raw.until } : {};
  }

  // Repetición de un período (como la de las tareas recurrentes): la fecha de inicio del período es su ancla.
  function normalizeRecurrence(raw, anchor) {
    if (!raw || typeof raw !== "object") return null;
    if (raw.mode === "weekdays" && Array.isArray(raw.days)) {
      const days = [...new Set(raw.days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b);
      return days.length ? { mode: "weekdays", days, anchor, ...untilOf(raw, anchor) } : null;
    }
    if (raw.mode === "interval" && Number.isInteger(raw.every) && raw.every >= 1 && raw.every <= 999 && ["day", "week", "month", "year"].includes(raw.unit)) {
      return { mode: "interval", every: raw.every, unit: raw.unit, anchor, ...untilOf(raw, anchor) };
    }
    return null;
  }

  function fromStamp(n) {
    const minutes = n % 1440;
    return { date: addDays("1970-01-01", Math.floor(n / 1440)), time: `${pad2(Math.floor(minutes / 60))}:${pad2(minutes % 60)}` };
  }

  // Listas de origen de una dependiente.
  function normalizeLinks(raw) {
    const links = [];
    const seen = new Set();
    for (const k of Array.isArray(raw) ? raw : []) {
      if (!k || typeof k.listId !== "string" || seen.has(k.listId)) continue;
      seen.add(k.listId);
      links.push({ listId: k.listId });
    }
    return links;
  }

  // Aspecto de los parámetros de la lista, en el orden en que se ven. Los parámetros que aún no tienen
  // aspecto se añaden al final; los de parámetros quitados se conservan (por si el parámetro vuelve) pero no salen.
  function layoutOf(list) {
    for (const p of list.params) {
      if (!list.layout.some((e) => e.id === p.id)) list.layout.push({ id: p.id, style: defaultStyle(p.id, p.ref === true), color: DEFAULT_COLOR });
    }
    return list.layout.filter((e) => list.params.some((p) => p.id === e.id));
  }

  // Deja los datos en el formato actual sin perder ninguna tarea.
  function normalizeState(data) {
    const base = defaultState();
    if (!data || typeof data !== "object") return base;

    const params = normalizeParams(data.params);

    const lists = (Array.isArray(data.lists) ? data.lists : [])
      .filter((l) => l && typeof l.id === "string")
      .map((l) => ({
        id: l.id,
        kind: l.kind === "linked" || l.kind === "schedule" ? l.kind : "own",
        ...(l.kind === "schedule"
          ? {
            days: Number.isInteger(l.days) && l.days >= 1 && l.days <= 7 ? l.days : 1, // en el menú (antes había "automático", que ya no existe)
            fullDays: Number.isInteger(l.fullDays) && l.fullDays >= 1 && l.fullDays <= 7 ? l.fullDays : 7, // ampliado
            step: normalizeStep(l.step, { n: 1, unit: "day" }),
            bigStep: normalizeStep(l.bigStep, { n: 1, unit: "month" }),
            showPast: l.showPast !== false, // ver los períodos que ya han pasado
            showDoneTimers: l.showDoneTimers !== false, // ver los temporizadores terminados o pasados
            alarm: typeof l.alarm === "string" && l.alarm ? l.alarm : "default", // la alarma de sus temporizadores: "default", "none" o una de las cargadas
            height: Number.isFinite(l.height) && l.height >= 8 && l.height <= 90 ? l.height : 0,
            hour: Number.isFinite(l.hour) && l.hour >= 1.5 && l.hour <= 12 ? l.hour : 0,
            taskLayout: normalizeTaskLayout(l.taskLayout),
          }
          : {}),
        links: l.kind === "linked" ? normalizeLinks(l.links) : [],
        filter: normalizeRequirements(l.filter),
        name: typeof l.name === "string" && l.name.trim() ? l.name : null,
        hidden: l.hidden === true,
        pinned: l.pinned === true,
        pinCol: l.pinned === true && (l.pinCol === 0 || l.pinCol === 1) ? l.pinCol : null,
        pinRow: Number.isInteger(l.pinRow) && l.pinRow >= 0 ? l.pinRow : 0,
        showCompleted: l.showCompleted === true,
        sort: Array.isArray(l.sort)
          ? l.sort
            .filter((s) => s && typeof s.by === "string" && (s.dir === "asc" || s.dir === "desc" || (s.dir === "custom" && s.by === "sourceOrder")))
            .map((s) => ({ by: s.by, dir: s.dir, ...(Array.isArray(s.order) ? { order: s.order.filter((id) => typeof id === "string") } : {}) }))
          : clone(DEFAULT_SORT),
        // Las listas guardadas antes de tener parámetros propios conservan los que había.
        params:
          l.kind === "schedule"
            ? normalizeParams(Array.isArray(l.params) ? l.params : DEFAULT_EVENT_PARAMS, "event")
            : Array.isArray(l.params) ? normalizeParams(l.params) : clone(params),
        layout: normalizeLayout(l.layout),
        highlight: normalizeHighlight(l.highlight),
      }));
    if (!lists.length) lists.push(base.lists[0]);
    if (!lists.some((l) => l.kind === "own")) lists.unshift(base.lists[0]); // siempre hay una lista independiente
    if (lists.every((l) => l.hidden)) lists[0].hidden = false;
    lists.forEach((list) => {
      const ref = refOf(list.params);
      for (const e of layoutOf(list)) if (e.id === ref && e.style === "hidden") e.style = "title"; // el referente no se puede ocultar
    });
    const own = lists.filter((l) => l.kind === "own"); // solo estas guardan tareas
    lists.forEach((list) => (list.links = list.links.filter((k) => own.some((o) => o.id === k.listId))));
    lists.filter((l) => l.kind === "linked").forEach((list) => syncLinkedParams(list, lists));

    // Las tareas nunca se descartan: si algún dato falta se rellena con un valor por defecto.
    const tasks = [];
    for (const x of Array.isArray(data.tasks) ? data.tasks : []) {
      if (!x || typeof x !== "object" || typeof x.id !== "string") continue;
      const recurring = x.kind === "recurring" && x.recurrence && typeof x.recurrence === "object";
      const task = {
        id: x.id,
        listId: own.some((l) => l.id === x.listId) ? x.listId : own[0].id,
        kind: recurring ? "recurring" : "once",
        title: typeof x.title === "string" ? x.title : "—", // puede estar vacío si el referente de su lista es otro parámetro
        values: x.values && typeof x.values === "object" ? x.values : {},
        createdAt: Number.isFinite(x.createdAt) ? x.createdAt : Date.now(),
      };
      if (recurring) task.recurrence = x.recurrence; // puede llevar until (hasta cuándo), count (cuántas veces) y done (las ya hechas)
      if (x.done === true) {
        task.done = true;
        task.completedAt = Number.isFinite(x.completedAt) ? x.completedAt : task.createdAt;
      }
      tasks.push(task);
    }

    // Períodos de los horarios. Si sus fechas no valen se conservan como "todo el día" en la fecha en que se crearon.
    const schedules = lists.filter((l) => l.kind === "schedule");
    const taskIds = new Set(tasks.map((x) => x.id));
    const events = [];
    for (const x of Array.isArray(data.events) ? data.events : []) {
      if (!x || typeof x !== "object" || typeof x.id !== "string" || !schedules.some((l) => l.id === x.scheduleId)) continue;
      const createdAt = Number.isFinite(x.createdAt) ? x.createdAt : Date.now();
      const values = x.values && typeof x.values === "object" ? x.values : {};
      const day = toDateString(new Date(createdAt));
      const period = normalizePeriod(values.period) || { start: { date: day, time: "" }, end: { date: day, time: "" }, allDay: true };
      const timer = normalizeTimer(x.timer);
      const recurrence = normalizeRecurrence(x.recurrence, period.start.date); // un temporizador también puede repetirse
      events.push({
        id: x.id,
        scheduleId: x.scheduleId,
        kind: "once",
        title: typeof x.title === "string" ? x.title : "—",
        values: { ...values, period },
        ...(recurrence ? { recurrence } : {}),
        ...(timer ? { timer } : {}),
        ...(timer && typeof x.seriesId === "string" ? { seriesId: x.seriesId } : {}),
        taskIds: [...new Set(Array.isArray(x.taskIds) ? x.taskIds.filter((id) => taskIds.has(id)) : [])],
        listIds: [...new Set(Array.isArray(x.listIds) ? x.listIds.filter((id) => lists.some((l) => l.id === id && l.kind !== "schedule")) : [])],
        sort: x.sort === "desc" ? "desc" : "asc", // orden alfabético de las tareas sueltas del período
        showCompleted: x.showCompleted === true, // mostrar o no las tareas completadas del período
        exceptions: [...new Set(Array.isArray(x.exceptions) ? x.exceptions.filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) : [])], // días de una repetición eliminada
        createdAt,
      });
    }

    const current = lists.find((l) => l.id === data.currentListId && !l.hidden) || lists.find((l) => !l.hidden);
    return { version: STATE_VERSION, params, lists, currentListId: current.id, tasks, events, settings: normalizeSettings(data.settings) };
  }

  // Recoge las tareas de versiones anteriores de la app (lista simple, por cuenta o con sincronización).
  function migrateOldTasks(state) {
    const found = new Map();
    const add = (items) => {
      if (!Array.isArray(items)) return;
      for (const item of items) {
        if (item && typeof item.id === "string" && typeof item.name === "string" && item.name.trim() && !found.has(item.id)) {
          found.set(item.id, item);
        }
      }
    };
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        if (key === "tasks:v1" || key === "tareas:v1" || key.startsWith("tasks:v1:")) {
          add(JSON.parse(localStorage.getItem(key) || "[]"));
        } else if (key.startsWith("tasks:v2:")) {
          add((JSON.parse(localStorage.getItem(key) || "{}") || {}).tasks);
        }
      }
    } catch {
      /* se ignora: se empieza sin tareas antiguas */
    }
    let n = 0;
    for (const item of found.values()) {
      state.tasks.push({
        id: item.id,
        listId: state.lists[0].id,
        kind: "once",
        title: item.name.trim().slice(0, 120),
        values: {},
        createdAt: Number.isFinite(item.createdAt) ? item.createdAt : Date.now() - n++,
      });
    }
  }

  // Guarda una copia tal cual estaba antes de cambiar el formato de los datos (una sola vez por versión).
  function backup(raw, suffix) {
    try {
      const key = `${STORAGE_KEY}:${suffix}`;
      if (localStorage.getItem(key) === null) localStorage.setItem(key, raw);
    } catch {
      /* sin espacio o sin almacenamiento: no se puede hacer la copia */
    }
  }

  function loadState() {
    let raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch {
      /* se ignora */
    }
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || parsed.version !== STATE_VERSION) backup(raw, `backup-v${(parsed && parsed.version) || 0}`);
        return normalizeState(parsed);
      } catch {
        backup(raw, "corrupt"); // datos ilegibles: se conservan aparte antes de empezar de cero
      }
    }
    const fresh = defaultState();
    migrateOldTasks(fresh);
    return fresh;
  }

  let state = loadState();
  Flucti.background = state.settings.background; // script.js lo usa para el color de fondo

  // Historial para deshacer (Ctrl+Z) y rehacer (Ctrl+Mayús+Z): una copia de los datos tras cada cambio.
  const HISTORY_LIMIT = 100;
  const history = { past: [], future: [], current: JSON.stringify(state) };

  function persist(json) {
    try {
      localStorage.setItem(STORAGE_KEY, json);
    } catch {
      /* Sin almacenamiento disponible */
    }
  }

  function saveState() {
    const alive = new Set(state.tasks.map((x) => x.id));
    const lists = new Set(state.lists.map((l) => l.id));
    for (const e of state.events) {
      e.taskIds = e.taskIds.filter((id) => alive.has(id)); // una tarea o una lista eliminada sale de los períodos
      e.listIds = e.listIds.filter((id) => lists.has(id));
    }
    const json = JSON.stringify(state);
    persist(json);
    if (json === history.current) return;
    history.past.push(history.current);
    if (history.past.length > HISTORY_LIMIT) history.past.shift();
    history.current = json;
    history.future = [];
  }

  // Vuelve a una copia del historial y redibuja todo lo que esté a la vista.
  function restoreSnapshot(json) {
    state = normalizeState(JSON.parse(json));
    history.current = JSON.stringify(state);
    persist(history.current);
    renderGrid();
    if ($("settings-dialog").open) renderSettings();
    if ($("list-dialog").open) {
      if (state.lists.some((l) => l.id === editingListId)) renderListDialog();
      else $("list-dialog").close();
    }
  }

  function undo() {
    if (!history.past.length) return;
    history.future.push(history.current);
    restoreSnapshot(history.past.pop());
  }

  function redo() {
    if (!history.future.length) return;
    history.past.push(history.current);
    restoreSnapshot(history.future.pop());
  }

  /* ------------------------------------------------------------------------
     Consultas sobre el estado
     ------------------------------------------------------------------------ */
  const visibleLists = () => state.lists.filter((l) => !l.hidden);
  const listName = (list) => list.name || t("list.default");
  const listById = (id) => state.lists.find((l) => l.id === id) || state.lists.find((l) => l.kind === "own");
  const ownLists = () => state.lists.filter((l) => l.kind === "own");
  const hasParam = (params, id) => params.some((p) => p.id === id);
  const recurringAvailable = (params) => hasParam(params, "repeat"); // sin regla de repetición no hay tareas recurrentes nuevas

  // Parámetro con todos sus datos: nombre traducido, tipo, en qué tareas aparece y si es obligatorio.
  function paramInfo(p) {
    const def = BUILTIN[p.id];
    return {
      id: p.id,
      builtin: Boolean(def),
      type: def ? def.type : p.type,
      kinds: def ? def.kinds : ["once", "recurring"],
      ref: p.ref === true, // referente de la lista: se escribe en su recuadro y da nombre a las tareas
      locked: p.ref === true, // el referente no se quita, no se oculta ni se hace opcional
      fixed: Boolean(def && def.fixed), // el período de un horario no se quita
      fixedRequired: p.ref === true || Boolean(def && def.alwaysRequired),
      options: (def ? def.type : p.type) === "select" ? resolveOptions(p) : null,
      name: def ? t(`param.${p.id}`) : p.name,
      once: p.once,
      recurring: p.recurring,
      required: p.required,
    };
  }

  const allParams = (params) => params.map(paramInfo);
  const paramsFor = (params, kind) => allParams(params).filter((p) => p[kind]); // los que lleva ese tipo de tarea
  const paramById = (params, id) => allParams(params).find((p) => p.id === id);
  // id del parámetro referente (función, no const: se usa al cargar los datos, antes de llegar a esta línea)
  function refOf(params) {
    return (params.find((p) => p.ref) || params[0]).id;
  }

  // Nombre de una tarea: lo que tiene en el parámetro referente de su lista (o, si falta, su título).
  function nameOf(task, params) {
    const ref = refOf(params);
    if (ref !== "title") {
      const info = paramInfo(params.find((p) => p.id === ref));
      const raw = task.values[ref];
      const text = raw === undefined || raw === null ? "" : info.type === "textarea" ? richPlain(raw) : String(raw).trim();
      if (text) return text;
    }
    return task.title || "—";
  }
  // Opciones de un parámetro de lista desplegable: { id, label, color }. En la energía, mientras no se
  // le cambie el nombre, se usa el texto traducido.
  function resolveOptions(p) {
    const stored = p.options || (p.id === "energy" ? DEFAULT_ENERGY : []);
    return stored.map((o) => ({ id: o.id, label: o.label ?? (p.id === "energy" ? t(`energy.${o.id}`) : o.id), color: o.color }));
  }
  const optionOf = (info, value) => (info.options || []).find((o) => o.id === value) || null;
  const optionLabel = (info, value) => (optionOf(info, value) || { label: "" }).label;

  // Una lista desplegable se ordena por la posición de sus opciones: la primera es la "mayor".
  function selectRank(info, value) {
    const options = (info && info.options) || [];
    const i = options.findIndex((o) => o.id === value);
    return i === -1 ? null : options.length - i;
  }

  /* ------------------------------------------------------------------------
     Orden de las tareas
     ------------------------------------------------------------------------ */
  const dueOf = (task) => (task.kind === "recurring" ? task.values.date : task.values.due) || null;
  const dateKey = (v) => (v && v.date ? `${v.date}T${v.time || "23:59"}` : null);
  const kindOfType = (type) => ({ date: "date", number: "number", select: "level", checkbox: "level" })[type] || "text";

  // Criterios por los que se puede ordenar una lista (solo los de parámetros que existen).
  function sortCriteria(params = state.params) {
    const criteria = [];
    if (hasParam(params, "due") || hasParam(params, "date")) criteria.push({ id: "due", label: t("param.due"), kind: "date" });
    if (hasParam(params, "planned")) criteria.push({ id: "planned", label: t("param.planned"), kind: "date" });
    if (hasParam(params, "energy")) criteria.push({ id: "energy", label: t("param.energy"), kind: "level" });
    const ref = allParams(params).find((p) => p.ref); // "title" es el nombre de la tarea, es decir, su referente
    criteria.push({ id: "title", label: ref ? ref.name : t("param.title"), kind: "text" }, { id: "created", label: t("sort.created"), kind: "created" });
    if (hasParam(params, "source")) {
      criteria.push({ id: "sourceOrder", label: t("sort.source.order"), kind: "order" }, { id: "source", label: t("sort.source.name"), kind: "text" });
    }
    for (const p of allParams(params)) if (!p.builtin && !p.ref) criteria.push({ id: p.id, label: p.name, kind: kindOfType(p.type) });
    return criteria;
  }

  function sortValue(task, by, params, nameFn, rule) {
    switch (by) {
      case "due":
        return dateKey(dueOf(task));
      case "planned":
        return dateKey(task.values.planned);
      case "energy":
        return selectRank(params.get("energy"), task.values.energy);
      case "title":
        return nameFn(task);
      case "source":
        return task.values.source;
      case "sourceOrder": {
        // la lista de procedencia, según su posición entre las listas (la que se cambia arrastrándolas)
        // o, en "personalizado", según el orden elegido (las que no están en él, detrás y como en el menú)
        const i = state.lists.findIndex((l) => l.id === task.sourceId);
        if (rule && rule.dir === "custom") {
          const k = (rule.order || []).indexOf(task.sourceId);
          return k !== -1 ? k : i === -1 ? null : (rule.order || []).length + i;
        }
        return i === -1 ? null : i;
      }
      case "created":
        return task.createdAt;
      default: {
        const info = params.get(by);
        const v = task.values[by];
        if (!info || v === undefined || v === null || v === "") return null;
        if (info.type === "number") return Number(v);
        if (info.type === "date") return dateKey(v);
        if (info.type === "select") return selectRank(info, v);
        if (info.type === "checkbox") return v ? 1 : 0;
        if (info.type === "textarea") return richPlain(v);
        return String(v);
      }
    }
  }

  // Ordena por el primer criterio y, si empatan, por el siguiente. Lo que no tiene valor va siempre al final.
  function sortTasks(tasks, sort, source = state.params) {
    const kinds = new Map(sortCriteria(source).map((c) => [c.id, c.kind]));
    const params = new Map(allParams(source).map((p) => [p.id, p]));
    const rules = sort.filter((r) => kinds.has(r.by));
    const locale = I18n.current().locale;
    const nameFn = (task) => nameOf(task, source);

    return [...tasks].sort((a, b) => {
      for (const rule of rules) {
        const { by, dir } = rule;
        const va = sortValue(a, by, params, nameFn, rule);
        const vb = sortValue(b, by, params, nameFn, rule);
        const missingA = va === null || va === undefined;
        const missingB = vb === null || vb === undefined;
        if (missingA && missingB) continue;
        if (missingA) return 1;
        if (missingB) return -1;
        let cmp;
        if (kinds.get(by) === "text") cmp = String(va).localeCompare(String(vb), locale, { sensitivity: "base" });
        else cmp = va < vb ? -1 : va > vb ? 1 : 0;
        if (cmp !== 0) return dir === "desc" ? -cmp : cmp;
      }
      return b.createdAt - a.createdAt; // a igualdad total, la más reciente primero
    });
  }

  /* ------------------------------------------------------------------------
     Tareas recurrentes
     rec = { mode: "interval", every, unit, anchor } o { mode: "weekdays", days, anchor }
     ------------------------------------------------------------------------ */
  function occurrenceAt(rec, k) {
    switch (rec.unit) {
      case "day":
        return addDays(rec.anchor, rec.every * k);
      case "week":
        return addDays(rec.anchor, 7 * rec.every * k);
      case "month":
        return addMonths(rec.anchor, rec.every * k);
      default:
        return addMonths(rec.anchor, 12 * rec.every * k);
    }
  }

  // Primera fecha de la regla estrictamente posterior a "after".
  function nextOccurrence(rec, after) {
    if (rec.mode === "weekdays") {
      for (let i = 1; i <= 7; i++) {
        const day = addDays(after, i);
        if (rec.days.includes(parseDateString(day).getDay())) return day;
      }
      return addDays(after, 7);
    }
    for (let k = 0; k < 20000; k++) {
      const day = occurrenceAt(rec, k);
      if (day > after) return day;
    }
    return addDays(after, 1);
  }

  // Al completar una tarea recurrente pasa a su siguiente fecha (siempre posterior a hoy y a la actual).
  function advanceRecurring(task, today) {
    const previous = task.values.date || { date: today, time: "" };
    const current = previous.date;
    const next = nextOccurrence(task.recurrence, current > today ? current : today);
    task.values.date = { date: next, time: previous.time || "" };
    const planned = task.values.planned;
    if (planned && planned.date) planned.date = addDays(planned.date, diffDays(next, current)); // conserva la distancia
    return next;
  }

  function repeatSummary(rec) {
    let text;
    if (rec.mode === "weekdays") text = WEEK_ORDER.filter((d) => rec.days.includes(d)).map((d) => weekdayName(d)).join(", ");
    else if (rec.every === 1) text = t(`repeat.summary.${rec.unit}`);
    else text = t("repeat.summary.many", { count: rec.every, unit: tn(`repeat.unit.${rec.unit}`, rec.every) });
    if (rec.count) text += ` · ${t("repeat.end.summary.count", { done: rec.done || 0, count: rec.count })}`;
    else if (rec.until) text += ` · ${t("repeat.end.summary.until", { date: new Intl.DateTimeFormat(I18n.current().locale, { day: "numeric", month: "short", year: "numeric" }).format(parseDateString(rec.until)) })}`;
    return text;
  }

  const recurrenceValid = (rec) =>
    (rec.mode === "weekdays" ? rec.days.length > 0 : Number.isInteger(rec.every) && rec.every >= 1 && rec.every <= 999) &&
    (rec.end !== "until" || Boolean(rec.until)) &&
    (rec.end !== "count" || (Number.isInteger(rec.count) && rec.count >= 1 && rec.count <= 999));

  /* ------------------------------------------------------------------------
     Resaltado: cada lista dice qué tareas se resaltan con condiciones sobre sus parámetros
     ------------------------------------------------------------------------ */
  // Parámetros que se pueden usar en una condición (el vencimiento y la fecha de las recurrentes cuentan como uno).
  function highlightParams(params) {
    const out = [];
    for (const p of allParams(params)) {
      if (p.id === "repeat") continue;
      if (p.id === "date") {
        if (!hasParam(params, "due")) out.push({ ...p, id: "due", name: t("param.due") });
        continue;
      }
      // La lista de origen se elige entre las listas (no se escribe): se guarda su id, para que cambiarle el nombre no rompa nada.
      if (p.id === "source") {
        const options = state.lists.filter((l) => l.kind !== "linked").map((l) => ({ id: l.id, label: listName(l) }));
        out.push({ ...p, type: "select", options });
        continue;
      }
      out.push(p);
    }
    return out;
  }

  const rawValue = (task, id) => (id === "title" ? task.title : id === "due" ? dueOf(task) : task.values[id]);

  function defaultConditionValue(op, info) {
    if (["inDays", "withinDays", "daysAgo", "daysAgoOrMore", "inDaysOrMore"].includes(op)) return 1;
    if (HL_NEEDS[op] === "select") return ((info && info.options) || [])[0]?.id ?? "";
    if (HL_NEEDS[op] === "number") return 0;
    return "";
  }

  function conditionMet(task, cond, info) {
    const raw = cond.param === "source" ? task.sourceId : rawValue(task, cond.param); // el origen se compara por id de lista
    const type = info.type;
    const empty =
      type === "date" ? !(raw && raw.date)
        : type === "checkbox" ? !raw
          : type === "textarea" ? richPlain(raw) === ""
            : raw === undefined || raw === null || String(raw).trim() === "";
    switch (cond.op) {
      case "empty": return empty;
      case "notEmpty": return !empty;
      case "checked": return raw === true;
      case "unchecked": return raw !== true;
      case "isNot": if (empty) return true; break;
      default:
    }
    if (empty) return false;
    if (HL_NEEDS[cond.op] && String(cond.value ?? "").trim() === "") return false; // condición a medio escribir

    if (type === "date") {
      const diff = diffDays(raw.date, todayString());
      const n = Number(cond.value);
      switch (cond.op) {
        case "before": case "overdue": return diff < 0;
        case "beforeOrToday": return diff <= 0;
        case "today": return diff === 0;
        case "afterOrToday": return diff >= 0;
        case "after": return diff > 0;
        case "daysAgo": return diff === -n;
        case "inDays": return diff === n;
        case "daysAgoOrMore": return diff <= -n;
        case "inDaysOrMore": return diff >= n;
        case "withinDays": return diff >= 0 && diff <= n;
        default: return false;
      }
    }
    if (type === "select") return cond.op === "is" ? raw === cond.value : cond.op === "isNot" ? raw !== cond.value : false;
    if (type === "number") {
      const a = Number(raw);
      const n = Number(cond.value);
      return cond.op === "gt" ? a > n : cond.op === "lt" ? a < n : cond.op === "eq" ? a === n : false;
    }
    if (cond.op === "contains") {
      const text = type === "textarea" ? richPlain(raw) : String(raw);
      return text.toLowerCase().includes(String(cond.value).trim().toLowerCase());
    }
    return false;
  }

  // ¿Cumple la tarea unos requisitos { match, groups }? Cada grupo une sus condiciones con Y (todas) u O (alguna) y los
  // grupos, entre sí, también. Las condiciones de parámetros quitados y los grupos vacíos no cuentan.
  // Devuelve null si no hay nada que comprobar (sin requisitos).
  function requirementsMet(task, req, infos) {
    const results = [];
    for (const group of req.groups) {
      const active = group.conditions.filter((c) => infos.has(c.param));
      if (!active.length) continue;
      const test = (c) => conditionMet(task, c, infos.get(c.param));
      results.push(group.match === "any" ? active.some(test) : active.every(test));
    }
    if (!results.length) return null;
    return req.match === "any" ? results.some(Boolean) : results.every(Boolean);
  }

  // El resaltado de la lista si la tarea cumple sus condiciones, o null.
  function highlightOf(task, list) {
    const hl = list.highlight;
    if (task.done || !hl) return null;
    const infos = new Map(highlightParams(list.params).map((p) => [p.id, p]));
    return requirementsMet(task, hl, infos) ? hl : null;
  }

  /* ------------------------------------------------------------------------
     Listas dependientes
     No guardan tareas: muestran las de las listas independientes que enlazan. Cada tarea se convierte en una
     "tarea virtual" con los parámetros de la dependiente (según lo que el usuario eligió en cada origen) y
     sobre ella se aplican los requisitos, el orden, el aspecto y el resaltado. Completarla o editarla actúa
     sobre la tarea real (task.real).
     ------------------------------------------------------------------------ */
  // Dos parámetros de listas distintas son "el mismo" si son el mismo predefinido, la misma lista desplegable
  // (mismo id: pasa al añadirlo con el + de otra lista) o tienen el mismo tipo y nombre.
  const paramKey = (info) => (info.builtin || info.type === "select" ? info.id : `${info.type}:${info.name.trim().toLowerCase()}`);

  // Los parámetros de una dependiente no se crean: son todos los distintos que tienen sus listas de origen
  // (el vencimiento y la fecha de las recurrentes cuentan como uno). Se recalculan al cambiar los orígenes.
  function syncLinkedParams(list, lists = state.lists) {
    const out = [{ ...DEFAULT_PARAMS[0] }, { id: "source", once: true, recurring: true, required: false }]; // título y lista de origen
    const byKey = new Map([["title", out[0]], ["source", out[1]]]);
    for (const link of list.links) {
      const source = lists.find((l) => l.id === link.listId && l.kind === "own");
      if (!source) continue;
      for (const p of source.params) {
        if (p.id === "repeat" || p.id === "title" || p.id === "source") continue;
        const def = BUILTIN[p.id];
        const id = p.id === "date" ? "due" : p.id;
        const type = def ? def.type : p.type;
        const key = def || type === "select" ? id : `${type}:${p.name.trim().toLowerCase()}`;
        const options = type === "select" ? p.options || (p.id === "energy" ? DEFAULT_ENERGY : []) : null;
        let entry = byKey.get(key);
        if (!entry) {
          entry = def ? { id, once: true, recurring: true, required: false } : { id, type, name: p.name, once: true, recurring: true, required: false };
          if (options) entry.options = [];
          byKey.set(key, entry);
          out.push(entry);
        }
        if (options) for (const o of options) if (!entry.options.some((x) => x.id === o.id)) entry.options.push(clone(o));
      }
    }
    list.params = out;
  }

  function convertValue(raw, from, to) {
    if (raw === undefined || raw === null) return undefined;
    if (to.type === "date") return raw && raw.date ? { date: raw.date, time: raw.time || "" } : undefined;
    if (to.type === "select") {
      const options = to.options || [];
      const fromOption = (from.options || []).find((o) => o.id === raw);
      const match = options.find((o) => o.id === raw) || (fromOption && options.find((o) => o.label.toLowerCase() === fromOption.label.toLowerCase()));
      return match ? match.id : undefined;
    }
    if (to.type === "text") return from.type === "textarea" ? richPlain(raw) : String(raw);
    return raw;
  }

  function tasksOfLinked(list) {
    const infos = allParams(list.params);
    const conditionInfos = new Map(highlightParams(list.params).map((p) => [p.id, p]));
    const out = [];
    for (const link of list.links) {
      const source = state.lists.find((l) => l.id === link.listId && l.kind === "own");
      if (!source) continue;
      const sourceInfos = highlightParams(source.params);
      const maps = infos.map((info) => [info, sourceInfos.find((p) => paramKey(p) === paramKey(info)) || null]);
      for (const real of state.tasks) {
        if (real.listId !== source.id) continue;
        const values = { source: listName(source) }; // cada tarea lleva el nombre de la lista de la que viene
        let title = nameOf(real, source.params);
        for (const [info, from] of maps) {
          if (!from) continue;
          const v = convertValue(rawValue(real, from.id), from, info);
          if (info.id === "title") {
            if (v) title = v;
          } else if (hasValue(v)) {
            values[info.id] = v;
          }
        }
        const virtual = { id: real.id, real, listId: list.id, sourceId: source.id, kind: "once", title, values, createdAt: real.createdAt, done: real.done === true, completedAt: real.completedAt };
        if (requirementsMet(virtual, list.filter, conditionInfos) !== false) out.push(virtual);
      }
    }
    return out;
  }

  /* ------------------------------------------------------------------------
     Tareas en pantalla
     Cada lista decide cómo se ve cada parámetro y en qué orden (list.layout: { id, style, color }):
     título, descripción, dato (texto pequeño), etiqueta, etiqueta de color u oculto.
     Los datos y las etiquetas seguidos se juntan en una misma fila.
     ------------------------------------------------------------------------ */
  function formatValue(info, value) {
    if (info.type === "date") return value && value.date ? dateLabel(value, todayString()).text : "";
    if (info.type === "select") return optionLabel(info, value);
    return String(value);
  }

  const hasValue = (v) => !(v === undefined || v === null || v === "" || v === false);

  // Lo que se enseña de un parámetro en una tarea, o null si no hay nada que enseñar:
  // { text, diff (días hasta la fecha), bars (nivel de energía), repeat }
  function shownValue(task, info, style) {
    if (info.id === "title") return task.title ? { text: task.title } : info.ref ? { text: "—" } : null;
    if (!info[task.kind]) return null; // el parámetro no está activo para este tipo de tarea
    if (info.id === "repeat") {
      return task.kind === "recurring" && task.recurrence ? { text: repeatSummary(task.recurrence), repeat: true } : null;
    }
    const value = task.values[info.id];
    if (!hasValue(value)) return null;
    const labeled = style === "meta" && !info.builtin; // los parámetros propios, como dato, llevan su nombre delante

    if (info.type === "period") return periodValid(value) ? { text: periodText(value) } : null;
    if (info.type === "color") return isColor(value) ? { text: info.name, color: value } : null;
    if (info.type === "date") {
      if (!value.date) return null;
      if (info.id === "planned") {
        const when = shortDate(value.date, todayString()) + (value.time ? ` ${value.time}` : "");
        return { text: style === "meta" ? t("meta.planned", { date: when }) : when };
      }
      const label = dateLabel(value, todayString());
      return { text: labeled ? `${info.name}: ${label.text}` : label.text, diff: info.id === "due" || info.id === "date" ? label.diff : null };
    }
    if (info.type === "select") {
      const option = optionOf(info, value);
      if (!option) return null; // la opción ya no existe: se conserva el dato, pero no se enseña
      if (info.id === "energy") {
        const bars = Math.max(1, Math.round((selectRank(info, value) / info.options.length) * 3)); // 1 a 3 barras
        return style === "meta" ? { text: `${info.name}: ${option.label}`, bars, color: option.color } : { text: option.label, color: option.color };
      }
      return { text: labeled ? `${info.name}: ${option.label}` : option.label, color: option.color };
    }
    if (value === true) return { text: info.name };
    if (info.type === "textarea") {
      const plain = richPlain(value);
      if (!plain) return null;
      return { text: labeled ? `${info.name}: ${plain}` : plain, html: richHtml(value) };
    }
    const text = formatValue(info, value);
    return { text: labeled ? `${info.name}: ${text}` : text };
  }

  function entryNode(task, info, entry) {
    const shown = shownValue(task, info, entry.style);
    return shown ? shownNode(task, shown, entry) : null;
  }

  function shownNode(task, shown, entry) {
    if (entry.style === "title") return h("span", { class: "task-name", text: shown.text });
    if (entry.style === "description") return h("div", { class: "task-desc", html: shown.html, text: shown.html ? null : shown.text });
    if (entry.style === "badge") {
      const color = shown.color || entry.color; // en las listas desplegables manda el color de la opción
      return h("span", { class: "badge", style: `--tag:${color};--tag-ink:${inkFor(color)}`, text: shown.text });
    }
    const emphasis = task.done ? "" : shown.diff < 0 ? " meta-overdue" : "";
    if (entry.style === "tag") {
      return h("span", { class: `tag${shown.color ? " has-color" : ""}${emphasis}`, style: shown.color ? `--tag:${shown.color}` : null, text: shown.text });
    }
    if (shown.bars) {
      const props = { class: "energy", role: "img", "aria-label": shown.text, style: shown.color ? `color:${shown.color}` : null, dataset: { level: shown.bars } };
      return h("span", props, h("i"), h("i"), h("i"));
    }
    return h(
      "span",
      { class: `meta${emphasis}` },
      shown.repeat ? icon("repeat", 13) : null,
      shown.color ? h("span", { class: "dot", style: `--dot:${shown.color}` }) : null,
      shown.text
    );
  }

  // Los parámetros de una tarea (o de un período) en el orden y con el aspecto de la lista.
  function entryBlocks(task, list, infos, entries) {
    const blocks = [];
    let row = null;
    for (const entry of entries || layoutOf(list)) { // sin entradas propias (null), el aspecto de la lista
      if (entry.style === "hidden") continue;
      const node = entry.name ? shownNode(task, { text: nameOf(task, list.params) }, entry) : entryNode(task, infos.get(entry.id), entry); // "name": el nombre de la tarea, sea cual sea su parámetro referente
      if (!node) continue;
      if (entry.style === "title" || entry.style === "description") {
        blocks.push(node);
        row = null;
      } else {
        if (!row) {
          row = h("div", { class: "task-meta" });
          blocks.push(row);
        }
        row.append(node);
      }
    }

    return blocks;
  }

  function taskElement(task, list, entering, entries) {
    const infos = new Map(allParams(list.params).map((p) => [p.id, p]));
    const hl = highlightOf(task, list); // las tareas que cumplen el resaltado de la lista
    const item = h("li", {
      class: `task${entering ? " entering" : ""}${hl ? ` is-highlighted${hl.blink ? " hl-blink" : ""}` : ""}${task.done ? " is-completed" : ""}`,
      style: hl ? `--hl:${hl.color === "auto" ? "var(--accent)" : hl.color}` : null,
      dataset: { id: task.id },
    });

    const checkbox = h("input", {
      type: "checkbox",
      class: "check",
      checked: task.done === true,
      disabled: task.locked === true, // una repetición de otro día de una recurrente: solo se ve
      "aria-label": t("task.complete", { name: nameOf(task, list.params) }),
      onchange: (event) => {
        const real = task.real || task; // en una lista dependiente, la tarea de verdad es la de su lista de origen
        if (task.done && !event.target.checked) restoreTask(real);
        else if (!task.done && event.target.checked) completeTask(real, item, list);
      },
    });

    const blocks = entryBlocks(task, list, infos, entries); // los parámetros, en el orden y con el aspecto de la lista (o del período)

    const body = h("div", { class: "task-body", onclick: () => openTaskDialogForEdit(task.real || task) }, blocks);
    item.append(h("div", { class: "task-row" }, h("div", { class: "task-content" }, checkbox, body)));
    return item;
  }

  // Las tareas únicas completadas se marcan (no se borran) y se muestran u ocultan según la lista.
  function completeTask(task, item, viewList) {
    item.classList.add("done");
    const list = viewList || state.lists.find((l) => l.id === task.listId); // la lista en la que se está viendo

    if (task.kind === "recurring") {
      const rec = task.recurrence;
      if (rec.count) rec.done = (rec.done || 0) + 1; // solo se cuentan si la repetición tiene un número de veces
      const today = todayString();
      const current = (task.values.date && task.values.date.date) || today;
      // era la última repetición: las que tocaban ya están hechas (por número de veces o porque la siguiente pasa de la fecha final)
      const last = Boolean(rec.count && rec.done >= rec.count) || Boolean(rec.until && nextOccurrence(rec, current > today ? current : today) > rec.until);
      if (!last) {
        advanceRecurring(task, today); // vuelve a aparecer con su siguiente fecha
        saveState();
        setTimeout(() => renderGrid(), STRIKE_DELAY);
        return;
      }
    }
    task.done = true;
    task.completedAt = Date.now();
    saveState();
    setTimeout(() => {
      if (list && list.showCompleted) {
        renderGrid();
        return;
      }
      item.classList.add("leaving");
      setTimeout(() => renderGrid(), LEAVE_DURATION);
    }, STRIKE_DELAY);
  }

  function restoreTask(task) {
    if (task.kind === "recurring" && task.recurrence && task.recurrence.done) task.recurrence.done -= 1; // una recurrente terminada vuelve a tener pendiente su última vez
    delete task.done;
    delete task.completedAt;
    saveState();
    renderGrid();
  }

  /* ------------------------------------------------------------------------
     Listas: una tarjeta por lista, con sus tareas dentro
     ------------------------------------------------------------------------ */
  const NEW_KEY = "__new__";
  const titleDrafts = new Map(); // texto escrito en el campo de cada lista (se conserva al redibujar)
  const inputs = new Map();
  let focusedKey = null; // campo que tiene el cursor (id de lista o NEW_KEY)
  let rendering = false;
  let addingList = false;
  let newListDraft = "";
  let newListInput = null;

  function trackFocus(input, key) {
    input.addEventListener("focus", () => (focusedKey = key));
    input.addEventListener("blur", () => {
      if (!rendering && focusedKey === key) focusedKey = null;
    });
  }

  const cleanTitle = (text) => text.trim().replace(/\s+/g, " ");

  // "Guardar": con solo el título se guarda al momento. Si falta un parámetro obligatorio, la tarea no se
  // pierde: se abre la ventana con el título escrito y se señala lo que falta para rellenarlo.
  function quickSave(list) {
    const input = inputs.get(list.id);
    const title = cleanTitle(input.value);
    if (!title) {
      input.classList.add("invalid"); // sin título no se guarda: el campo se señala en rojo
      input.focus();
      return;
    }
    const missing = paramsFor(list.params, "once").filter((p) => !p.ref && p.required);
    if (missing.length) {
      openTaskDialog(list, true);
      return;
    }
    // Lo escrito va al parámetro referente de la lista (por defecto, el título).
    const ref = refOf(list.params);
    const task = { id: uid(), listId: list.id, kind: "once", title: ref === "title" ? title : "", values: ref === "title" ? {} : { [ref]: title }, createdAt: Date.now() };
    state.tasks.push(task);
    saveState();
    titleDrafts.delete(list.id);
    focusedKey = list.id;
    renderGrid(task.id);
  }

  function addRow(list) {
    const input = h("input", {
      class: "add-input",
      type: "text",
      maxlength: 120,
      placeholder: t("task.input.placeholder"),
      "aria-label": t("task.input.label"),
      value: titleDrafts.get(list.id) || "",
      oninput: (event) => {
        titleDrafts.set(list.id, event.target.value);
        event.target.classList.remove("invalid");
      },
    });
    trackFocus(input, list.id);
    inputs.set(list.id, input);
    return h(
      "form",
      { class: "add", autocomplete: "off", onsubmit: (event) => (event.preventDefault(), quickSave(list)) },
      input,
      h("button", { class: "square-btn primary", type: "submit", "aria-label": t("task.save") }, icon("plus", 22)),
      h("button", { class: "square-btn", type: "button", "aria-haspopup": "dialog", "aria-label": t("task.params"), onclick: () => openTaskDialog(list) }, icon("sliders", 22))
    );
  }

  // Cabecera de una tarjeta (lista u horario): asa para moverla, título, número de tareas y opciones.
  function cardHead(list, total, full) {
    const count = total ? h("span", { class: "card-count", text: String(total) }) : null;
    const options = h(
      "button",
      { class: "icon-btn", type: "button", "aria-haspopup": "dialog", "aria-label": `${t("list.options")}: ${listName(list)}`, onclick: () => openListDialog(list.id) },
      icon("dots", 22)
    );
    const head = full
      ? h(
        "header",
        { class: "card-head" },
        h("button", { class: "icon-btn", type: "button", "aria-label": t("list.back"), onclick: closeFull }, icon("chevronLeft", 22)),
        h("h2", { class: "card-title", text: listName(list) }),
        count,
        options
      )
      : h(
        "header",
        { class: "card-head" },
        h("button", {
          class: `icon-btn small grip${list.pinned ? " is-pinned" : ""}`,
          type: "button",
          "aria-pressed": String(list.pinned === true),
          "aria-label": `${t(list.pinned ? "list.unpin" : "list.move")}: ${listName(list)}`,
          onpointerdown: (event) => startDrag(event, list.id), // un clic fija o suelta la lista; arrastrar la mueve
          onclick: (event) => event.detail === 0 && togglePin(list.id), // con el teclado (Intro o espacio)
          onkeydown: (event) => {
            const by = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
            if (!by) return;
            event.preventDefault();
            moveList(list.id, by);
          },
        }, icon(list.pinned ? "pin" : "grip", 18)),
        h(
          "h2",
          { class: "card-title" },
          h("button", { class: "card-title-btn", type: "button", text: listName(list), "aria-label": `${t("list.open")}: ${listName(list)}`, onclick: () => openFull(list.id) })
        ),
        count,
        options
      );

    return head;
  }

  // full: la lista a pantalla completa (se abre pulsando su título).
  function buildCard(list, enteringId, full = false) {
    if (list.kind === "schedule") return scheduleCard(list, full);
    const linked = list.kind === "linked";
    const items = linked ? tasksOfLinked(list) : state.tasks.filter((x) => x.listId === list.id);
    const pending = sortTasks(items.filter((x) => !x.done), list.sort, list.params);
    const completed = list.showCompleted ? items.filter((x) => x.done).sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0)) : [];

    const head = cardHead(list, pending.length, full);

    return h(
      "section",
      { class: `list-card${full ? " list-card-full" : ""}`, dataset: { list: list.id }, "aria-label": listName(list) },
      head,
      linked ? null : addRow(list),
      h("ul", { class: "list" }, pending.map((x) => taskElement(x, list, x.id === enteringId))),
      h("p", { class: "card-empty", text: t(linked && !list.links.length ? "link.empty" : "task.empty"), hidden: pending.length > 0 }),
      completed.length
        ? h(
          "div",
          { class: "completed" },
          h("h3", { class: "completed-title", text: `${t("task.completed.title")} · ${completed.length}` }),
          h("ul", { class: "list" }, completed.map((x) => taskElement(x, list, false)))
        )
        : null
    );
  }

  /* ------------------------------------------------------------------------
     Horarios: una lista de tipo "schedule" cuyos períodos (state.events) se ven por días y horas.
     Los períodos se pintan con las mismas piezas que las tareas (aspecto de los parámetros) y llevan
     tareas: las sueltas que se les añaden y las de las listas que tengan asignadas (en el orden de cada lista).
     Completarlas aquí las completa también en su lista.
     ------------------------------------------------------------------------ */
  const viewStart = new Map(); // primer día que se ve de cada horario (no se guarda: al recargar vuelve a hoy)
  const schedScroll = new Map(); // desplazamiento vertical de cada horario (proporción), para no perderlo al redibujar
  let placing = null; // { scheduleId, taskId } o { scheduleId, listId }: se está eligiendo el período al que añadir una tarea o una lista
  let expandedEventId = null; // período abierto a pantalla completa
  let expandedEventDate = null; // día de la repetición que se pulsó (para eliminar solo esa)
  let zoomTimer = 0;
  let showNow = null; // horario que debe desplazarse hasta la línea de la hora actual al dibujarse

  const clock = (minutes) => `${pad2(Math.floor(minutes / 60))}:${pad2(minutes % 60)}`;
  const daysOf = (list, full) => (full ? list.fullDays : list.days); // días que se ven a la vez: en el menú o ampliado
  const shiftBy = (date, step, direction) => (step.unit === "month" ? addMonths(date, direction * step.n) : addDays(date, direction * step.n * (step.unit === "week" ? 7 : 1)));
  const remPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

  // Primer día visible: el que se ha elegido o al que se ha llegado con las flechas; al empezar, hoy (con una semana entera, su lunes).
  function firstDay(list, full) {
    const chosen = viewStart.get(list.id);
    if (chosen) return chosen;
    const today = todayString();
    return daysOf(list, full) === 7 ? addDays(today, -((parseDateString(today).getDay() + 6) % 7)) : today;
  }

  function rangeLabel(from, to) {
    const locale = I18n.current().locale;
    if (from === to) return new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(parseDateString(from));
    const format = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
    return format.formatRange ? format.formatRange(parseDateString(from), parseDateString(to)) : `${format.format(parseDateString(from))} – ${format.format(parseDateString(to))}`;
  }

  // ¿Empieza una repetición en este día? (la primera es la fecha del propio período)
  function occursOn(rec, date) {
    if (date < rec.anchor || (rec.until && date > rec.until)) return false;
    if (rec.mode === "weekdays") return rec.days.includes(parseDateString(date).getDay());
    const diff = diffDays(date, rec.anchor);
    if (rec.unit === "day") return diff % rec.every === 0;
    if (rec.unit === "week") return diff % (7 * rec.every) === 0;
    const [y1, m1] = rec.anchor.split("-").map(Number);
    const [y2, m2] = date.split("-").map(Number);
    const months = (y2 - y1) * 12 + (m2 - m1);
    return months % (rec.unit === "year" ? 12 * rec.every : rec.every) === 0 && addMonths(rec.anchor, months) === date;
  }

  // Los períodos (con su fecha de cada repetición) que tocan los días entre "from" y "to".
  function occurrencePeriods(ev, from, to) {
    const p = ev.values.period;
    if (!ev.recurrence) return [p];
    const span = diffDays(p.end.date, p.start.date);
    const out = [];
    for (let d = addDays(from, -span); d <= to; d = addDays(d, 1)) {
      if (occursOn(ev.recurrence, d) && !ev.exceptions.includes(d)) out.push({ start: { date: d, time: p.start.time }, end: { date: addDays(d, span), time: p.end.time }, allDay: p.allDay });
    }
    return out;
  }

  // ¿Se ve este período en el horario? Según las opciones del horario: los períodos que ya han pasado y los temporizadores
  // terminados (o cuyo día ya pasó; uno en marcha o parado a medias nunca se oculta).
  function shownInSchedule(list, ev, p) {
    const today = todayString();
    if (ev.timer) {
      if (list.showDoneTimers !== false || timerActive(ev)) return true;
      return !(ev.timer.done || p.end.date < today);
    }
    if (list.showPast !== false) return true;
    if (p.allDay) return p.end.date >= today;
    const n = Flucti.now();
    return stamp({ date: today, time: `${pad2(n.getHours())}:${pad2(n.getMinutes())}` }) < stamp(p.end);
  }

  // Lo que cae en cada día visible: períodos de todo el día y trozos de hora (un período largo se parte por días).
  function segmentsByDay(list, days) {
    const out = new Map(days.map((d) => [d, { allDay: [], timed: [] }]));
    for (const ev of state.events) {
      if (ev.scheduleId !== list.id) continue;
      for (const p of occurrencePeriods(ev, days[0], days[days.length - 1])) {
        if (!shownInSchedule(list, ev, p)) continue;
        const occ = ev.recurrence ? { ...ev, values: { ...ev.values, period: p }, source: ev } : ev; // cada repetición se ve con sus fechas
        if (p.allDay) {
          for (const d of days) if (d >= p.start.date && d <= p.end.date) out.get(d).allDay.push(occ);
          continue;
        }
        const from = stamp(p.start);
        const to = stamp(p.end);
        for (const d of days) {
          const base = dayNumber(d) * 1440;
          const a = Math.max(from, base) - base;
          const b = Math.min(to, base + 1440) - base;
          if (b > a) out.get(d).timed.push({ ev: occ, from: a, to: b });
        }
      }
    }
    return out;
  }

  // Los que se solapan se reparten el ancho de la columna (carriles).
  function assignLanes(segments) {
    segments.sort((a, b) => a.from - b.from || b.to - a.to);
    const ends = [];
    let cluster = [];
    let clusterEnd = 0;
    const close = () => {
      const lanes = Math.max(...cluster.map((s) => s.lane)) + 1;
      cluster.forEach((s) => (s.lanes = lanes));
      cluster = [];
      ends.length = 0;
      clusterEnd = 0;
    };
    for (const s of segments) {
      if (cluster.length && s.from >= clusterEnd) close();
      let lane = ends.findIndex((end) => end <= s.from);
      if (lane === -1) lane = ends.length;
      ends[lane] = s.to;
      s.lane = lane;
      cluster.push(s);
      clusterEnd = Math.max(clusterEnd, s.to);
    }
    if (cluster.length) close();
    return segments;
  }

  const nameOfTask = (id) => {
    const task = state.tasks.find((x) => x.id === id);
    return task ? nameOf(task, listById(task.listId).params) : "";
  };
  const targetName = (target) => (target.taskId ? nameOfTask(target.taskId) : target.listId ? listName(listById(target.listId)) : "");

  // Aspecto de las tareas en los períodos: un parámetro es "el mismo" en todas las listas (ver paramKey); el vencimiento y la
  // fecha de las recurrentes cuentan como uno.
  const taskKeyOf = (info) => (info.id === "date" ? "due" : paramKey(info));

  // Los parámetros que pueden tener las tareas de un período (los de todas las listas con tareas), por clave.
  function taskParamInfos() {
    const out = new Map();
    for (const list of state.lists) {
      if (list.kind === "schedule") continue;
      for (const info of allParams(list.params)) {
        if (info.id === "repeat" || (info.ref && info.id !== "title")) continue; // el nombre ya sale en "título"
        const key = taskKeyOf(info);
        if (!out.has(key)) out.set(key, info.id === "date" ? { ...info, id: "due", name: t("param.due") } : info);
      }
    }
    return out;
  }

  // Las entradas del aspecto de un horario (siempre con todos los parámetros: los que faltan se añaden al final).
  function taskLayoutOf(list) {
    const infos = taskParamInfos();
    const all = list.taskLayout || [];
    for (const [key, info] of infos) if (!all.some((e) => e.key === key)) all.push({ key, style: defaultStyle(info.id), color: DEFAULT_COLOR });
    return { all, entries: all.filter((e) => infos.has(e.key)), infos };
  }

  // El aspecto de una tarea concreta en un período del horario "sched": sus parámetros, según el aspecto del horario
  // (null si no se ha personalizado: el período enseña solo el nombre y, a pantalla completa, el aspecto de su lista).
  function periodEntries(sched, task) {
    if (!sched || !sched.taskLayout) return null;
    const list = listById(task.listId);
    const infos = allParams(list.params);
    const out = [];
    for (const e of sched.taskLayout) {
      if (e.key === "title") {
        out.push({ id: "title", name: true, style: e.style, color: e.color });
        continue;
      }
      const info = infos.find((p) => taskKeyOf(p) === e.key && p[task.kind]) || infos.find((p) => taskKeyOf(p) === e.key);
      if (info) out.push({ id: info.id, style: e.style, color: e.color });
    }
    return out;
  }

  // Las tareas de una lista, ordenadas como en su tarjeta (showDone: con las completadas).
  function tasksIn(list, showDone) {
    const items = list.kind === "linked" ? tasksOfLinked(list) : state.tasks.filter((x) => x.listId === list.id);
    const pending = sortTasks(items.filter((x) => !x.done), list.sort, list.params);
    const completed = showDone ? items.filter((x) => x.done).sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0)) : [];
    return { pending, completed };
  }

  // Las tareas de un período en el día "date" (la repetición que se ve), en grupos: primero las de cada lista asignada (con el
  // orden de esa lista) y después las sueltas, en orden alfabético (o al revés). Una tarea recurrente solo sale los días en que
  // le toca (cada lunes, cada 3 días…), no el día que se mira; si su vencimiento ya pasó de ese día, ya está hecha para él.
  function eventGroups(ev, date = ev.values.period.start.date) {
    const today = todayString();
    const dayView = (x) => {
      const real = x.real || x;
      if (real.kind !== "recurring" || !real.recurrence) return x;
      if (!occursOn(real.recurrence, date)) return null;
      if (real.done) return x; // terminada: ya no tiene más repeticiones
      const due = dueOf(real);
      const done = Boolean(due && due.date > date);
      return done || date > today ? { ...x, real, done, locked: true } : x;
    };
    const forDay = (tasks) => {
      const out = tasks.map(dayView).filter((x) => x && (ev.showCompleted || !x.done));
      return [...out.filter((x) => !x.done), ...out.filter((x) => x.done)];
    };
    const groups = [];
    const seen = new Set();
    for (const id of ev.listIds) {
      const list = state.lists.find((l) => l.id === id && l.kind !== "schedule");
      if (!list) continue;
      const { pending, completed } = tasksIn(list, ev.showCompleted);
      const tasks = forDay([...pending, ...completed]).filter((x) => !seen.has((x.real || x).id));
      tasks.forEach((x) => seen.add((x.real || x).id));
      groups.push({ list, tasks });
    }
    const locale = I18n.current().locale;
    const label = (x) => nameOf(x, listById(x.listId).params);
    const loose = forDay(ev.taskIds.map((id) => state.tasks.find((x) => x.id === id)).filter((x) => x && !seen.has(x.id))).sort(
      (a, b) => label(a).localeCompare(label(b), locale, { sensitivity: "base" }) * (ev.sort === "desc" ? -1 : 1)
    );
    if (loose.length) groups.push({ list: null, tasks: loose });
    return groups;
  }

  // Una repetición suelta de un período recurrente: pasa a ser un período propio (con lo mismo que él) y esa fecha
  // queda fuera de la serie, igual que al eliminar "solo el de este día".
  function splitOccurrence(ev, date) {
    const p = ev.values.period;
    const span = diffDays(p.end.date, p.start.date);
    const copy = clone(ev);
    copy.id = uid();
    copy.values.period = { ...p, start: { ...p.start, date }, end: { ...p.end, date: addDays(date, span) } };
    copy.exceptions = [];
    copy.createdAt = Date.now();
    if (copy.timer) copy.seriesId = ev.id; // un temporizador iniciado desde una serie: al eliminar la serie, se va con ella
    delete copy.recurrence;
    if (!ev.exceptions.includes(date)) ev.exceptions.push(date);
    state.events.push(copy);
    return copy;
  }

  function pickEvent(ev, date) {
    if (placing && placing.scheduleId === ev.scheduleId && !ev.timer) {
      const target = placing;
      const add = (to) => {
        if (target.taskId && !to.taskIds.includes(target.taskId)) to.taskIds.push(target.taskId); // se añade la tarea (o la lista) a ese período
        if (target.listId && !to.listIds.includes(target.listId)) to.listIds.push(target.listId);
        placing = null;
        saveState();
        renderGrid();
      };
      if (!ev.recurrence) return add(ev);
      // período que se repite: solo el de ese día o todos (si se cancela, se sigue pudiendo elegir otro período)
      askConfirm(t("event.add.recurring"), targetName(target), [
        { label: t("event.add.this"), neutral: true, run: () => add(splitOccurrence(ev, date)) },
        { label: t("event.add.all"), neutral: true, run: () => add(ev) },
      ]);
      return;
    }
    openEvent(ev.id, date);
  }

  function pickSlot(list, date, minutes, allDay = false) {
    const target = placing && placing.scheduleId === list.id ? { taskId: placing.taskId, listId: placing.listId } : null;
    placing = null;
    openEventDialog(list, { date, minutes, allDay }, target);
  }

  // Tarea dentro de un período: se completa desde aquí y se completa en su lista.
  function eventTask(task, ev, sched) {
    const real = task.real || task;
    const name = nameOf(task, listById(task.listId).params);
    const entries = periodEntries(sched, task);
    const body = entries ? entryBlocks(task, listById(task.listId), new Map(allParams(listById(task.listId).params).map((p) => [p.id, p])), entries) : null;
    const row = h("li", { class: `ev-task${task.done ? " is-completed" : ""}${body ? " has-body" : ""}`, onclick: (event) => event.stopPropagation() });
    row.append(
      h("input", {
        type: "checkbox",
        class: "check",
        checked: task.done === true,
        disabled: task.locked === true,
        "aria-label": t("task.complete", { name }),
        onchange: (event) => {
          if (task.done && !event.target.checked) restoreTask(real);
          else if (!task.done && event.target.checked) completeTask(real, row, { showCompleted: ev.showCompleted });
        },
      }),
      body ? h("div", { class: "ev-task-body" }, body) : h("span", { class: "ev-task-name", text: name })
    );
    return row;
  }

  // Un período en la columna de un día ocupa exactamente su tiempo. Si es tan bajo que no cabe ni una línea de texto,
  // se quita el texto (queda su nombre en la etiqueta de accesibilidad y como ayuda al pasar el ratón).
  function fitEvent(el) {
    el.classList.remove("is-tiny");
    el.removeAttribute("title");
    el.removeAttribute("aria-label");
    const first = el.firstElementChild;
    if (!first) return;
    const style = getComputedStyle(first);
    const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.3;
    if (el.clientHeight >= first.offsetTop + line - 0.5) return;
    el.classList.add("is-tiny");
    const label = el.dataset.label;
    if (label) {
      el.title = label;
      el.setAttribute("aria-label", label);
    }
  }
  // Se vuelve a comprobar cuando cambia su tamaño (zoom de las horas, ancho de la pantalla, carriles).
  const fitObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver((entries) => entries.forEach((entry) => fitEvent(entry.target)));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => document.querySelectorAll(".sched-col .sched-event").forEach(fitEvent));

  /* ------------------------------------------------------------------------
     Arrastrar un período del horario para cambiarle la hora (o el día)
     ------------------------------------------------------------------------ */
  let dragEndedAt = -Infinity; // cuándo acabó el último arrastre

  function eventToEdited(real, period) {
    return {
      title: real.title,
      values: { ...clone(real.values), period },
      recurrence: real.recurrence ? clone(real.recurrence) : null,
      taskIds: [...real.taskIds],
      listIds: [...real.listIds],
      sort: real.sort,
      showCompleted: real.showCompleted,
      ...(real.timer ? { timer: clone(real.timer) } : {}),
    };
  }

  function startEventDrag(event, real, ev, seg) {
    if (placing || (event.button !== undefined && event.button > 0) || event.target.closest("input, button, a")) return;
    const block = event.currentTarget;
    const col = block.closest(".sched-col");
    if (!col) return;
    const cols = [...col.parentElement.querySelectorAll(".sched-col")];
    const origin = cols.indexOf(col);
    const originRect = col.getBoundingClientRect();
    const hourPx = originRect.height / 24;
    const startX = event.clientX;
    const startY = event.clientY;
    const touch = event.pointerType === "touch";
    let lifted = false;
    let minutes = 0;
    let shift = 0;
    let hold = 0;
    const stopScroll = (e) => e.preventDefault();

    const lift = () => {
      lifted = true;
      block.classList.add("is-dragging");
      document.documentElement.classList.add("is-dragging");
      Flucti.dragging = true;
      window.addEventListener("touchmove", stopScroll, { passive: false });
    };
    const move = (e) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!lifted) {
        if (touch) {
          if (Math.hypot(dx, dy) > 8) end(e, true); // se movió antes de la pulsación larga: es un desplazamiento
        } else if (Math.hypot(dx, dy) > 5) lift();
        if (!lifted) return;
      }
      // tramos de 5 minutos, sin salirse del día; y la columna (el día) que hay bajo el puntero
      minutes = Math.max(-seg.from, Math.min(1440 - seg.to, Math.round((dy / hourPx) * 12) * 5));
      const target = cols.find((c) => {
        const r = c.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX < r.right;
      });
      if (target) shift = cols.indexOf(target) - origin;
      block.style.transform = `translate(${cols[origin + shift].getBoundingClientRect().left - originRect.left}px, ${(minutes / 60) * hourPx}px)`;
    };
    const end = (e, cancelled = false) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      window.removeEventListener("touchmove", stopScroll);
      clearTimeout(hold);
      if (!lifted) return;
      block.classList.remove("is-dragging");
      block.style.transform = "";
      document.documentElement.classList.remove("is-dragging");
      Flucti.dragging = false;
      dragEndedAt = performance.now();
      const delta = shift * 1440 + minutes;
      if (cancelled || e.type === "pointercancel" || !delta) return;
      const p = ev.values.period;
      const edited = eventToEdited(real, { allDay: false, start: fromStamp(stamp(p.start) + delta), end: fromStamp(stamp(p.end) + delta) });
      const run = (scope) => {
        applyEventEdit(real, edited, p.start.date, scope, true);
        saveState();
        renderGrid();
      };
      if (real.recurrence) askEditScope(real, run);
      else run("all");
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    if (touch) hold = setTimeout(lift, 350); // en pantallas táctiles, con una pulsación larga (si no, se desplaza la página)
  }

  /* ------------------------------------------------------------------------
     Editar un período que se repite: solo ese, ese y los siguientes, o todos
     ------------------------------------------------------------------------ */
  function askEditScope(real, run) {
    const params = state.lists.find((l) => l.id === real.scheduleId).params;
    askConfirm(t("confirm.edit.recurring"), nameOf(real, params), [
      { label: t("confirm.event.this"), neutral: true, run: () => run("this") },
      { label: t("confirm.event.following"), neutral: true, run: () => run("following") },
      { label: t("confirm.event.all"), neutral: true, run: () => run("all") },
    ]);
  }

  // Aplica a un período los cambios "edited" hechos sobre su repetición del día "date" (para uno que no se repite, todo el período).
  // scope: "this" (solo esa repetición, que pasa a ser un período propio), "following" (esa y las siguientes: la serie se corta y empieza
  // otra) o "all". ruleUnchanged: la regla de repetición no se tocó, así que si se mueve el día de la semana, los días se mueven con él.
  function applyEventEdit(ev, edited, date, scope, ruleUnchanged) {
    const fields = () => ({ title: edited.title, taskIds: [...edited.taskIds], listIds: [...edited.listIds], sort: edited.sort, showCompleted: edited.showCompleted });
    const p = edited.values.period;
    const d = diffDays(p.start.date, date);
    const shifted = (rule, days) =>
      rule && rule.mode === "weekdays" && ruleUnchanged && days % 7 !== 0 ? { ...rule, days: rule.days.map((x) => (((x + days) % 7) + 7) % 7).sort((a, b) => a - b) } : rule;
    const timer = edited.timer ? { timer: clone(edited.timer) } : {};

    if (ev.recurrence && scope === "this") {
      if (!ev.exceptions.includes(date)) ev.exceptions.push(date);
      state.events.push({ id: uid(), scheduleId: ev.scheduleId, kind: "once", ...fields(), values: clone(edited.values), ...timer, exceptions: [], createdAt: Date.now() });
      return;
    }
    if (ev.recurrence && scope === "following" && date > ev.recurrence.anchor) {
      ev.recurrence.until = addDays(date, -1);
      const rule = edited.recurrence ? shifted({ ...edited.recurrence, anchor: p.start.date }, d) : null;
      state.events.push({
        id: uid(),
        scheduleId: ev.scheduleId,
        kind: "once",
        ...fields(),
        values: clone(edited.values),
        ...(rule ? { recurrence: rule } : {}),
        ...timer,
        exceptions: ev.exceptions.filter((x) => x >= date),
        createdAt: Date.now(),
      });
      return;
    }
    // todo el período (o toda la serie): el día se mueve lo mismo que la repetición editada
    const start = ev.recurrence ? addDays(ev.values.period.start.date, d) : p.start.date;
    const period = { allDay: p.allDay, start: { date: start, time: p.start.time }, end: { date: addDays(start, diffDays(p.end.date, p.start.date)), time: p.end.time } };
    Object.assign(ev, fields(), { values: { ...clone(edited.values), period }, ...timer });
    if (!edited.timer) delete ev.timer;
    const rule = edited.recurrence ? shifted({ ...edited.recurrence, anchor: start }, ev.recurrence ? d : 0) : null;
    if (rule) ev.recurrence = rule;
    else delete ev.recurrence;
  }

  /* ------------------------------------------------------------------------
     Temporizadores
     Un temporizador es un período con una duración: se programa para un día (y hora, o todo el día) y se puede iniciar, parar y
     continuar cuando se quiera; con "sin pausa" no se puede parar. Los que están en marcha salen sobre la hora, en la pantalla de inicio.
     ------------------------------------------------------------------------ */
  const timerTotal = (tm) => tm.h * 3600 + tm.m * 60 + tm.s;
  const timerElapsed = (tm) => (tm.elapsed || 0) + (tm.startedAt ? Date.now() - tm.startedAt : 0);
  const timerLeft = (ev) => Math.max(0, ev.timer.seconds * 1000 - timerElapsed(ev.timer));
  const timerRunning = (ev) => Boolean(ev.timer && ev.timer.startedAt);
  const timerActive = (ev) => Boolean(ev.timer && !ev.timer.done && (ev.timer.startedAt || ev.timer.elapsed > 0));
  const eventParams = (ev) => state.lists.find((l) => l.id === ev.scheduleId).params;

  function formatLeft(ms) {
    const total = Math.ceil(ms / 1000);
    const hours = Math.floor(total / 3600);
    const rest = total % 3600;
    return `${hours ? `${hours}:${pad2(Math.floor(rest / 60))}` : pad2(Math.floor(rest / 60))}:${pad2(rest % 60)}`;
  }

  // Lo que dice el temporizador: lo que queda (en marcha o parado), "Terminado" o la duración si aún no se ha iniciado.
  function timerLabel(ev) {
    if (ev.timer.done) return t("timer.done");
    return formatLeft(timerActive(ev) ? timerLeft(ev) : ev.timer.seconds * 1000);
  }

  function changedTimer() {
    saveState();
    paintSidePanel(true);
    renderGrid();
  }
  function startTimer(ev) {
    ev.timer.startedAt = Date.now();
    ev.timer.done = false;
    changedTimer();
  }
  function pauseTimer(ev) {
    if (ev.timer.strict || !ev.timer.startedAt) return;
    ev.timer.elapsed += Date.now() - ev.timer.startedAt;
    ev.timer.startedAt = null;
    changedTimer();
  }
  function resetTimer(ev) {
    ev.timer.elapsed = 0;
    ev.timer.startedAt = null;
    ev.timer.done = false;
    changedTimer();
  }

  function tickTimers() {
    let finished = false;
    let ringing = null;
    for (const ev of state.events) {
      if (!ev.timer || !ev.timer.startedAt || timerLeft(ev) > 0) continue;
      const late = Date.now() - (ev.timer.startedAt + ev.timer.seconds * 1000 - ev.timer.elapsed); // cuánto hace que acabó
      ev.timer.elapsed = ev.timer.seconds * 1000;
      ev.timer.startedAt = null;
      ev.timer.done = true;
      finished = true;
      if (late < 5000) ringing = state.lists.find((l) => l.id === ev.scheduleId); // si acabó con Flucti cerrado, ya no suena
    }
    if (ringing) {
      playAlarm(ringing.alarm);
      ringing = null;
    }
    if (finished) {
      saveState();
      renderGrid();
    }
    if (sideOpen) paintSidePanel(finished);
    paintPip(false);
    document.querySelectorAll("[data-timer]").forEach((el) => {
      const ev = state.events.find((x) => x.id === el.dataset.timer);
      if (ev && ev.timer) el.textContent = timerLabel(ev);
    });
  }

  /* ------------------------------------------------------------------------
     Menú lateral de la pantalla de inicio: lo que está activo ahora
     (temporizadores en marcha o parados a medias, y períodos de ahora, también los de todo el día)
     ------------------------------------------------------------------------ */
  let sideOpen = false;
  let sideSignature = "";

  function setSide(open) {
    sideOpen = open;
    document.body.classList.toggle("side-open", open);
    const handle = $("side-handle");
    handle.setAttribute("aria-expanded", String(open));
    handle.setAttribute("aria-label", t(open ? "side.close" : "side.open"));
    $("side-panel").inert = !open;
    if (open) paintSidePanel(true);
  }
  // Anchura del menú: se cambia arrastrando su borde (con el menú abierto) y se recuerda. 0 = la de siempre (un tercio).
  let sideFraction = 0;
  try {
    const saved = Number(localStorage.getItem("flucti:side:w"));
    if (saved >= 0.2 && saved <= 0.6) sideFraction = saved;
  } catch {
    /* se ignora */
  }
  const applySideWidth = () => document.documentElement.style.setProperty("--side-w", sideFraction ? `max(${sideFraction * 100}vw, 15rem)` : "max(33.333vw, 15rem)");
  applySideWidth();

  let sideJustResized = false;
  $("side-handle").addEventListener("pointerdown", (event) => {
    if (!sideOpen || (event.button !== undefined && event.button > 0)) return;
    event.preventDefault(); // sin selección de texto ni arrastres del navegador mientras se mueve
    const startX = event.clientX;
    const grab = event.clientX - $("side-panel").getBoundingClientRect().left; // la barra está a la izquierda del borde: se arrastra desde donde se agarró, sin saltos
    let moved = false;
    const move = (e) => {
      if (!moved && Math.abs(e.clientX - startX) < 4) return;
      if (!moved) {
        moved = true;
        document.documentElement.classList.add("side-resizing");
      }
      sideFraction = Math.min(0.6, Math.max(0.2, (window.innerWidth - (e.clientX - grab)) / window.innerWidth));
      applySideWidth();
    };
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      document.documentElement.classList.remove("side-resizing");
      if (!moved) return;
      sideJustResized = true; // el clic que cierra el arrastre no cierra el menú
      setTimeout(() => (sideJustResized = false), 0);
      try {
        localStorage.setItem("flucti:side:w", String(sideFraction));
      } catch {
        /* sin almacenamiento disponible */
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  });
  $("side-handle").addEventListener("click", () => {
    if (!sideJustResized) setSide(!sideOpen);
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sideOpen && !Flucti.isDialogOpen() && !document.body.classList.contains("view-tasks")) setSide(false);
  });
  document.addEventListener("flucti:view", (event) => {
    if (event.detail === "tasks" && sideOpen) setSide(false); // al ir a las listas, el menú lateral se cierra
  });
  I18n.onChange(() => {
    setSide(sideOpen);
    sideSignature = "";
    paintPip(true);
  });

  // Los períodos (no temporizadores) que están en curso ahora, con los segundos que les quedan.
  function activePeriods() {
    const today = todayString();
    const n = Flucti.now();
    const nowMin = dayNumber(today) * 1440 + n.getHours() * 60 + n.getMinutes();
    const out = [];
    for (const ev of state.events) {
      if (ev.timer) continue;
      for (const p of occurrencePeriods(ev, today, today)) {
        let left;
        if (p.allDay) {
          if (!(p.start.date <= today && today <= p.end.date)) continue;
          left = ((dayNumber(p.end.date) + 1) * 1440 - nowMin) * 60 - n.getSeconds(); // hasta que acaba su último día
        } else {
          const end = stamp(p.end);
          if (!(stamp(p.start) <= nowMin && nowMin < end)) continue;
          left = (end - nowMin) * 60 - n.getSeconds();
        }
        out.push({ ev, period: p, left, key: `${ev.id}:${p.start.date}` });
      }
    }
    return out.sort((a, b) => a.left - b.left);
  }

  const activateProps = (run) => ({
    role: "button",
    tabindex: "0",
    onclick: run,
    onkeydown: (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      run();
    },
  });

  // El chip de un temporizador (punto, nombre, tiempo y botones): en el menú lateral y en la ventana flotante.
  function timerChip(ev, { open } = {}) {
    const running = timerRunning(ev);
    const pinnedNow = pinnedTimers.has(ev.id);
    const toggleLabel = t(running ? "timer.pause" : timerActive(ev) ? "timer.resume" : "timer.start");
    const pinLabel = t(pinnedNow ? "timer.unpin" : "timer.pin");
    const stop = (event) => event.stopPropagation();
    return h(
      "div",
      { class: `timer-pill ${open ? "side-chip" : "pip-chip"}`, dataset: { timerId: ev.id }, ...(open ? activateProps(open) : {}) },
      h(
        "div",
        { class: "timer-info" },
        h("span", { class: `timer-dot${running ? " is-running" : ""}`, style: isColor(ev.values.color) ? `--ev:${ev.values.color}` : null }),
        h("span", { class: "timer-name", text: nameOf(ev, eventParams(ev)) }),
        h("span", { class: "timer-left", text: timerLabel(ev) })
      ),
      pipSupported()
        ? h("button", {
          class: `icon-btn small${pinnedNow ? " is-on" : ""}`,
          type: "button",
          title: pinLabel,
          "aria-label": pinLabel,
          "aria-pressed": String(pinnedNow),
          onclick: (event) => {
            event.stopPropagation();
            togglePinTimer(ev);
          },
          onkeydown: stop,
        }, icon("pin", 18))
        : "",
      !ev.timer.done && !(running && ev.timer.strict)
        ? h("button", {
          class: "icon-btn small",
          type: "button",
          title: toggleLabel,
          "aria-label": toggleLabel,
          onclick: (event) => {
            event.stopPropagation();
            if (running) pauseTimer(ev);
            else startTimer(ev);
          },
          onkeydown: stop,
        }, icon(running ? "pause" : "play", 20))
        : ""
    );
  }

  /* ------------------------------------------------------------------------
     Temporizadores fuera de Flucti: una ventana flotante (Picture-in-Picture de documento) que se queda por encima de
     todo y con la que se controlan los temporizadores elegidos. Solo en navegadores basados en Chromium, en ordenador.
     ------------------------------------------------------------------------ */
  const pipSupported = () => "documentPictureInPicture" in window;
  const pinnedTimers = new Set();
  let pipWindow = null;
  let pipSignature = "";

  function togglePinTimer(ev) {
    if (pinnedTimers.has(ev.id)) pinnedTimers.delete(ev.id);
    else pinnedTimers.add(ev.id);
    if (pinnedTimers.has(ev.id) && !pipWindow) openPip(); // debe llamarse al pulsar: el navegador lo exige
    else paintPip(true);
    paintSidePanel(true);
    renderGrid();
  }

  async function openPip() {
    try {
      pipWindow = await window.documentPictureInPicture.requestWindow({ width: 280, height: 56, disallowReturnToOpener: true }); // sin el botón de volver a la pestaña
    } catch {
      pipWindow = null;
      pinnedTimers.clear();
      paintSidePanel(true);
      renderGrid();
      return;
    }
    const doc = pipWindow.document;
    doc.title = "Flucti";
    doc.documentElement.lang = document.documentElement.lang;
    for (const node of document.querySelectorAll('link[rel="stylesheet"], style')) {
      const copy = node.cloneNode(true);
      if (copy.tagName === "LINK") copy.href = node.href; // con la dirección completa
      doc.head.append(copy);
    }
    doc.body.className = "pip-body";
    pipWindow.setInterval(tickTimers, 1000); // la ventana flotante no se frena aunque Flucti quede en segundo plano
    pipWindow.addEventListener("pagehide", () => {
      pipWindow = null;
      pipSignature = "";
      pinnedTimers.clear();
      paintSidePanel(true);
      renderGrid();
    });
    paintPip(true);
  }

  // Coloca la ventana flotante donde se haya elegido en Ajustes → General.
  function placePip() {
    if (!pipWindow) return;
    const { v, h: side } = state.settings.timerPlace;
    const screenInfo = window.screen;
    const margin = 16;
    try {
      // la ventana mide justo lo que los chips: nada más
      const body = pipWindow.document.body;
      const frameW = pipWindow.outerWidth - pipWindow.innerWidth;
      const frameH = pipWindow.outerHeight - pipWindow.innerHeight;
      pipWindow.resizeTo(Math.min(560, Math.ceil(body.scrollWidth) + frameW), Math.min(640, Math.ceil(body.scrollHeight) + frameH));
      const left = screenInfo.availLeft || 0;
      const top = screenInfo.availTop || 0;
      const x = side === "left" ? left + margin : side === "center" ? left + Math.round((screenInfo.availWidth - pipWindow.outerWidth) / 2) : left + screenInfo.availWidth - pipWindow.outerWidth - margin;
      const y = v === "top" ? top + margin : top + screenInfo.availHeight - pipWindow.outerHeight - margin;
      pipWindow.moveTo(x, y);
    } catch {
      /* el navegador no deja mover la ventana */
    }
  }

  function paintPip(force) {
    if (!pipWindow) return;
    for (const id of [...pinnedTimers]) if (!state.events.some((x) => x.id === id && x.timer)) pinnedTimers.delete(id); // eliminados
    const items = [...pinnedTimers].map((id) => state.events.find((x) => x.id === id));
    if (!items.length) {
      const closing = pipWindow;
      pipWindow = null;
      pipSignature = "";
      closing.close();
      return;
    }
    const signature = items.map((x) => x.id + (x.timer.startedAt ? "r" : "p") + (x.timer.done ? "d" : "") + (x.timer.strict ? "s" : "")).join("|");
    if (!force && signature === pipSignature) {
      pipWindow.document.querySelectorAll("[data-timer-id]").forEach((el) => {
        const ev = items.find((x) => x.id === el.dataset.timerId);
        if (ev) el.querySelector(".timer-left").textContent = timerLabel(ev);
      });
      return;
    }
    pipSignature = signature;
    pipWindow.document.body.replaceChildren(...items.map((ev) => timerChip(ev)));
    placePip();
  }

  function paintSidePanel(force) {
    const body = $("side-body");
    const timers = state.events.filter(timerActive).sort((a, b) => a.createdAt - b.createdAt);
    const periods = activePeriods();
    const signature = `${timers.map((x) => x.id + (x.timer.startedAt ? "r" : "p")).join("|")}#${periods.map((x) => x.key).join("|")}`;
    if (!force && signature === sideSignature) {
      body.querySelectorAll("[data-timer-id]").forEach((el) => {
        const ev = timers.find((x) => x.id === el.dataset.timerId);
        if (ev) el.querySelector(".timer-left").textContent = formatLeft(timerLeft(ev));
      });
      body.querySelectorAll("[data-period-key]").forEach((el) => {
        const item = periods.find((x) => x.key === el.dataset.periodKey);
        if (item) el.querySelector(".side-left").textContent = formatLeft(item.left * 1000);
      });
      return;
    }
    sideSignature = signature;
    const open = (ev, date) => openEventDialogForEdit(ev, date); // al editar se llega con un clic
    const activate = activateProps;
    const chip = (ev) => timerChip(ev, { open: () => open(ev, ev.values.period.start.date) });
    const card = (item) => {
      const real = item.ev;
      return h(
        "div",
        { class: "side-period", style: isColor(real.values.color) ? `--ev:${real.values.color}` : null, dataset: { periodKey: item.key }, ...activate(() => open(real, item.period.start.date)) },
        h("span", { class: "side-period-title", text: nameOf(real, eventParams(real)) }),
        h("span", { class: "side-period-time", text: periodText(item.period) }),
        h("span", { class: "side-left", text: formatLeft(item.left * 1000) })
      );
    };
    const section = (title, items) => (items.length ? h("section", { class: "side-section" }, h("h3", { class: "side-title", text: title }), ...items) : "");
    body.replaceChildren(
      section(t("side.timers"), timers.map(chip)),
      section(t("side.periods"), periods.map(card)),
      timers.length || periods.length ? "" : h("p", { class: "side-empty", text: t("side.empty") })
    );
  }

  /* ------------------------------------------------------------------------
     Alarmas: al acabar un temporizador suena la de su horario. Por defecto, "pip pip pip"; se pueden cargar otras (archivos de
     audio) desde las opciones de un horario, y son las mismas para todos los horarios. Se guardan solo en este navegador, aparte
     de los datos (y no entran en la copia de seguridad).
     ------------------------------------------------------------------------ */
  const ALARMS_KEY = "flucti:alarms:v1";
  const ALARM_MAX_BYTES = 1024 * 1024;
  // Un pitido: tono (Hz), duración (s), volumen (0–1) y pausa que le sigue (s). Una alarma es un archivo de audio (data) o una
  // secuencia de pitidos (beeps) que se repite "repeat" veces.
  const clampNumber = (value, min, max, fallback) => (Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback);
  const normalizeBeep = (b) => ({ f: clampNumber(b && b.f, 100, 4000, 988), d: clampNumber(b && b.d, 0.03, 2, 0.15), v: clampNumber(b && b.v, 0.02, 1, 0.35), gap: clampNumber(b && b.gap, 0, 2, 0.13) });
  let alarms = (() => {
    try {
      const raw = JSON.parse(localStorage.getItem(ALARMS_KEY));
      if (!Array.isArray(raw)) return [];
      const out = [];
      for (const a of raw) {
        if (!a || typeof a.id !== "string" || typeof a.name !== "string") continue;
        if (typeof a.data === "string" && a.data.startsWith("data:audio")) out.push({ id: a.id, name: a.name, data: a.data });
        else if (Array.isArray(a.beeps) && a.beeps.length) out.push({ id: a.id, name: a.name, beeps: a.beeps.slice(0, 16).map(normalizeBeep), repeat: Math.min(9, Math.max(1, Math.floor(a.repeat) || 1)) });
      }
      return out;
    } catch {
      return [];
    }
  })();
  const saveAlarms = () => {
    try {
      localStorage.setItem(ALARMS_KEY, JSON.stringify(alarms));
      return true;
    } catch {
      return false;
    }
  };

  // Los navegadores solo dejan sonar tras una interacción: se prepara el audio con el primer toque o tecla.
  let audioContext = null;
  const unlockAudio = () => {
    try {
      audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === "suspended") audioContext.resume();
    } catch {
      /* sin audio */
    }
  };
  ["pointerdown", "keydown"].forEach((type) => window.addEventListener(type, unlockAudio, { once: true, capture: true }));

  // Suena una secuencia de pitidos (repetida "repeat" veces, con una pausa entre repeticiones).
  function playPattern(steps, repeat = 1) {
    unlockAudio();
    if (!audioContext) return;
    let at = audioContext.currentTime + 0.05;
    for (let round = 0; round < repeat; round++) {
      for (const step of steps) {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = "sine";
        osc.frequency.value = step.f;
        const edge = Math.min(0.02, step.d / 4);
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(step.v, at + edge);
        gain.gain.setValueAtTime(step.v, at + step.d - edge);
        gain.gain.linearRampToValueAtTime(0, at + step.d);
        osc.connect(gain);
        gain.connect(audioContext.destination);
        osc.start(at);
        osc.stop(at + step.d + 0.02);
        at += step.d + step.gap;
      }
      at += 0.5; // entre repeticiones
    }
  }

  const DEFAULT_BEEPS = [0, 1, 2].map(() => ({ f: 988, d: 0.14, v: 0.35, gap: 0.14 })); // "pip pip pip"
  const playBeeps = () => playPattern(DEFAULT_BEEPS);

  let playing = null;
  function playAlarm(id) {
    if (id === "none") return;
    const custom = alarms.find((a) => a.id === id);
    if (!custom) return playBeeps(); // "default", o una alarma que ya no está
    if (custom.beeps) return playPattern(custom.beeps, custom.repeat);
    if (playing) playing.pause();
    playing = new Audio(custom.data);
    playing.play().catch(() => playBeeps()); // si el archivo no suena, la de siempre
  }

  // Opciones del editor de pitidos.
  const BEEP_TONES = [["low", 587], ["mid", 988], ["high", 1319], ["top", 1760]];
  const BEEP_LENGTHS = [["short", 0.12], ["medium", 0.25], ["long", 0.5]];
  const BEEP_VOLUMES = [["soft", 0.12], ["normal", 0.35], ["loud", 0.7]];
  const BEEP_PAUSES = [["none", 0.04], ["short", 0.12], ["normal", 0.25], ["long", 0.6]];
  // el valor de la lista más cercano al que tiene el pitido (por si viene de otro sitio)
  const nearest = (table, value) => String(table.reduce((best, item) => (Math.abs(item[1] - value) < Math.abs(best[1] - value) ? item : best))[1]);

  // Elegir la alarma de un horario, probarla, cargar otras (compartidas entre todos los horarios) o crear una con pitidos.
  function alarmField(list) {
    const host = h("div", { class: "field-group" });
    let message = "";
    let editing = null; // la alarma de pitidos que se está creando o editando: { id, name, beeps, repeat }

    // El editor de pitidos: una fila por pitido (tono, duración, volumen y pausa), cuántas veces se repite y el nombre.
    const editorNode = () => {
      const e = editing;
      const pick = (table, key, step, i, label) =>
        dropdown({
          value: nearest(table, step[key]),
          label: `${label} ${i + 1}`,
          options: table.map(([name, value]) => ({ value: String(value), label: t(`beep.${key}.${name}`) })),
          onChange: (value) => {
            step[key] = Number(value);
          },
        });
      const rows = e.beeps.map((step, i) =>
        h(
          "div",
          { class: "beep-row" },
          h("span", { class: "beep-n", text: String(i + 1) }),
          pick(BEEP_TONES, "f", step, i, t("beep.tone")),
          pick(BEEP_LENGTHS, "d", step, i, t("beep.length")),
          pick(BEEP_VOLUMES, "v", step, i, t("beep.volume")),
          pick(BEEP_PAUSES, "gap", step, i, t("beep.pause")),
          e.beeps.length > 1
            ? h("button", {
              class: "icon-btn small",
              type: "button",
              title: `${t("beep.remove")} ${i + 1}`,
              "aria-label": `${t("beep.remove")} ${i + 1}`,
              onclick: () => {
                e.beeps.splice(i, 1);
                paint();
              },
            }, icon("close", 18))
            : ""
        )
      );
      return h(
        "div",
        { class: "beep-editor" },
        h("input", {
          class: "field",
          type: "text",
          maxlength: 40,
          value: e.name,
          placeholder: t("beep.name"),
          "aria-label": t("beep.name"),
          oninput: (event) => (e.name = event.target.value),
        }),
        h("div", { class: "beep-head" }, ...["f", "d", "v", "gap"].map((key) => h("span", { text: t(`beep.${{ f: "tone", d: "length", v: "volume", gap: "pause" }[key]}`) }))),
        ...rows,
        h(
          "div",
          { class: "repeat-row" },
          h("button", {
            class: "text-btn",
            type: "button",
            text: t("beep.add"),
            disabled: e.beeps.length >= 16,
            onclick: () => {
              e.beeps.push(normalizeBeep(e.beeps[e.beeps.length - 1]));
              paint();
            },
          }),
          h("label", { class: "timer-part" }, h("span", { text: t("beep.repeat") }), h("input", {
            class: "field narrow",
            type: "number",
            min: 1,
            max: 9,
            inputmode: "numeric",
            value: e.repeat,
            "aria-label": t("beep.repeat"),
            oninput: (event) => (e.repeat = Math.min(9, Math.max(1, Math.floor(Number(event.target.value)) || 1))),
          }))
        ),
        h(
          "div",
          { class: "repeat-row" },
          h("button", { class: "text-btn", type: "button", text: t("alarm.test"), onclick: () => playPattern(e.beeps.map(normalizeBeep), e.repeat) }),
          h("button", {
            class: "primary-btn",
            type: "button",
            text: t("beep.save"),
            onclick: () => {
              const name = e.name.trim();
              if (!name) {
                message = t("beep.error.name");
                return paint();
              }
              const saved = { id: e.id || uid(), name: name.slice(0, 40), beeps: e.beeps.map(normalizeBeep), repeat: e.repeat };
              const before = alarms;
              alarms = e.id ? alarms.map((a) => (a.id === e.id ? saved : a)) : [...alarms, saved];
              if (!saveAlarms()) {
                alarms = before;
                message = t("alarm.error.save");
                return paint();
              }
              list.alarm = saved.id; // la recién guardada queda elegida
              saveState();
              editing = null;
              message = "";
              paint();
            },
          }),
          h("button", {
            class: "text-btn",
            type: "button",
            text: t("beep.cancel"),
            onclick: () => {
              editing = null;
              message = "";
              paint();
            },
          })
        )
      );
    };

    const paint = () => {
      const options = [
        { value: "default", label: t("alarm.default") },
        { value: "none", label: t("alarm.none") },
        ...alarms.map((a) => ({ value: a.id, label: a.name })),
      ];
      const current = options.some((o) => o.value === list.alarm) ? list.alarm : "default";
      const file = h("input", {
        type: "file",
        accept: "audio/*",
        hidden: true,
        onchange: (event) => {
          const chosen = event.target.files && event.target.files[0];
          event.target.value = "";
          if (!chosen) return;
          if (!chosen.type.startsWith("audio/")) message = t("alarm.error.type");
          else if (chosen.size > ALARM_MAX_BYTES) message = t("alarm.error.size");
          else {
            const reader = new FileReader();
            reader.onload = () => {
              const alarm = { id: uid(), name: chosen.name.replace(/\.[^.]+$/, "").slice(0, 40) || t("alarm.default"), data: String(reader.result) };
              alarms.push(alarm);
              if (saveAlarms()) {
                list.alarm = alarm.id; // la recién cargada queda elegida
                saveState();
                message = "";
              } else {
                alarms = alarms.filter((a) => a.id !== alarm.id);
                message = t("alarm.error.save");
              }
              paint();
            };
            reader.readAsDataURL(chosen);
            return;
          }
          paint();
        },
      });
      host.replaceChildren(
        h("span", { class: "field-label", text: t("alarm.label") }),
        h(
          "div",
          { class: "repeat-row" },
          dropdown({
            value: current,
            label: t("alarm.label"),
            options,
            onChange: (value) => {
              list.alarm = value;
              saveState();
            },
          }),
          h("button", { class: "text-btn", type: "button", text: t("alarm.test"), onclick: () => playAlarm(list.alarm) })
        ),
        ...alarms.map((a) =>
          h(
            "div",
            { class: "repeat-row alarm-row" },
            h("span", { class: "alarm-name", text: a.name }),
            a.beeps
              ? h("button", {
                class: "text-btn",
                type: "button",
                text: t("beep.edit"),
                onclick: () => {
                  editing = { id: a.id, name: a.name, beeps: a.beeps.map((b) => ({ ...b })), repeat: a.repeat };
                  paint();
                },
              })
              : "",
            h("button", {
              class: "icon-btn small",
              type: "button",
              title: `${t("alarm.remove")}: ${a.name}`,
              "aria-label": `${t("alarm.remove")}: ${a.name}`,
              onclick: () => {
                alarms = alarms.filter((x) => x.id !== a.id);
                saveAlarms();
                state.lists.forEach((l) => {
                  if (l.alarm === a.id) l.alarm = "default"; // los horarios que la usaban vuelven a la de siempre
                });
                if (editing && editing.id === a.id) editing = null;
                saveState();
                paint();
              },
            }, icon("trash", 18))
          )
        ),
        file,
        ...(editing
          ? [editorNode()]
          : [
            h(
              "div",
              { class: "repeat-row" },
              h("button", { class: "text-btn", type: "button", text: t("alarm.load"), onclick: () => file.click() }),
              h("button", {
                class: "text-btn",
                type: "button",
                text: t("beep.create"),
                onclick: () => {
                  editing = { id: null, name: `${t("beep.default.name")} ${alarms.filter((a) => a.beeps).length + 1}`, beeps: DEFAULT_BEEPS.map((b) => ({ ...b })), repeat: 1 };
                  paint();
                },
              })
            ),
          ]),
        h("p", { class: "settings-hint", text: t("alarm.hint") }),
        ...(message ? [h("p", { class: "form-error", role: "alert", text: message })] : []) // (replaceChildren escribiría "null" si se le pasa null)
      );
    };
    paint();
    return host;
  }

  // Los controles de un temporizador a pantalla completa.
  function timerPanel(ev) {
    const tm = ev.timer;
    const active = timerActive(ev);
    const running = timerRunning(ev);
    const name = nameOf(ev, eventParams(ev));
    const main = tm.done
      ? h("button", { class: "primary-btn", type: "button", text: t("timer.restart"), onclick: () => resetTimer(ev) })
      : running
        ? tm.strict
          ? h("p", { class: "settings-hint", text: t("timer.strict.note") })
          : h("button", { class: "primary-btn", type: "button", text: t("timer.pause"), onclick: () => pauseTimer(ev) })
        : h("button", {
          class: "primary-btn",
          type: "button",
          text: t(active ? "timer.resume" : "timer.start"),
          onclick: () => {
            if (!ev.recurrence) return startTimer(ev);
            // en una serie, cada día lleva su propio tiempo: la repetición abierta pasa a ser un temporizador propio y se inicia ese
            const own = splitOccurrence(ev, expandedEventDate || ev.values.period.start.date);
            expandedEventId = own.id;
            expandedEventDate = null;
            startTimer(own);
          },
        });
    return h(
      "div",
      { class: "timer-panel" },
      h("p", { class: "timer-big", dataset: { timer: ev.id }, text: timerLabel(ev) }),
      main,
      pipSupported() && !ev.recurrence
        ? h("button", {
          class: "text-btn",
          type: "button",
          text: t(pinnedTimers.has(ev.id) ? "timer.unpin" : "timer.pin"),
          "aria-pressed": String(pinnedTimers.has(ev.id)),
          onclick: () => togglePinTimer(ev),
        })
        : null,
      active || tm.done
        ? h("button", { class: "text-btn danger", type: "button", text: t("timer.cancel"), onclick: () => askConfirm(t("timer.cancel.title"), name, [{ label: t("timer.cancel"), run: () => resetTimer(ev) }]) })
        : null
    );
  }

  // Parar o continuar un temporizador sin salir del horario (en una serie, iniciarlo convierte esa repetición en un temporizador propio).
  function blockTimerButton(real, occ) {
    const tm = real.timer;
    const running = timerRunning(real);
    if (tm.done || (running && tm.strict)) return null;
    const label = t(running ? "timer.pause" : timerActive(real) ? "timer.resume" : "timer.start");
    return h("button", {
      class: "ev-timer-btn",
      type: "button",
      title: label,
      "aria-label": label,
      onclick: (event) => {
        event.stopPropagation();
        if (running) pauseTimer(real);
        else startTimer(real.recurrence ? splitOccurrence(real, occ.values.period.start.date) : real);
      },
      onkeydown: (event) => event.stopPropagation(),
    }, icon(running ? "pause" : "play", 14));
  }

  // Los períodos de todo el día con tareas se pliegan (por defecto) para no ocupar tanto: aquí, los que están desplegados.
  const openAllDay = new Set();

  function eventBlock(list, ev, seg, infos) {
    const real = ev.source || ev; // una repetición es el mismo período
    const tasks = eventGroups(real, ev.values.period.start.date).flatMap((g) => g.tasks);
    const foldKey = `${real.id}:${ev.values.period.start.date}`;
    const foldable = !seg && tasks.length > 0;
    const unfolded = !foldable || openAllDay.has(foldKey);
    const color = isColor(ev.values.color) ? ev.values.color : null;
    const style = [color ? `--ev:${color}` : null, seg ? `--s:${seg.from};--e:${seg.to};--lane:${seg.lane};--lanes:${seg.lanes}` : null].filter(Boolean).join(";");
    const block = h(
      "div",
      {
        class: `sched-event${seg ? "" : " is-allday"}`,
        style: style || null,
        dataset: seg ? { label: nameOf(ev, list.params) } : {},
        role: "button",
        tabindex: "0",
        ...(seg ? { onpointerdown: (event) => startEventDrag(event, real, ev, seg) } : {}), // se arrastra para cambiarle la hora (o el día)
        onclick: () => {
          if (performance.now() - dragEndedAt < 300) return; // el clic que cierra un arrastre no abre el período
          pickEvent(real, ev.values.period.start.date);
        },
        onkeydown: (event) => {
          if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            pickEvent(real, ev.values.period.start.date);
          }
        },
      },
      real.timer
        ? h(
          "span",
          { class: "ev-timer-wrap" }, // el tiempo a la derecha del nombre y, a su derecha, parar o continuar
          h("span", { class: `ev-timer${timerRunning(real) ? " is-running" : ""}${real.timer.done ? " is-done" : ""}`, dataset: { timer: real.id }, text: timerLabel(real) }),
          blockTimerButton(real, ev)
        )
        : null,
      entryBlocks(ev, list, infos, !seg && ev.values.period.allDay && ev.values.period.start.date === ev.values.period.end.date ? layoutOf(list).filter((e) => e.id !== "period") : null), // en la fila de arriba ya se entiende que es de todo el día
      foldable
        ? h("button", {
          class: `ev-fold${unfolded ? " is-open" : ""}`,
          type: "button",
          "aria-expanded": String(unfolded),
          "aria-label": `${t("event.tasks.toggle")} (${tasks.length})`,
          onclick: (event) => {
            event.stopPropagation();
            if (openAllDay.has(foldKey)) openAllDay.delete(foldKey);
            else openAllDay.add(foldKey);
            renderGrid();
          },
        }, h("span", { text: String(tasks.length) }), icon("chevron", 14))
        : null,
      tasks.length && unfolded ? h("ul", { class: "ev-tasks" }, tasks.map((x) => eventTask(x, real, list))) : null
    );
    if (seg && fitObserver) fitObserver.observe(block);
    return block;
  }

  // Zoom: con Mayús + rueda cambia lo que ocupa una hora; la hora que está bajo el puntero se queda donde está.
  function zoomSchedule(list, scroll, event, full) {
    const card = scroll.closest(".sched-card");
    const body = scroll.querySelector(".sched-body");
    const rem = remPx();
    const oldPx = body.querySelector(".sched-col").offsetHeight / 24;
    const current = oldPx / rem;
    const next = Math.min(12, Math.max(1.5, current * ((event.deltaY || event.deltaX) < 0 ? 1.12 : 1 / 1.12)));
    if (next === current) return;
    const hours = (event.clientY - body.getBoundingClientRect().top) / oldPx;
    card.style.setProperty("--hour", `${next}rem`);
    (full ? fullView : scroll).scrollTop += hours * (next * rem - oldPx);
    list.hour = Math.round(next * 100) / 100;
    clearTimeout(zoomTimer);
    zoomTimer = setTimeout(saveState, 300);
  }

  // Altura del bloque: se arrastra su arista inferior (o con las flechas arriba y abajo).
  function resizeHandle(list) {
    const handle = h("div", {
      class: "sched-resize",
      role: "separator",
      tabindex: "0",
      "aria-orientation": "horizontal",
      "aria-label": t("sched.resize"),
      onpointerdown: (event) => {
        if (event.button) return;
        event.preventDefault();
        const scroll = handle.parentElement.querySelector(".sched-scroll");
        const rem = remPx();
        const startY = event.clientY;
        const startHeight = scroll.offsetHeight;
        let size = startHeight / rem;
        Flucti.dragging = true;
        document.body.classList.add("is-resizing");
        const move = (e) => {
          size = Math.min(90, Math.max(8, (startHeight + e.clientY - startY) / rem));
          scroll.style.setProperty("--h", `${size}rem`);
        };
        const end = () => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", end);
          window.removeEventListener("pointercancel", end);
          Flucti.dragging = false;
          document.body.classList.remove("is-resizing");
          list.height = Math.round(size * 10) / 10;
          saveState();
          renderGrid(); // las columnas se vuelven a igualar
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", end);
        window.addEventListener("pointercancel", end);
      },
      onkeydown: (event) => {
        const by = { ArrowUp: -2, ArrowDown: 2 }[event.key];
        if (!by) return;
        event.preventDefault();
        list.height = Math.min(90, Math.max(8, (list.height || 26) + by));
        saveState();
        renderGrid();
        const again = document.querySelector(`[data-list="${list.id}"] .sched-resize`);
        if (again) again.focus();
      },
    });
    return handle;
  }

  function scheduleBody(list, full) {
    const n = daysOf(list, full);
    const first = firstDay(list, full);
    const days = Array.from({ length: n }, (_, i) => addDays(first, i));
    const today = todayString();
    const now = Flucti.now();
    const infos = new Map(allParams(list.params).map((p) => [p.id, p]));
    const segments = segmentsByDay(list, days);
    const go = (date) => {
      viewStart.set(list.id, date);
      renderGrid();
    };
    const step = (glyph, name, to) => h("button", { class: "icon-btn small", type: "button", "aria-label": t(name), onclick: () => go(to) }, icon(glyph, 16));
    const newPeriod = () => pickSlot(list, days.includes(today) ? today : days[0], Math.min(23, now.getHours() + 1) * 60);

    // « ‹ fechas › »: las flechas simples y las dobles mueven lo que se ve lo que se haya elegido en las opciones del horario (por
    // defecto, un día y un mes). Pulsando las fechas se abre un calendario para ir a cualquier día (con flechas de mes y de año).
    const nav = h(
      "div",
      { class: "sched-nav" },
      step("chevronsLeft", "sched.bigPrev", shiftBy(first, list.bigStep, -1)),
      step("chevronLeft", "sched.prev", shiftBy(first, list.step, -1)),
      h("div", { class: "sched-goto" }, datePicker({
        value: "",
        placeholder: rangeLabel(days[0], days[n - 1]),
        label: t("sched.goto"),
        viewAt: first,
        yearNav: true,
        onChange: go,
        onNow: () => {
          showNow = list.id; // "Ahora": vuelve a hoy y baja hasta la línea de la hora actual
          viewStart.delete(list.id);
          renderGrid();
        },
      })),
      step("chevron", "sched.next", shiftBy(first, list.step, 1)),
      step("chevronsRight", "sched.bigNext", shiftBy(first, list.bigStep, 1)),
      h("button", { class: "icon-btn small", type: "button", "aria-haspopup": "dialog", "aria-label": t("sched.newEvent"), onclick: newPeriod }, icon("plus", 18))
    );

    const banner =
      placing && placing.scheduleId === list.id
        ? h(
          "div",
          { class: "sched-placing", role: "status" },
          h("span", { text: t("sched.placing", { name: targetName(placing) }) }),
          h("button", {
            class: "icon-btn small",
            type: "button",
            "aria-label": t("param.cancel"),
            onclick: () => {
              placing = null;
              renderGrid();
            },
          }, icon("close", 16))
        )
        : null;

    const head = h(
      "div",
      { class: "sched-head" },
      h("span"),
      days.map((d) =>
        h(
          "div",
          { class: `sched-day${d === today ? " is-today" : ""}` },
          h("span", { class: "sched-wd", text: weekdayName(parseDateString(d).getDay()) }),
          h("span", { class: "sched-num", text: String(parseDateString(d).getDate()) })
        )
      ),
      h("span", { class: "sched-allday-label" }),
      days.map((d) =>
        h(
          "div",
          { class: "sched-allday", onclick: (event) => event.target === event.currentTarget && pickSlot(list, d, 0, true) },
          segments.get(d).allDay.map((ev) => eventBlock(list, ev, null, infos))
        )
      )
    );

    const body = h(
      "div",
      { class: "sched-body" },
      h("div", { class: "sched-hours", "aria-hidden": "true" }, Array.from({ length: 24 }, (_, i) => h("span", { text: i ? clock(i * 60) : "" }))),
      days.map((d) => {
        const col = h("div", {
          class: `sched-col${d === today ? " is-today" : ""}`,
          dataset: { date: d },
          onclick: (event) => {
            if (event.target !== col) return;
            const rect = col.getBoundingClientRect();
            const slot = Math.max(0, Math.min(47, Math.floor(((event.clientY - rect.top) / rect.height) * 48) || 0));
            pickSlot(list, d, slot * 30); // tramos de media hora
          },
        });
        if (d === today) col.append(h("div", { class: "sched-now", "aria-hidden": "true", style: `--s:${now.getHours() * 60 + now.getMinutes()}` })); // la hora de ahora
        col.append(...assignLanes(segments.get(d).timed).map((seg) => eventBlock(list, seg.ev, seg, infos)));
        return col;
      })
    );

    const scroll = h("div", {
      class: "sched-scroll",
      style: `--days:${n};--h:${list.height || 26}rem`,
      onscroll: (event) => schedScroll.set(list.id, event.target.scrollTop / event.target.scrollHeight),
      onwheel: (event) => {
        if (!event.shiftKey) return;
        event.preventDefault();
        event.stopPropagation();
        zoomSchedule(list, scroll, event, full);
      },
    }, head, body);
    return [nav, banner, scroll, full ? null : resizeHandle(list)];
  }

  function scheduleCard(list, full) {
    return h(
      "section",
      { class: `list-card sched-card${full ? " list-card-full" : ""}`, style: list.hour ? `--hour:${list.hour}rem` : null, dataset: { list: list.id }, "aria-label": listName(list) },
      cardHead(list, 0, full),
      scheduleBody(list, full)
    );
  }

  // Un período a pantalla completa: sus tareas con el aspecto de su lista, para verlas mejor.
  function eventFull(ev) {
    const list = state.lists.find((l) => l.id === ev.scheduleId);
    const meta = [periodText(ev.values.period)];
    if (ev.timer) meta.push(formatLeft(ev.timer.seconds * 1000));
    if (ev.recurrence) meta.push(repeatSummary(ev.recurrence));
    const groups = eventGroups(ev, expandedEventDate || ev.values.period.start.date);
    const sections = groups.map((g) =>
      h(
        "div",
        { class: "period-group" },
        g.list ? h("h3", { class: "completed-title", text: `${listName(g.list)} · ${g.tasks.length}` }) : null,
        h("ul", { class: "list" }, g.tasks.map((x) => taskElement(x, g.list || listById(x.listId), false, periodEntries(list, x))))
      )
    );
    const name = nameOf(ev, list.params);
    return h(
      "section",
      { class: "list-card list-card-full period-view", "aria-label": name },
      h(
        "header",
        { class: "card-head" },
        h("button", { class: "icon-btn", type: "button", "aria-label": t("list.back"), onclick: closeEvent }, icon("chevronLeft", 22)),
        h("h2", { class: "card-title", text: name }),
        h("button", {
          class: "icon-btn",
          type: "button",
          "aria-pressed": String(ev.showCompleted),
          "aria-label": t(ev.showCompleted ? "event.completed.hide" : "event.completed.show"),
          title: t(ev.showCompleted ? "event.completed.hide" : "event.completed.show"),
          onclick: () => {
            ev.showCompleted = !ev.showCompleted;
            saveState();
            renderGrid();
          },
        }, icon(ev.showCompleted ? "eye" : "eyeOff", 22)),
        h("button", { class: "icon-btn", type: "button", "aria-haspopup": "dialog", "aria-label": `${t("event.dialog.edit")}: ${name}`, onclick: () => openEventDialogForEdit(ev, expandedEventDate) }, icon("dots", 22))
      ),
      h("p", { class: "period-meta", text: meta.join(" · ") }),
      ev.timer ? timerPanel(ev) : null,
      ...(ev.timer ? [] : sections),
      ev.timer ? null : h("p", { class: "card-empty", text: t("event.empty"), hidden: groups.some((g) => g.tasks.length > 0) })
    );
  }

  function openEvent(id, date) {
    expandedEventId = id;
    expandedEventDate = date || null;
    fullView.hidden = false;
    fullView.scrollTop = 0;
    Flucti.openDialogs.add(fullView); // bloquea el desplazamiento de la página, como las ventanas
    document.documentElement.classList.add("modal-open");
    renderGrid();
  }

  function closeEvent() {
    if (!expandedEventId) return;
    expandedEventId = null;
    if (!expandedId) {
      fullView.hidden = true;
      $("list-full-body").replaceChildren();
      Flucti.openDialogs.delete(fullView);
      if (!Flucti.openDialogs.size) document.documentElement.classList.remove("modal-open");
    }
    renderGrid();
  }

  // Al dibujar (o recolocar) los horarios, cada uno vuelve a donde estaba; la primera vez se ve desde una hora antes de ahora.
  function restoreSchedScroll() {
    const fullOpen = !fullView.hidden;
    for (const el of document.querySelectorAll(".sched-scroll")) {
      const card = el.closest("[data-list]");
      if (!card || !el.scrollHeight) continue;
      const saved = schedScroll.get(card.dataset.list);
      el.scrollTop = (saved ?? Math.min(16, Math.max(0, Flucti.now().getHours() - 1)) / 24) * el.scrollHeight;
      const line = showNow === card.dataset.list && (!fullOpen || fullView.contains(el)) && el.querySelector(".sched-now"); // con la vista ampliada abierta, solo ella
      if (line) {
        // la línea de la hora actual, en el centro de lo que se ve (a pantalla completa se desplaza la página)
        const inside = el.scrollHeight > el.clientHeight + 1;
        const scroller = inside ? el : fullView;
        const frame = inside ? el.getBoundingClientRect() : { top: 0, height: window.innerHeight };
        scroller.scrollTop += line.getBoundingClientRect().top - frame.top - frame.height / 2;
        showNow = null;
      }
    }
  }

  // Añadir una tarea (o una lista) a un horario: se elige el horario (o se crea uno) y luego el período donde va.
  const pickDialog = $("pick-dialog");

  function menuRow(text, glyph, onclick) {
    return h("button", { class: "menu-row", type: "button", onclick }, h("span", { class: "menu-text", text }), icon(glyph, 18));
  }

  function openSchedulePicker(target) {
    const rows = state.lists
      .filter((l) => l.kind === "schedule")
      .map((l) => menuRow(listName(l), "chevron", () => (pickDialog.close(), startPlacing(target, l.id))));
    const add = menuRow(t("sched.new"), "plus", () => {
      const list = makeList({ name: t("sched.default"), kind: "schedule", params: DEFAULT_EVENT_PARAMS });
      state.lists.push(list);
      saveState();
      pickDialog.close();
      startPlacing(target, list.id);
    });
    $("pick-body").replaceChildren(...rows, add);
    Flucti.openDialog(pickDialog);
  }

  function startPlacing(target, scheduleId) {
    const list = state.lists.find((l) => l.id === scheduleId);
    if (list.hidden) {
      list.hidden = false;
      saveState();
    }
    placing = { ...target, scheduleId };
    viewStart.delete(scheduleId);
    if (expandedEventId) closeEvent();
    if (expandedId === scheduleId) renderGrid();
    else openFull(scheduleId);
  }

  // Pone las listas visibles en el orden de "ids" (las ocultas conservan su sitio).
  function applyOrder(ids) {
    const byId = new Map(state.lists.map((l) => [l.id, l]));
    let k = 0;
    state.lists = state.lists.map((l) => (l.hidden ? l : byId.get(ids[k++])));
    saveState();
  }

  // Una tarjeta de lista fijada (o null): no se mueve de su sitio.
  const pinnedOf = (card) => {
    const list = card.dataset && card.dataset.list ? state.lists.find((l) => l.id === card.dataset.list) : null;
    return list && list.pinned ? list : null;
  };

  // Fija o suelta una lista. Al fijarla se queda donde está: su columna y fila se anotan en el siguiente reparto.
  function togglePin(id, render = true) {
    const list = state.lists.find((l) => l.id === id);
    if (!list) return;
    list.pinned = !list.pinned;
    list.pinCol = null;
    list.pinRow = 0;
    saveState();
    if (!render) return;
    renderGrid();
    const grip = $("lists-grid").querySelector(`[data-list="${id}"] .grip`);
    if (grip) grip.focus();
  }

  // Con el teclado: flechas sobre el asa de la lista. Las fijadas no se mueven ni se pueden saltar de sitio.
  function moveList(id, by) {
    const ids = visibleLists().map((l) => l.id);
    const i = ids.indexOf(id);
    if (i < 0 || state.lists.find((l) => l.id === id).pinned) return;
    let j = i + by;
    while (j >= 0 && j < ids.length && state.lists.find((l) => l.id === ids[j]).pinned) j += by;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    applyOrder(ids);
    renderGrid();
    const grip = $("lists-grid").querySelector(`[data-list="${id}"] .grip`);
    if (grip) grip.focus();
  }

  // Arrastrar una lista por su asa: la tarjeta sigue al puntero y un hueco marca dónde caerá. Las columnas se
  // vuelven a repartir en cada cambio, así que quedan siempre igualadas. Un clic sin arrastrar fija o suelta la lista;
  // las fijadas no se arrastran y las demás se mueven alrededor de ellas.
  function startDrag(event, listId) {
    if (event.button !== undefined && event.button !== 0) return;
    const card = event.currentTarget.closest(".list-card");
    if (!card || expandedId) return;
    event.preventDefault();

    const pinned = Boolean(pinnedOf(card));
    const startX = event.clientX;
    const startY = event.clientY;
    let x = startX;
    let y = startY;
    let lifted = false;
    let lastSwap = 0;
    let raf = 0;
    let seq;
    let addCard;
    let placeholder;
    let grabX;
    let grabY;

    // Levanta la tarjeta en cuanto el puntero se mueve de verdad (un simple clic no la levanta).
    const lift = () => {
      lifted = true;
      const all = [...$("lists-grid").querySelectorAll(":scope > .lists-col > *")];
      addCard = all.find((c) => !c.dataset.list); // el recuadro de "Nueva lista" siempre va al final
      seq = all.filter((c) => c.dataset.list);
      const rect = card.getBoundingClientRect();
      grabX = startX - rect.left;
      grabY = startY - rect.top;
      placeholder = h("div", { class: "list-card list-card-placeholder", style: `height:${rect.height}px` });
      seq[seq.indexOf(card)] = placeholder;

      Object.assign(card.style, { position: "fixed", left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, zIndex: "30", pointerEvents: "none" });
      card.classList.add("is-dragging");
      document.body.append(card);
      document.documentElement.classList.add("is-dragging");
      Flucti.dragging = true;
      placeCards([...seq, addCard]);
      raf = requestAnimationFrame(tick);
    };

    const update = () => {
      card.style.left = `${x - grabX}px`;
      card.style.top = `${y - grabY}px`;
      if (performance.now() - lastSwap < 160) return; // evita saltos de un lado a otro al recolocar
      const target = [...seq, addCard].find((c) => {
        if (c === placeholder || pinnedOf(c)) return false; // las fijadas no se pisan
        const r = c.getBoundingClientRect();
        return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      });
      if (!target) return;
      // el hueco se mueve solo entre las no fijadas: las fijadas conservan su posición en el orden
      const free = seq.filter((c) => !pinnedOf(c));
      const from = free.indexOf(placeholder);
      const to = target === addCard ? free.length - 1 : free.indexOf(target);
      if (to === from) return;
      free.splice(from, 1);
      free.splice(to, 0, placeholder);
      let k = 0;
      seq.forEach((c, i) => {
        if (!pinnedOf(c)) seq[i] = free[k++];
      });
      lastSwap = performance.now();
      placeCards([...seq, addCard]);
    };

    const tick = () => {
      const sheet = $("tasks"); // la hoja de tareas es la que se desplaza
      if (y < 90 && sheet.scrollTop > 0) sheet.scrollTop -= 14;
      else if (y > window.innerHeight - 90) sheet.scrollTop += 14;
      update();
      raf = requestAnimationFrame(tick);
    };

    const move = (e) => {
      x = e.clientX;
      y = e.clientY;
      if (!lifted && !pinned && Math.hypot(x - startX, y - startY) > 5) lift();
    };
    const end = (e) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      cancelAnimationFrame(raf);
      if (!lifted) {
        if (e.type === "pointerup" && Math.hypot(e.clientX - startX, e.clientY - startY) <= 5) togglePin(listId); // un clic
        return;
      }
      card.remove();
      document.documentElement.classList.remove("is-dragging");
      Flucti.dragging = false;
      if (e.type === "pointerup") applyOrder(seq.map((c) => (c === placeholder ? listId : c.dataset.list)));
      renderGrid();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }

  // Lista a pantalla completa: sustituye a la rejilla hasta que se cierra (flecha o Esc).
  const fullView = $("list-full");
  let expandedId = null;

  function openFull(id) {
    expandedId = id;
    fullView.hidden = false;
    fullView.scrollTop = 0;
    Flucti.openDialogs.add(fullView); // bloquea el desplazamiento de la página, como las ventanas
    document.documentElement.classList.add("modal-open");
    renderGrid();
  }

  function closeFull() {
    if (!expandedId) return;
    placing = null;
    expandedEventId = null;
    expandedId = null;
    fullView.hidden = true;
    $("list-full-body").replaceChildren();
    Flucti.openDialogs.delete(fullView);
    if (!Flucti.openDialogs.size) document.documentElement.classList.remove("modal-open");
    renderGrid();
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && (expandedId || expandedEventId) && [...Flucti.openDialogs].every((d) => d === fullView)) (expandedEventId ? closeEvent() : closeFull());
  });

  function createList(name, kind = "own") {
    // Una independiente empieza con los parámetros por defecto; una dependiente, con los de sus listas de origen.
    const list = makeList({ name, kind, params: kind === "linked" ? DEFAULT_PARAMS.slice(0, 1) : kind === "schedule" ? DEFAULT_EVENT_PARAMS : state.params });
    if (kind === "linked") syncLinkedParams(list);
    state.lists.push(list);
    saveState();
    renderGrid();
    openListDialog(list.id); // se abren sus opciones: en una dependiente, lo primero es elegir de qué listas salen las tareas
  }

  // Última "tarjeta": el botón "Nuevo". Abre un menú (como el de ajustes) para elegir el tipo de lista y luego
  // se escribe su nombre en la propia tarjeta.
  let newKind = "own";
  const newDialog = $("new-dialog");

  function renderNewMenu() {
    $("new-body").replaceChildren(
      ...["own", "linked", "schedule"].map((kind) =>
        h(
          "button",
          {
            class: "menu-row",
            type: "button",
            onclick: () => {
              newDialog.close();
              newKind = kind;
              addingList = true;
              focusedKey = NEW_KEY;
              renderGrid();
            },
          },
          h("span", { class: "menu-text" }, h("span", { text: t(`list.kind.${kind}`) }), h("small", { text: t(`list.kind.${kind}.hint`) })),
          icon("chevron", 18)
        )
      )
    );
  }

  function newListCard() {
    if (!addingList) {
      return h(
        "button",
        {
          class: "list-card list-card-add",
          type: "button",
          "aria-label": t("list.add"),
          "aria-haspopup": "dialog",
          onclick: () => {
            renderNewMenu();
            Flucti.openDialog(newDialog);
          },
        },
        icon("plus", 20),
        h("span", { text: t("list.new") })
      );
    }
    const input = h("input", {
      class: "add-input",
      type: "text",
      maxlength: 30,
      placeholder: t(newKind === "schedule" ? "sched.new.placeholder" : "list.new.placeholder"),
      "aria-label": t(newKind === "schedule" ? "sched.new.placeholder" : "list.new.placeholder"),
      value: newListDraft,
      oninput: (event) => (newListDraft = event.target.value),
    });
    let finished = false;
    const finish = (create) => {
      if (finished) return;
      finished = true;
      addingList = false;
      focusedKey = null;
      const name = cleanTitle(input.value);
      newListDraft = "";
      if (create && name) createList(name, newKind);
      else renderGrid();
    };
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        finish(true);
      } else if (event.key === "Escape") {
        finish(false);
      }
    });
    input.addEventListener("blur", () => {
      if (!rendering) finish(true); // al salir se crea si hay nombre
    });
    trackFocus(input, NEW_KEY);
    newListInput = input;
    return h("div", { class: "list-card list-card-new" }, input);
  }

  // Mismo punto de corte que el CSS: a partir de ahí hay dos columnas.
  const wide = window.matchMedia("(min-width: 56rem)");

  // Reparte las tarjetas en dos columnas de altura parecida sin cambiar su orden: las primeras van a la
  // izquierda y el resto a la derecha, en el punto que deja las dos columnas más igualadas (si la primera
  // lista es tan larga como tres vacías, ella sola va a la izquierda y las demás a la derecha).
  // El recuadro de "Nueva lista" cuenta como una tarjeta más, la última. En pantallas pequeñas solo hay una
  // columna y el orden es el mismo.
  function placeCards(cards) {
    splitCards(cards);
    restoreSchedScroll();
  }

  // Las listas fijadas conservan su columna y su fila (list.pinCol, list.pinRow); las demás se reparten entre los
  // huecos que quedan, en su orden y de la forma más igualada. Una lista recién fijada anota su sitio en el primer
  // reparto, que es el que se ve en pantalla.
  function splitCards(cards) {
    const [left, right] = $("lists-grid").children;
    left.replaceChildren(...cards); // primero todas juntas, a la misma anchura que tendrán después
    right.replaceChildren();
    if (!wide.matches || cards.length < 2) return;

    const heights = new Map(cards.map((card) => [card, card.getBoundingClientRect().height]));
    const gap = parseFloat(getComputedStyle(left).rowGap) || 0;
    const total = (col) => col.reduce((sum, card) => sum + heights.get(card), 0) + gap * Math.max(0, col.length - 1);
    // el reparto de "build(k)" que deja las dos columnas más igualadas, probando k de min a max
    const best = (build, min, max) => {
      let split = min;
      let diff = Infinity;
      for (let k = min; k <= max; k++) {
        const [a, b] = build(k);
        const d = Math.abs(total(a) - total(b));
        if (d < diff) {
          diff = d;
          split = k;
        }
      }
      return build(split);
    };

    // columnas con las fijadas en su sitio ("fixed") y el resto de tarjetas ("rest") repartidas entre los huecos
    const layout = (fixed, rest) => {
      const build = (k) => {
        const cols = [rest.slice(0, k), rest.slice(k)];
        for (const card of [...fixed].sort((p, q) => pinnedOf(p).pinRow - pinnedOf(q).pinRow)) {
          const list = pinnedOf(card);
          cols[list.pinCol].splice(Math.min(list.pinRow, cols[list.pinCol].length), 0, card);
        }
        return cols;
      };
      return fixed.length ? best(build, 0, rest.length) : best(build, 1, rest.length - 1);
    };

    const pinned = cards.filter(pinnedOf);
    const fresh = pinned.filter((card) => pinnedOf(card).pinCol === null); // recién fijadas: aún sin sitio anotado
    if (fresh.length) {
      const fixed = pinned.filter((card) => !fresh.includes(card));
      const [a, b] = layout(fixed, cards.filter((card) => !fixed.includes(card)));
      for (const card of fresh) {
        const list = pinnedOf(card);
        const i = a.indexOf(card);
        list.pinCol = i >= 0 ? 0 : 1;
        list.pinRow = i >= 0 ? i : b.indexOf(card);
      }
      saveState();
    }
    const [a, b] = layout(pinned, cards.filter((card) => !pinnedOf(card)));
    left.replaceChildren(...a);
    right.replaceChildren(...b);
  }

  // Vuelve a repartir las tarjetas que ya están en pantalla (al cambiar el ancho o cargarse la tipografía).
  function rebalance() {
    if (focusedKey || expandedId || expandedEventId || Flucti.dragging) return; // no se mueve nada mientras se escribe, se arrastra o hay una lista abierta
    placeCards([...$("lists-grid").querySelectorAll(":scope > .lists-col > *")]);
  }

  // Las listas ocultas, en chips arriba del todo: al pulsar uno se abre esa lista (a pantalla completa).
  function renderHiddenChips() {
    const box = $("hidden-chips");
    const hidden = state.lists.filter((l) => l.hidden);
    box.hidden = !hidden.length;
    box.replaceChildren(...hidden.map((l) => h("button", { class: "hidden-chip", type: "button", text: listName(l), title: t("list.hidden.open"), onclick: () => openFull(l.id) })));
  }

  function renderGrid(enteringId) {
    rendering = true;
    state.lists.forEach((l) => l.kind === "linked" && syncLinkedParams(l)); // por si cambiaron los parámetros de sus orígenes
    const restore = focusedKey;
    inputs.clear();
    newListInput = null;
    const open = expandedId && state.lists.find((l) => l.id === expandedId); // también una oculta (se abre desde su chip)
    if (expandedId && !open) {
      // la lista abierta se ocultó o se eliminó: se vuelve a la rejilla
      expandedId = null;
      fullView.hidden = true;
      Flucti.openDialogs.delete(fullView);
      if (!Flucti.openDialogs.size) document.documentElement.classList.remove("modal-open");
    }
    const period = expandedEventId && state.events.find((x) => x.id === expandedEventId);
    if (expandedEventId && !period) {
      expandedEventId = null; // el período se eliminó
      if (!expandedId) {
        fullView.hidden = true;
        Flucti.openDialogs.delete(fullView);
        if (!Flucti.openDialogs.size) document.documentElement.classList.remove("modal-open");
      }
    }
    if (period) {
      $("list-full-body").replaceChildren(eventFull(period));
    } else if (open) {
      $("list-full-body").replaceChildren(buildCard(open, enteringId, true));
    } else {
      const cards = [...visibleLists().map((list) => buildCard(list, enteringId)), newListCard()];
      $("lists-grid").replaceChildren(h("div", { class: "lists-col" }), h("div", { class: "lists-col" }));
      placeCards(cards);
    }
    renderHiddenChips();
    if (Flucti.background !== state.settings.background) {
      Flucti.background = state.settings.background; // por si cambió con una importación o al deshacer
      if (Flucti.refreshSky) Flucti.refreshSky();
    }
    rendering = false;
    restoreSchedScroll();

    const el = restore === NEW_KEY ? newListInput : restore ? inputs.get(restore) : null;
    if (el) {
      el.focus();
      if (el.setSelectionRange) el.setSelectionRange(el.value.length, el.value.length);
    }
  }

  /* ------------------------------------------------------------------------
     Ventana de la tarea (parámetros)
     Cerrarla guarda la tarea; sin título se descarta; si falta un campo obligatorio no se guarda
     y se avisa de cuál es.
     ------------------------------------------------------------------------ */
  let draft = null; // { listId, kind, values, recurrence, showErrors, editingTaskId } (en un período: scheduleId, taskIds, listIds, sort, repeats)
  let lastSavedTaskId = null; // la tarea que acaba de guardar la ventana (para añadirla a un horario)
  // los parámetros de la lista de la tarea (o del horario del período)
  const draftParams = () => (draft.scheduleId ? state.lists.find((l) => l.id === draft.scheduleId) : listById(draft.listId)).params;

  const isEmptyValue = (info, v) => {
    if (info.type === "period") return !periodValid(v);
    if (info.type === "date") return !(v && v.date);
    if (info.type === "checkbox") return !v;
    if (info.type === "textarea") return richPlain(v) === "";
    return v === undefined || v === null || String(v).trim() === "";
  };

  function isMissing(info) {
    if (info.id === "repeat") return !recurrenceValid(draft.recurrence);
    if (info.id === "period") return !periodValid(draft.values.period) || (draft.repeats && !recurrenceValid(draft.recurrence));
    if (!info.required) return false;
    return isEmptyValue(info, draft.values[info.id]);
  }

  const missingParams = () => paramsFor(draftParams(), draft.kind).filter((p) => !p.ref && isMissing(p));
  // El referente es el parámetro que da nombre a la tarea: siempre es obligatorio (si queda vacío, la tarea se descarta).
  const draftRef = () => paramById(draftParams(), refOf(draftParams()));
  const draftRefText = () => {
    const info = draftRef();
    const v = draft.values[info.id];
    return cleanTitle(info.type === "textarea" ? richPlain(v || "") : String(v ?? ""));
  };
  const titleEmpty = () => !draftRefText();

  // Sin título la tarea se descarta: se avisa en rojo mientras esté vacío. Si faltan parámetros obligatorios, se dice cuáles.
  const titleGroup = () => $("task-fields").querySelector(`[data-param="${refOf(draftParams())}"]`);

  function refreshTaskError() {
    const group = titleGroup();
    if (group) group.classList.toggle("invalid", draft.showErrors && titleEmpty());
    const missing = draft.showErrors ? missingParams() : [];
    let text = "";
    if (draft.showErrors && titleEmpty()) text = t("task.error.title");
    else if (missing.some((p) => p.id === "period") && periodReversed(draft.values.period)) text = t("event.error.order");
    else if (missing.length) text = t("task.error.missing", { names: missing.map((p) => p.name).join(", ") });
    $("task-error").textContent = text;
  }

  function dateControl(info) {
    const v = draft.values[info.id] || (draft.values[info.id] = { date: "", time: "" });
    const time = timePicker({
      value: v.time,
      label: t("field.time"),
      placeholder: t("field.time"),
      disabled: !v.date,
      onChange: (value) => (v.time = value),
    });
    const date = datePicker({
      value: v.date,
      label: info.name,
      placeholder: t("field.date"),
      onChange: (value) => {
        v.date = value;
        time.picker.setDisabled(!value);
      },
    });
    const clear = h(
      "button",
      {
        class: "icon-btn small",
        type: "button",
        "aria-label": t("field.clear"),
        onclick: () => {
          v.date = "";
          v.time = "";
          date.picker.set("");
          time.picker.set("");
          time.picker.setDisabled(true);
        },
      },
      icon("close", 16)
    );
    return h("div", { class: "date-row" }, date, time, clear);
  }

  // withEnd: se puede elegir hasta cuándo se repite (siempre, hasta una fecha o un número de veces); solo en las tareas.
  function recurrenceControl(withEnd = false) {
    const rec = draft.recurrence;
    const host = h("div", { class: "recurrence" });

    // ¿Se repite la tarea ese día? (la fecha final solo puede ser uno de los días en que se repite: desde la primera vez)
    const startDate = () => (draft.values.date && draft.values.date.date) || (draft.values.period && draft.values.period.start.date) || todayString();
    const repeatsOn = (date) => {
      const probe =
        rec.mode === "weekdays"
          ? { mode: "weekdays", days: rec.days, anchor: startDate() }
          : { mode: "interval", every: Math.max(1, Math.floor(rec.every) || 1), unit: rec.unit, anchor: startDate() };
      return date >= probe.anchor && occursOn(probe, date);
    };
    let untilField = null;
    const clearUntil = () => {
      if (!rec.until || repeatsOn(rec.until)) return;
      rec.until = ""; // la fecha elegida ya no es un día de repetición
      if (untilField) untilField.picker.set("");
      refreshTaskError();
    };

    const render = () => {
      const modes = segmented({
        label: t("repeat.mode.label"),
        options: [
          { value: "interval", label: t("repeat.mode.interval") },
          { value: "weekdays", label: t("repeat.mode.weekdays") },
        ],
        value: rec.mode,
        onChange: (mode) => {
          rec.mode = mode;
          clearUntil();
          render();
        },
      });

      let detail;
      if (rec.mode === "interval") {
        const unitHost = h("div", { class: "repeat-unit" });
        const paintUnit = () =>
          unitHost.replaceChildren(
            dropdown({
              value: rec.unit,
              label: t("repeat.every"),
              options: ["day", "week", "month", "year"].map((unit) => ({ value: unit, label: tn(`repeat.unit.${unit}`, rec.every) })),
              onChange: (unit) => {
              rec.unit = unit;
              clearUntil();
            },
            })
          );
        const amount = h("input", {
          class: "field narrow",
          type: "number",
          min: 1,
          max: 999,
          inputmode: "numeric",
          value: rec.every,
          "aria-label": t("repeat.every"),
          oninput: (event) => {
            rec.every = Number(event.target.value) || 0;
            paintUnit(); // "día" / "días" según el número
            clearUntil();
          },
        });
        paintUnit();
        detail = h("div", { class: "repeat-row" }, h("span", { class: "repeat-label", text: t("repeat.every") }), amount, unitHost);
      } else {
        detail = h(
          "div",
          { class: "weekdays", role: "group" },
          WEEK_ORDER.map((day) => {
            const chip = h("button", { type: "button", class: "day-chip", "aria-pressed": String(rec.days.includes(day)), text: weekdayName(day) });
            chip.addEventListener("click", () => {
              rec.days = rec.days.includes(day) ? rec.days.filter((d) => d !== day) : [...rec.days, day];
              chip.setAttribute("aria-pressed", String(rec.days.includes(day)));
              clearUntil();
            });
            return chip;
          })
        );
      }
      let end = null;
      if (withEnd) {
        const kind = rec.end || "never";
        let extra = null;
        if (kind === "until") {
          untilField = datePicker({
            value: rec.until || "",
            label: t("repeat.end.until"),
            placeholder: t("field.date"),
            viewAt: startDate(),
            isDisabled: (date) => !repeatsOn(date), // solo los días en que se repite
            onChange: (x) => {
              rec.until = x;
              refreshTaskError();
            },
          });
          extra = h("div", { class: "repeat-row" }, h("span", { class: "repeat-label", text: t("repeat.end.until") }), untilField);
        } else if (kind === "count") {
          extra = h("div", { class: "repeat-row" }, h("span", { class: "repeat-label", text: t("repeat.end.times") }), h("input", {
            class: "field narrow",
            type: "number",
            min: 1,
            max: 999,
            inputmode: "numeric",
            value: rec.count || "",
            "aria-label": t("repeat.end.times"),
            oninput: (event) => {
              rec.count = Number(event.target.value) || 0;
              refreshTaskError();
            },
          }));
        }
        end = h("div", { class: "repeat-end" }, segmented({
          label: t("repeat.end.label"),
          options: [
            { value: "never", label: t("repeat.end.never") },
            { value: "until", label: t("repeat.end.untilOption") },
            { value: "count", label: t("repeat.end.countOption") },
          ],
          value: kind,
          onChange: (value) => {
            rec.end = value;
            render();
            refreshTaskError();
          },
        }), extra);
      }
      host.replaceChildren(modes, detail, ...(end ? [end] : []));
    };

    render();
    return host;
  }

  // Inicio y final de un período (o solo las fechas, si dura todo el día) y su repetición. Al mover el inicio, el final se mueve igual:
  // se conserva la duración.
  function periodControl() {
    const p = draft.values.period;
    const rows = {};
    let duration = stamp(p.end) - stamp(p.start);
    const showEnd = () => {
      rows.end.date.picker.set(p.end.date);
      rows.end.time.picker.set(p.end.time);
    };
    const moved = (key) => {
      if (key === "start" && p.start.date && Number.isFinite(duration)) {
        const end = fromStamp(stamp(p.start) + duration);
        p.end.date = end.date;
        p.end.time = p.allDay ? "" : end.time;
        showEnd();
      } else if (p.end.date && p.start.date && stamp(p.end) >= stamp(p.start)) {
        duration = stamp(p.end) - stamp(p.start);
      }
      refreshTaskError();
    };
    const part = (key) => {
      const v = p[key];
      const time = timePicker({ value: v.time, label: `${t(`event.${key}`)}: ${t("event.time")}`, placeholder: t("event.time"), disabled: p.allDay, onChange: (x) => ((v.time = x), moved(key)) });
      const date = datePicker({ value: v.date, label: t(`event.${key}`), placeholder: t("field.date"), onChange: (x) => ((v.date = x), moved(key)) });
      rows[key] = { date, time };
      return h("div", { class: "field-group" }, h("span", { class: "field-label", text: t(`event.${key}`) }), h("div", { class: "date-row" }, date, time));
    };
    const allDay = h(
      "label",
      { class: "check-row" },
      h("input", {
        type: "checkbox",
        checked: p.allDay,
        onchange: (event) => {
          p.allDay = event.target.checked;
          for (const key of ["start", "end"]) {
            p[key].time = p.allDay ? "" : key === "start" ? "09:00" : "10:00"; // sin "todo el día" vuelven unas horas por defecto
            rows[key].time.picker.set(p[key].time);
            rows[key].time.picker.setDisabled(p.allDay);
          }
          if (!p.allDay && stamp(p.end) <= stamp(p.start)) {
            const end = fromStamp(stamp(p.start) + 60);
            p.end.date = end.date;
            p.end.time = end.time;
            showEnd();
          }
          duration = stamp(p.end) - stamp(p.start);
          refreshTaskError();
        },
      }),
      t("event.allDay")
    );
    return h("div", { class: "period-control" }, allDay, part("start"), part("end"), ...repeatControls());
  }

  // Repetir: las mismas reglas que las tareas recurrentes (cada N días, semanas, meses o años, o ciertos días de la semana).
  // Sirve para los períodos y para los temporizadores.
  function repeatControls() {
    const repeatHost = h("div", { class: "period-repeat" });
    const paintRepeat = () => repeatHost.replaceChildren(...(draft.repeats ? [recurrenceControl(true)] : [])); // también con final: para siempre, hasta una fecha o un número de veces
    const repeat = h(
      "label",
      { class: "check-row" },
      h("input", {
        type: "checkbox",
        checked: draft.repeats,
        onchange: (event) => {
          draft.repeats = event.target.checked;
          paintRepeat();
          refreshTaskError();
        },
      }),
      t("event.repeat")
    );
    paintRepeat();
    return [repeat, repeatHost];
  }

  // El final de un temporizador sigue a su inicio: la duración (un minuto como mínimo) o, si es de todo el día, ese mismo día.
  function syncTimerPeriod() {
    const p = draft.values.period;
    if (p.allDay) p.end = { date: p.start.date, time: "" };
    else p.end = fromStamp(stamp(p.start) + Math.max(1, Math.ceil(timerTotal(draft.timer) / 60)));
    refreshTaskError();
  }

  // Un temporizador: día y hora de inicio (o todo el día), duración y si se puede parar.
  function timerControl() {
    const p = draft.values.period;
    const tm = draft.timer;
    const time = timePicker({
      value: p.start.time,
      label: `${t("event.start")}: ${t("event.time")}`,
      placeholder: t("event.time"),
      disabled: p.allDay,
      onChange: (x) => {
        p.start.time = x;
        syncTimerPeriod();
      },
    });
    const date = datePicker({
      value: p.start.date,
      label: t("event.start"),
      placeholder: t("field.date"),
      onChange: (x) => {
        p.start.date = x;
        syncTimerPeriod();
      },
    });
    const allDay = h(
      "label",
      { class: "check-row" },
      h("input", {
        type: "checkbox",
        checked: p.allDay,
        onchange: (event) => {
          p.allDay = event.target.checked;
          p.start.time = p.allDay ? "" : "09:00";
          time.picker.set(p.start.time);
          time.picker.setDisabled(p.allDay);
          syncTimerPeriod();
        },
      }),
      t("event.allDay")
    );
    const part = (key, max, unit) =>
      h(
        "label",
        { class: "timer-part" },
        h("input", {
          class: "field narrow",
          type: "number",
          min: 0,
          max,
          inputmode: "numeric",
          value: tm[key],
          "aria-label": t(`timer.${key}`),
          oninput: (event) => {
            tm[key] = Math.max(0, Math.min(max, Math.floor(Number(event.target.value)) || 0));
            syncTimerPeriod();
          },
        }),
        h("span", { text: unit })
      );
    return h(
      "div",
      { class: "period-control" },
      allDay,
      h("div", { class: "field-group" }, h("span", { class: "field-label", text: t("event.start") }), h("div", { class: "date-row" }, date, time)),
      h(
        "div",
        { class: "field-group" },
        h("span", { class: "field-label", text: t("timer.duration") }),
        h("div", { class: "timer-fields" }, part("h", 99, t("timer.unit.h")), part("m", 59, t("timer.unit.m")), part("s", 59, t("timer.unit.s"))),
        draft.showErrors && timerTotal(tm) < 1 ? h("p", { class: "form-error", text: t("timer.error") }) : null
      ),
      h(
        "label",
        { class: "check-row" },
        h("input", { type: "checkbox", checked: tm.strict, onchange: (event) => (tm.strict = event.target.checked) }),
        t("timer.strict")
      ),
      ...repeatControls()
    );
  }

  // Color del período: los de la paleta, uno libre o el del tema.
  function colorControl(info) {
    const host = h("div");
    const paint = () =>
      host.replaceChildren(
        colorPicker(draft.values[info.id] || "auto", (color) => {
          if (color === "auto") delete draft.values[info.id];
          else draft.values[info.id] = color;
          paint();
        }, { auto: true })
      );
    paint();
    return host;
  }

  // Tareas que lleva el período (las sueltas se añaden desde las opciones de cada tarea).
  function attachedTasks() {
    const rows = draft.taskIds
      .map((id) => state.tasks.find((x) => x.id === id))
      .filter(Boolean)
      .map((task) =>
        h(
          "div",
          { class: "attached-row" },
          h("span", { text: nameOfTask(task.id) }),
          h("button", {
            class: "icon-btn small",
            type: "button",
            "aria-label": `${t("event.untask")}: ${nameOfTask(task.id)}`,
            onclick: () => {
              draft.taskIds = draft.taskIds.filter((id) => id !== task.id);
              renderTaskFields();
            },
          }, icon("close", 16))
        )
      );
    return h("div", { class: "field-group" }, h("span", { class: "field-label", text: t("event.tasks") }), rows.length ? rows : h("p", { class: "settings-hint", text: t("event.tasks.empty") }));
  }

  // Listas asignadas al período (sus tareas salen solas, en el orden de cada lista), tareas sueltas y, si no hay listas, su orden alfabético.
  function eventExtras() {
    if (draft.timer) return []; // un temporizador no lleva tareas
    const lists = state.lists.filter((l) => l.kind !== "schedule");
    const assigned = h(
      "div",
      { class: "field-group" },
      h("span", { class: "field-label", text: t("event.lists") }),
      h("p", { class: "settings-hint", text: t("event.lists.hint") }),
      h(
        "div",
        { class: "check-group stacked" },
        lists.map((l) =>
          h(
            "label",
            { class: "check-row" },
            h("input", {
              type: "checkbox",
              checked: draft.listIds.includes(l.id),
              onchange: (event) => {
                draft.listIds = event.target.checked ? [...draft.listIds, l.id] : draft.listIds.filter((id) => id !== l.id);
                renderTaskFields(); // el orden alfabético solo se ofrece sin listas
              },
            }),
            listName(l)
          )
        )
      )
    );
    const sort = draft.listIds.length
      ? null
      : h(
        "div",
        { class: "field-group" },
        h("span", { class: "field-label", text: t("event.sort") }),
        dropdown({
          value: draft.sort,
          label: t("event.sort"),
          options: [{ value: "asc", label: t("event.sort.asc") }, { value: "desc", label: t("event.sort.desc") }],
          onChange: (value) => (draft.sort = value),
        })
      );
    return [assigned, attachedTasks(), sort].filter(Boolean);
  }

  function buildField(info) {
    const missing = draft.showErrors && !info.ref && isMissing(info);
    const group = h("div", { class: `field-group${missing ? " invalid" : ""}`, dataset: { param: info.id } });
    const inputId = `task-field-${info.id}`;
    const label = (tag = "label") => h(tag, { class: "field-label", for: tag === "label" ? inputId : null, text: info.name });
    const value = draft.values[info.id];
    const store = (v) => (draft.values[info.id] = v);

    if (info.type === "textarea") {
      group.append(
        h("div", { class: "field-label", text: info.name }),
        richEditor({
          value: value || "",
          label: info.name,
          heightKey: info.id,
          onChange: (v) => {
            store(v);
            if (info.ref) refreshTaskError();
          },
        })
      );
    } else if (info.type === "text" || info.type === "number") {
      const props = {
        class: "field",
        id: inputId,
        type: info.type === "number" ? "number" : "text",
        value: value ?? "",
        oninput: (e) => {
          store(e.target.value);
          if (info.ref) refreshTaskError();
        },
      };
      if (info.type === "number") Object.assign(props, { inputmode: "decimal", step: "any" });
      else props.maxlength = info.ref ? 120 : 200;
      if (info.ref) {
        props.onkeydown = (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            attemptCloseTask(true);
          }
        };
      }
      group.append(label(), h("input", props));
    } else if (info.type === "select") {
      const options = [{ value: "", label: t("field.none") }, ...(info.options || []).map((o) => ({ value: o.id, label: o.label, color: o.color }))];
      group.append(label("div"), dropdown({ value: value || "", options, label: info.name, onChange: store }));
    } else if (info.type === "checkbox") {
      group.append(h("label", { class: "check-row" }, h("input", { type: "checkbox", checked: Boolean(value), onchange: (e) => store(e.target.checked) }), info.name));
    } else if (info.type === "date") {
      group.append(label("div"), dateControl(info));
    } else if (info.type === "recurrence") {
      group.append(label("div"), recurrenceControl(true));
    } else if (info.type === "period") {
      group.append(label("div"), draft.timer ? timerControl() : periodControl());
    } else if (info.type === "color") {
      group.append(label("div"), colorControl(info));
    }
    return group;
  }

  function renderTaskFields() {
    $("task-fields").replaceChildren(...paramsFor(draftParams(), draft.kind).map(buildField), ...(draft.scheduleId ? eventExtras() : []));
    refreshTaskError();
  }

  // Eliminar una tarea: el botón pide confirmación con una segunda pulsación (como eliminar una lista).

  function paintDeleteTask() {
    const button = $("task-delete-btn");
    button.hidden = !(draft && draft.editingTaskId);
    button.textContent = t(draft && draft.scheduleId ? "event.delete" : "task.delete");
    $("task-sched-btn").hidden = !draft || Boolean(draft.scheduleId); // en las tareas: añadirla a un horario
  }

  function renderTaskDialog() {
    if (!recurringAvailable(draftParams()) && !draft.editingTaskId) draft.kind = "once"; // al editar una recurrente no se convierte
    $("task-kind").replaceChildren(
      ...(draft.scheduleId && !draft.editingTaskId
        ? [
          segmented({
            label: t("event.kind.label"),
            options: [
              { value: "period", label: t("event.kind.period") },
              { value: "timer", label: t("event.kind.timer") },
            ],
            value: draft.timer ? "timer" : "period",
            onChange: (kind) => {
              const p = draft.values.period;
              if (kind === "timer") {
                draft.timer = { h: 0, m: 30, s: 0, strict: false };
                syncTimerPeriod();
              } else {
                draft.timer = null;
                if (!p.allDay) p.end = fromStamp(stamp(p.start) + 60);
              }
              renderTaskFields();
            },
          }),
        ]
        : []),
      ...(recurringAvailable(draftParams())
        ? [
          segmented({
            label: t("task.kind.label"),
            options: [
              { value: "once", label: t("kind.once") },
              { value: "recurring", label: t("kind.recurring") },
            ],
            value: draft.kind,
            onChange: (kind) => {
              draft.kind = kind;
              if (kind === "recurring" && !draft.values.date) draft.values.date = { date: todayString(), time: "" };
              renderTaskFields();
            },
          }),
        ]
        : [])
    );
    renderTaskFields();
    paintDeleteTask();
  }

  function openTaskDialog(list, showErrors = false) {
    const title = cleanTitle(inputs.get(list.id) ? inputs.get(list.id).value : "");
    $("task-dialog-title").textContent = t("task.dialog.new");
    draft = {
      listId: list.id,
      kind: "once",
      values: { [refOf(list.params)]: title },
      recurrence: { mode: "interval", every: 1, unit: "week", days: [], end: "never" },
      showErrors, // true: se abre ya señalando los parámetros obligatorios que faltan
    };
    $("task-dialog-list").textContent = listName(list);
    renderTaskDialog();
    Flucti.openDialog($("task-dialog"));
  }

  function openTaskDialogForEdit(task) {
    const list = state.lists.find((l) => l.id === task.listId);

    draft = {
      listId: task.listId,
      kind: task.kind,
      values: clone(task.values || {}),
      recurrence: (() => {
        const rec = clone(task.recurrence || { mode: "interval", every: 1, unit: "week", days: [] });
        rec.end = rec.count ? "count" : rec.until ? "until" : "never";
        return rec;
      })(),
      showErrors: false,
      editingTaskId: task.id,
    };

    draft.values.title = task.title;

    $("task-dialog-list").textContent = list ? listName(list) : "";
    $("task-dialog-title").textContent = t("task.dialog.edit");

    renderTaskDialog();
    Flucti.openDialog($("task-dialog"));
  }

  // Nuevo período en un horario: en el tramo pulsado (una hora de duración) o todo el día. Si viene de una tarea o de una lista,
  // la lleva dentro.
  function openEventDialog(list, { date, minutes, allDay }, target) {
    const start = { date, time: allDay ? "" : clock(minutes) };
    const end = allDay ? { date, time: "" } : fromStamp(stamp(start) + 60);
    const from = target || {};
    draft = {
      scheduleId: list.id,
      kind: "once",
      values: { [refOf(list.params)]: targetName(from), period: { start, end, allDay: Boolean(allDay) } },
      recurrence: { mode: "interval", every: 1, unit: "week", days: [], end: "never" },
      repeats: false,
      timer: null, // null: un período; si no, un temporizador { h, m, s, strict }
      showErrors: false,
      taskIds: from.taskId ? [from.taskId] : [],
      listIds: from.listId ? [from.listId] : [],
      sort: "asc",
      showCompleted: false,
      exceptions: [],
    };
    $("task-dialog-title").textContent = t("event.dialog.new");
    $("task-dialog-list").textContent = listName(list);
    renderTaskDialog();
    Flucti.openDialog($("task-dialog"));
  }

  function openEventDialogForEdit(ev, date) {
    const list = state.lists.find((l) => l.id === ev.scheduleId);
    const day = date || ev.values.period.start.date;
    const own = ev.values.period;
    draft = {
      scheduleId: ev.scheduleId,
      kind: "once",
      values: {
        ...clone(ev.values),
        // en un período que se repite se edita la repetición abierta (su día), no la primera
        period: ev.recurrence ? { ...clone(own), start: { ...own.start, date: day }, end: { ...own.end, date: addDays(day, diffDays(own.end.date, own.start.date)) } } : clone(own),
      },
      timer: ev.timer ? { h: Math.floor(ev.timer.seconds / 3600), m: Math.floor((ev.timer.seconds % 3600) / 60), s: ev.timer.seconds % 60, strict: ev.timer.strict } : null,
      recurrence: ev.recurrence ? { days: [], ...clone(ev.recurrence), end: ev.recurrence.until ? "until" : "never" } : { mode: "interval", every: 1, unit: "week", days: [], end: "never" },
      repeats: Boolean(ev.recurrence),
      showErrors: false,
      editingTaskId: ev.id,
      occurrence: date || ev.values.period.start.date, // la repetición desde la que se abrió
      exceptions: [...ev.exceptions],
      taskIds: [...ev.taskIds],
      listIds: [...ev.listIds],
      sort: ev.sort,
      showCompleted: ev.showCompleted,
    };
    draft.values.title = ev.title;
    draft.ruleKey = ruleKey(ev.recurrence);
    draft.snapshot = JSON.stringify(editedFromDraft()); // para no preguntar si no se ha cambiado nada
    $("task-dialog-title").textContent = t("event.dialog.edit");
    $("task-dialog-list").textContent = listName(list);
    renderTaskDialog();
    Flucti.openDialog($("task-dialog"));
  }

  // El último día de repetición que no pasa de "until" (como mínimo, el primero).
  function snapUntil(recurrence, until) {
    let last = until;
    for (let i = 0; i < 4000 && last > recurrence.anchor && !occursOn(recurrence, last); i++) last = addDays(last, -1);
    return last >= recurrence.anchor ? last : recurrence.anchor;
  }

  // La fecha de la repetición número n (la primera es la del inicio).
  function nthOccurrence(recurrence, n) {
    let date = recurrence.anchor;
    let found = 0;
    for (let i = 0; i < 40000; i++) {
      if (occursOn(recurrence, date) && ++found === n) return date;
      date = addDays(date, 1);
    }
    return date;
  }

  const ruleKey = (rec) => (rec ? JSON.stringify([rec.mode, rec.every || 0, rec.unit || "", rec.days || []]) : "");

  // El período tal como lo deja el formulario (para un período que se repite, el de la repetición abierta).
  function editedFromDraft() {
    const values = collectValues("once");
    const rec = draft.recurrence;
    const recurrence = draft.repeats
      ? rec.mode === "weekdays"
        ? { mode: "weekdays", days: [...rec.days].sort((a, b) => a - b), anchor: values.period.start.date }
        : { mode: "interval", every: Math.floor(rec.every), unit: rec.unit, anchor: values.period.start.date }
      : null;
    if (recurrence && rec.end === "until" && rec.until) recurrence.until = snapUntil(recurrence, rec.until); // hasta esa fecha, o el último día de repetición anterior
    else if (recurrence && rec.end === "count" && rec.count >= 1) recurrence.until = nthOccurrence(recurrence, Math.min(999, Math.floor(rec.count))); // "N veces" acaba en la repetición N
    const previous = draft.editingTaskId ? state.events.find((x) => x.id === draft.editingTaskId) : null;
    let timer = null;
    if (draft.timer) {
      const seconds = timerTotal(draft.timer);
      const before = previous && previous.timer;
      timer = { seconds, strict: draft.timer.strict, elapsed: before ? Math.min(before.elapsed, seconds * 1000) : 0, startedAt: before ? before.startedAt : null, done: Boolean(before && before.done && before.elapsed >= seconds * 1000) };
    }
    return {
      title: cleanTitle(draft.values.title || ""),
      values,
      recurrence,
      taskIds: [...draft.taskIds],
      listIds: [...draft.listIds],
      sort: draft.sort,
      showCompleted: draft.showCompleted,
      ...(timer ? { timer } : {}),
    };
  }

  function saveEventFromDraft() {
    const edited = editedFromDraft();
    const ev = draft.editingTaskId ? state.events.find((x) => x.id === draft.editingTaskId) : null;
    const finish = () => {
      saveState();
      closeTaskDialog();
      renderGrid();
    };
    if (!ev) {
      state.events.push({
        id: uid(),
        scheduleId: draft.scheduleId,
        kind: "once",
        title: edited.title,
        values: edited.values,
        ...(edited.recurrence ? { recurrence: edited.recurrence } : {}),
        ...(edited.timer ? { timer: edited.timer } : {}),
        taskIds: edited.taskIds,
        listIds: edited.listIds,
        sort: edited.sort,
        showCompleted: edited.showCompleted,
        exceptions: [...(draft.exceptions || [])],
        createdAt: Date.now(),
      });
      return finish();
    }
    const date = draft.occurrence;
    const unchanged = ruleKey(edited.recurrence) === draft.ruleKey;
    if (!ev.recurrence) {
      applyEventEdit(ev, edited, date, "all", unchanged);
      return finish();
    }
    if (JSON.stringify(edited) === draft.snapshot) return closeTaskDialog(); // sin cambios: no se pregunta nada
    askEditScope(ev, (scope) => {
      applyEventEdit(ev, edited, date, scope, unchanged);
      finish();
    });
  }

  function collectValues(kind) {
    const values = {};
    for (const info of paramsFor(draftParams(), kind)) {
      if (info.id === "title" || info.id === "repeat") continue;
      const v = draft.values[info.id];
      if (isEmptyValue(info, v)) continue;
      if (info.type === "date") values[info.id] = { date: v.date, time: v.time || "" };
      else if (info.type === "period") values[info.id] = normalizePeriod(v);
      else if (info.type === "number") values[info.id] = Number(v);
      else values[info.id] = typeof v === "string" ? v.trim() : v;
    }
    return values;
  }

  function taskFromDraft() {
    const kind = draft.kind;
    const values = collectValues(kind);

    const task = {
      id: uid(),
      listId: draft.listId,
      kind,
      title: cleanTitle(draft.values.title || ""),
      values,
      createdAt: Date.now(),
    };

    if (kind === "recurring") {
      const rec = draft.recurrence;
      let start = (values.date && values.date.date) || todayString();
      let recurrence;
      if (rec.mode === "weekdays") {
        recurrence = { mode: "weekdays", days: [...rec.days].sort((a, b) => a - b), anchor: start };
        // la primera vez cae en uno de los días elegidos
        if (!recurrence.days.includes(parseDateString(start).getDay())) start = nextOccurrence(recurrence, start);
      } else {
        recurrence = { mode: "interval", every: Math.floor(rec.every), unit: rec.unit, anchor: start };
      }
      recurrence.anchor = start;
      if (rec.end === "until" && rec.until) {
        // hasta esa fecha: si ya no es un día de repetición, el último que toca antes de ella (como mínimo, la primera vez)
        let last = rec.until;
        for (let i = 0; i < 4000 && last > start && !occursOn(recurrence, last); i++) last = addDays(last, -1);
        recurrence.until = last >= start ? last : start;
      }
      if (rec.end === "count" && rec.count >= 1) {
        recurrence.count = Math.min(999, Math.floor(rec.count));
        recurrence.done = Math.min(rec.done || 0, recurrence.count - 1); // las ya hechas, sin pasarse del nuevo total
      }
      values.date = { date: start, time: (values.date && values.date.time) || "" };
      task.recurrence = recurrence;
    }
    return task;
  }

  function closeTaskDialog() {
    draft = null;
    $("task-dialog").close();
  }

  // Cerrar con la cruz guarda la tarea si está completa; sin título se descarta automáticamente.
  // "Guardar" (o Enter en el título) sin título no descarta nada: deja la ventana abierta señalándolo en rojo.
  function attemptCloseTask(viaSave = false) {
    if (!draft) {
      $("task-dialog").close();
      return;
    }
    const listId = draft.listId;
    if (titleEmpty()) {
      draft.showErrors = true;
      refreshTaskError();

      if (viaSave) {
        const input = titleGroup() && titleGroup().querySelector("input");
        if (input) input.focus();
        return;
      }

      closeTaskDialog();
      titleDrafts.delete(listId);
      renderGrid();
      return;
    }
    if (missingParams().length) {
      draft.showErrors = true;
      renderTaskFields();
      return;
    }
    if (draft.scheduleId) {
      if (draft.timer && timerTotal(draft.timer) < 1) {
        draft.showErrors = true;
        renderTaskFields();
        return;
      }
      saveEventFromDraft();
      return;
    }
    const task = taskFromDraft();

    if (draft.editingTaskId) {
      const index = state.tasks.findIndex((x) => x.id === draft.editingTaskId);

      if (index !== -1) {
        const oldTask = state.tasks[index];

        state.tasks[index] = {
          ...task,
          id: oldTask.id,
          createdAt: oldTask.createdAt,
          ...(oldTask.done ? { done: true, completedAt: oldTask.completedAt } : {}),
        };
      }
    } else {
      state.tasks.push(task);
    }

    lastSavedTaskId = draft.editingTaskId || task.id;
    saveState();
    closeTaskDialog();
    titleDrafts.delete(listId);
    renderGrid(task.id);
  }

  /* ------------------------------------------------------------------------
     Ajustes: un menú con tres apartados (parámetros por defecto, listas y acerca de)
     Los controles de parámetros sirven para los de por defecto (los que reciben las listas nuevas) y para
     los de cada lista (en sus opciones). Cada ámbito ("scope") edita solo los suyos.
     ------------------------------------------------------------------------ */
  let settingsView = null; // null (menú), "general", "params", "lists" o "about"
  const blankOption = (n = 0) => ({ id: uid(), label: "", color: PALETTE[n % PALETTE.length] });
  const newParamForm = () => ({ name: "", type: "text", options: [blankOption()], once: true, recurring: true, required: false, error: false, editId: null, builtin: false });
  const settingsScope = { list: null, form: null, rerender: () => renderSettings() };
  const listScope = { list: null, form: null, event: false, rerender: () => renderListDialog() }; // event: los parámetros son los de un horario
  const scopeParams = (scope) => (scope.list ? scope.list.params : state.params);
  const setScopeParams = (scope, params) => {
    if (scope.list) scope.list.params = params;
    else state.params = params;
  };

  function afterParamsChange(scope) {
    saveState();
    renderGrid();
    if (scope.list && $("task-dialog").open && draft && (draft.listId === scope.list.id || draft.scheduleId === scope.list.id)) renderTaskFields();
  }

  function paramCheck(scope, p, info, field, label) {
    if (field !== "required" && !info.kinds.includes(field)) return h("span", { class: "param-na", "aria-hidden": "true", text: "–" });
    const fixed = field === "required" ? info.fixedRequired : info.locked;
    return h("input", {
      type: "checkbox",
      class: "param-check",
      checked: fixed ? true : p[field],
      disabled: fixed,
      "aria-label": `${info.name}: ${label}`,
      onchange: (event) => {
        p[field] = event.target.checked;
        afterParamsChange(scope);
      },
    });
  }

  function paramRow(scope, p) {
    const info = paramInfo(p);
    // Se pueden editar pulsando su nombre: los propios (nombre y opciones) y la energía (sus opciones).
    const name = info.builtin && info.type !== "select"
      ? h("span", { text: info.name })
      : h("button", {
        class: "param-edit",
        type: "button",
        text: info.name,
        "aria-label": `${t("param.edit")}: ${info.name}`,
        onclick: () => {
          scope.form = { ...newParamForm(), name: info.name, type: info.type, options: (info.options || []).map((o) => ({ ...o })), editId: p.id, builtin: info.builtin };
          scope.rerender();
        },
      });
    return h(
      "div",
      { class: scope.event ? "param-row param-row-event" : "param-row" },
      h("div", { class: "param-name" }, name, h("small", { text: info.ref ? `${t(`type.${info.type}`)} · ${t("param.refBadge")}` : t(`type.${info.type}`) })),
      ...(scope.event
        ? []
        : [
          h("div", { class: "param-cell" }, paramCheck(scope, p, info, "once", t("kind.once"))),
          h("div", { class: "param-cell" }, paramCheck(scope, p, info, "recurring", t("kind.recurring"))),
        ]),
      h("div", { class: "param-cell" }, paramCheck(scope, p, info, "required", t("param.required"))),
      info.locked || info.fixed
        ? h("span")
        : h(
          "button",
          {
            class: "icon-btn small",
            type: "button",
            "aria-label": `${t("param.remove")}: ${info.name}`,
            onclick: () => {
              setScopeParams(scope, scopeParams(scope).filter((x) => x.id !== p.id)); // los datos de las tareas se conservan
              afterParamsChange(scope);
              scope.rerender();
            },
          },
          icon("trash", 16)
        )
    );
  }

  // Vuelve a poner un parámetro predefinido que se quitó, en su sitio.
  function restoreParam(scope, id) {
    const params = scopeParams(scope);
    const defaults = scope.event ? DEFAULT_EVENT_PARAMS : DEFAULT_PARAMS;
    const def = defaults.find((p) => p.id === id);
    if (!def || hasParam(params, id)) return;
    const order = defaults.map((p) => p.id);
    const later = order.slice(order.indexOf(id) + 1);
    const at = params.findIndex((p) => later.includes(p.id));
    const copy = { ...def };
    delete copy.ref; // el referente de la lista no cambia al restaurar un parámetro
    if (at === -1) params.push(copy);
    else params.splice(at, 0, copy);
    afterParamsChange(scope);
    scope.rerender();
  }

  // Editor de las opciones de una lista desplegable: una fila por opción, con su color, su nombre,
  // un botón para subirla y otro para quitarla. Enter en un nombre abre otra opción debajo.
  function optionsEditor(f) {
    const host = h("div", { class: "options-editor", role: "group", "aria-label": t("param.options"), hidden: f.type !== "select" });
    let open = -1; // opción con la paleta de colores abierta
    let focusAt = -1; // opción que recibe el cursor tras dibujar

    const add = (at) => {
      f.options.splice(at, 0, blankOption(f.options.length));
      open = -1;
      focusAt = at;
      paint();
    };

    function paint() {
      host.replaceChildren(
        ...f.options.map((option, i) =>
          h(
            "div",
            { class: "option-item" },
            h(
              "div",
              { class: "option-row" },
              h("button", {
                type: "button",
                class: "swatch",
                style: `--swatch:${option.color}`,
                "aria-label": `${t("layout.color")}: ${option.label || i + 1}`,
                "aria-expanded": String(open === i),
                onclick: () => {
                  open = open === i ? -1 : i;
                  paint();
                },
              }),
              h("input", {
                class: "field",
                type: "text",
                maxlength: 30,
                value: option.label,
                placeholder: t("option.placeholder"),
                "aria-label": t("option.label"),
                oninput: (event) => (option.label = event.target.value),
                onkeydown: (event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    add(i + 1);
                  }
                },
              }),
              i > 0
                ? h(
                  "button",
                  {
                    class: "icon-btn small",
                    type: "button",
                    "aria-label": t("option.up"),
                    onclick: () => {
                      [f.options[i - 1], f.options[i]] = [f.options[i], f.options[i - 1]];
                      open = -1;
                      paint();
                    },
                  },
                  icon("up", 16)
                )
                : h("span"),
              h(
                "button",
                {
                  class: "icon-btn small",
                  type: "button",
                  disabled: f.options.length === 1,
                  "aria-label": t("option.remove"),
                  onclick: () => {
                    f.options.splice(i, 1);
                    open = -1;
                    paint();
                  },
                },
                icon("close", 16)
              )
            ),
            open === i
              ? colorPicker(option.color, (color) => {
                option.color = color;
                open = -1;
                paint();
              })
              : null
          )
        ),
        h("button", { class: "text-btn", type: "button", text: t("option.add"), onclick: () => add(f.options.length) })
      );
      if (focusAt >= 0) {
        const input = host.querySelectorAll(".option-row input")[focusAt];
        focusAt = -1;
        if (input) input.focus();
      }
    }

    paint();
    return host;
  }

  // Formulario para añadir un parámetro propio o, si trae "editId", para cambiar uno: el nombre (salvo en la
  // energía) y, en las listas desplegables, sus opciones.
  function paramFormElement(scope) {
    const f = scope.form;
    const editing = Boolean(f.editId);
    const editor = optionsEditor(f);
    const typeSelect = dropdown({
      value: f.type,
      label: t("param.type"),
      options: TYPES.map((type) => ({ value: type, label: t(`type.${type}`) })),
      onChange: (type) => {
        f.type = type;
        editor.hidden = type !== "select";
      },
    });
    const check = (field, text) =>
      h("label", { class: "check-row" }, h("input", { type: "checkbox", checked: f[field], onchange: (event) => (f[field] = event.target.checked) }), text);

    const submit = () => {
      const name = f.name.trim();
      const params = scopeParams(scope);
      const target = editing ? params.find((x) => x.id === f.editId) : null;
      const isEnergy = Boolean(target && target.id === "energy");
      // Las opciones sin nombre se descartan. En la energía, un nombre sin cambiar sigue siendo el traducido.
      const list =
        f.type === "select"
          ? f.options
            .map((o) => ({ id: o.id, label: o.label.trim(), color: o.color }))
            .filter((o) => o.label)
            .map((o) => (isEnergy && o.label === t(`energy.${o.id}`) ? { id: o.id, color: o.color } : o))
          : [];
      if ((!f.builtin && !name) || (f.type === "select" && !list.length)) {
        f.error = true;
        scope.rerender();
        return;
      }
      if (editing) {
        if (target) {
          if (!f.builtin) target.name = name;
          if (target.type === "select" || isEnergy) target.options = list;
        }
      } else {
        const param = { id: uid(), type: f.type, name, once: scope.event ? true : f.once, recurring: scope.event ? false : f.recurring, required: f.required };
        if (f.type === "select") param.options = list;
        params.push(param);
      }
      scope.form = null;
      afterParamsChange(scope);
      scope.rerender();
    };

    return h(
      "div",
      { class: "param-form" },
      f.builtin
        ? null
        : h("input", {
          class: "field",
          type: "text",
          maxlength: 40,
          placeholder: t("param.name"),
          "aria-label": t("param.name"),
          value: f.name,
          oninput: (event) => (f.name = event.target.value),
          onkeydown: (event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              submit();
            }
          },
        }),
      editing ? null : typeSelect,
      editor,
      editing
        ? null
        : h("div", { class: "check-group" }, ...(scope.event ? [] : [check("once", t("kind.once")), check("recurring", t("kind.recurring"))]), check("required", t("param.required"))),
      f.error ? h("p", { class: "form-error", role: "alert", text: t("param.error") }) : null,
      h(
        "div",
        { class: "form-actions" },
        h("button", { class: "primary-btn", type: "button", text: editing ? t("task.saveButton") : t("param.create"), onclick: submit }),
        h("button", {
          class: "text-btn",
          type: "button",
          text: t("param.cancel"),
          onclick: () => {
            scope.form = null;
            scope.rerender();
          },
        })
      )
    );
  }

  // Elige el parámetro referente (el que se escribe en el recuadro de la lista y da nombre a las tareas).
  function setRef(scope, id) {
    const params = scopeParams(scope);
    const next = params.find((p) => p.id === id);
    if (!next) return;
    for (const p of params) delete p.ref;
    Object.assign(next, { ref: true, once: true, recurring: true, required: true });
    if (scope.list) {
      // en la lista, el nuevo referente se ve como título (y no puede quedar oculto)
      const entry = layoutOf(scope.list).find((e) => e.id === id);
      if (entry && entry.style !== "description") entry.style = "title";
    }
    afterParamsChange(scope);
    scope.rerender();
  }

  // Tabla de parámetros: la de por defecto (Ajustes) o la de una lista (sus opciones).
  function paramsSection(scope) {
    const params = scopeParams(scope);
    const candidates = allParams(params).filter((p) => p.id !== "source" && (p.type === "text" || p.type === "textarea"));
    const refPicker = h(
      "div",
      { class: "field-group" },
      h("span", { class: "field-label", text: t("ref.label") }),
      dropdown({ value: refOf(params), label: t("ref.label"), options: candidates.map((p) => ({ value: p.id, label: p.name })), onChange: (id) => setRef(scope, id) }),
      h("p", { class: "settings-hint", text: t("ref.hint") })
    );
    const grid = h("div", { class: "param-grid", role: "group", "aria-label": t("settings.params") });
    grid.append(
      h("div", { class: scope.event ? "param-row param-row-event param-header" : "param-row param-header" }, h("span"), ...(scope.event ? ["col.required"] : ["col.once", "col.recurring", "col.required"]).map((key) => h("span", { text: t(key) })), h("span"))
    );
    for (const p of params) grid.append(paramRow(scope, p));

    const removed = (scope.event ? DEFAULT_EVENT_PARAMS : DEFAULT_PARAMS).filter((d) => !hasParam(params, d.id));

    // Los parámetros propios que ya existen en otras listas (o en los de por defecto) se ofrecen con un "+".
    const suggestions = [];
    const seen = new Set(params.map((p) => p.id));
    const sources = scope.event ? state.lists.filter((l) => l.kind === "schedule" && l !== scope.list).map((l) => l.params) : [...ownLists().map((l) => l.params), state.params];
    for (const source of sources) {
      for (const p of source) {
        if (BUILTIN[p.id] || seen.has(p.id)) continue;
        seen.add(p.id);
        suggestions.push(p);
      }
    }
    return h(
      "section",
      { class: "settings-section" },
      h("p", { class: "settings-hint", text: t(scope.event ? "event.params.hint" : scope.list ? "list.params.hint" : "settings.params.hint") }),
      refPicker,
      grid,
      removed.length
        ? h(
          "div",
          { class: "removed" },
          h("p", { class: "settings-hint", text: t("settings.params.restore") }),
          h(
            "div",
            { class: "chip-row" },
            removed.map((d) => h("button", { class: "chip", type: "button", onclick: () => restoreParam(scope, d.id) }, icon("plus", 14), t(`param.${d.id}`)))
          )
        )
        : null,
      suggestions.length
        ? h(
          "div",
          { class: "removed" },
          h("p", { class: "settings-hint", text: t("param.suggest.hint") }),
          h(
            "div",
            { class: "chip-row" },
            suggestions.map((p) =>
              h("button", {
                class: "chip",
                type: "button",
                onclick: () => {
                  const copy = clone(p);
                  delete copy.ref;
                  scopeParams(scope).push(copy);
                  afterParamsChange(scope);
                  scope.rerender();
                },
              }, icon("plus", 14), p.name)
            )
          )
        )
        : null,
      scope.form
        ? paramFormElement(scope)
        : h("button", {
          class: "text-btn",
          type: "button",
          text: t("param.add"),
          onclick: () => {
            scope.form = newParamForm();
            scope.rerender();
          },
        })
    );
  }

  function toggleListHidden(id) {
    const list = state.lists.find((l) => l.id === id);
    if (!list) return;
    if (!list.hidden && visibleLists().length === 1) return; // siempre queda una lista a la vista
    list.hidden = !list.hidden;
    saveState();
    renderGrid();
    renderSettings();
  }

  function listsSection() {
    return h(
      "section",
      { class: "settings-section" },
      state.lists.map((list) => {
        const onlyVisible = !list.hidden && visibleLists().length === 1;
        return h(
          "div",
          { class: `list-row${list.hidden ? " is-hidden" : ""}` },
          h(
            "button",
            {
              class: "icon-btn",
              type: "button",
              "aria-label": `${listName(list)}: ${t(list.hidden ? "list.show" : "list.hide")}`,
              disabled: onlyVisible,
              onclick: () => toggleListHidden(list.id),
            },
            icon(list.hidden ? "eyeOff" : "eye")
          ),
          h(
            "button",
            { class: "list-open", type: "button", "aria-label": `${t("list.edit")}: ${listName(list)}`, onclick: () => openListDialog(list.id) },
            h("span", { class: "list-open-name", text: listName(list) }),
            list.kind === "linked" || list.kind === "schedule" ? h("small", { text: t(`list.kind.${list.kind}.short`) }) : null,
            list.hidden ? h("small", { text: t("list.hidden") }) : null,
            icon("chevron", 16)
          )
        );
      })
    );
  }

  function aboutSection() {
    const el = (tag, className, text) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    };

    const wrapper = el("div", "about-section");

    // Cabecera principal
    const hero = el("div", "about-hero");
    hero.append(
      el("span", "about-badge", t("about.badge")),
      el("h3", "about-heading", t("about.title")),
      el("p", "about-lead", t("about.description"))
    );

    // Qué es Flucti
    const whatIsCard = el("div", "about-card");
    whatIsCard.append(
      el("h4", "about-card-title", t("about.whatIs.title")),
      el("p", "about-text", t("about.whatIs.text")),
      el("p", "about-note", t("about.storage.text"))
    );

    // Funciones clave
    const featuresBlock = el("div", "about-block");
    featuresBlock.append(el("h4", "about-card-title", t("about.features.title")));

    const grid = el("div", "about-grid");
    const featureItems = [
      { icon: "🌤️", title: "about.features.sky.title", desc: "about.features.sky.desc" },
      { icon: "📋", title: "about.features.lists.title", desc: "about.features.lists.desc" },
      { icon: "🔁", title: "about.features.tasks.title", desc: "about.features.tasks.desc" },
      { icon: "⚙️", title: "about.features.params.title", desc: "about.features.params.desc" },
      { icon: "🌍", title: "about.features.i18n.title", desc: "about.features.i18n.desc" },
      { icon: "🛡️", title: "about.features.backups.title", desc: "about.features.backups.desc" }
    ];

    featureItems.forEach(({ icon, title, desc }) => {
      const item = el("div", "about-feature-item");
      const head = el("div", "about-feature-head");
      head.append(
        el("span", "about-feature-icon", icon),
        el("strong", "about-feature-title", t(title))
      );
      item.append(head, el("p", "about-feature-desc", t(desc)));
      grid.append(item);
    });

    featuresBlock.append(grid);

    // Línea del tiempo de versiones desplegables
    const changelogBlock = el("div", "about-block about-changelog");
    changelogBlock.append(
      el("h4", "about-card-title", t("about.changelog.title")),
      el("p", "about-note", t("about.changelog.subtitle"))
    );

    const timeline = el("div", "about-timeline");
    const text = (value) => (typeof value === "string" ? value : value[I18n.current().code] || value[LANGUAGES[0].code] || ""); // texto único o uno por idioma

    CHANGELOG.forEach(({ version, date, title, body, open }) => { // las versiones están en changelog.js
      const entry = el("details", "about-timeline-item");
      if (open) entry.open = true;

      const summary = el("summary", "about-timeline-summary");
      const headerRow = el("span", "about-timeline-header");
      headerRow.append(
        el("strong", "about-timeline-version", text(version)),
        el("span", "about-timeline-date", text(date))
      );

      // Aquí se crea y se añade el punto (<span class="about-timeline-dot"></span>)
      summary.append(
        el("span", "about-timeline-dot"),
        headerRow
      );

      const content = el("div", "about-timeline-content");
      content.append(
        el("h5", "about-timeline-title", text(title)),
        el("p", "about-text", text(body))
      );

      entry.append(summary, content);
      timeline.append(entry);
    });

    changelogBlock.append(timeline);

    // Próximos pasos / futuro
    const futureCard = el("div", "about-card about-card--future");
    futureCard.append(
      el("h4", "about-card-title", t("about.future.title")),
      el("p", "about-text", t("about.future.text"))
    );

    // Créditos
    const aboutMeCard = el("div", "about-card about-card--credits");
    aboutMeCard.append(
      el("p", "about-card-title", t("about.me.title")),
      el("p", "about-card-title", t("about.me.description")),
      el("h5", "about-text", t("about.me.contact"))
    );
    const creditsCard = el("div", "about-card about-card--credits");
    creditsCard.append(
      el("h4", "about-card-title", t("about.credits.title")),
      el("p", "about-text", t("about.credits.weather")),
      el("p", "about-text", t("about.credits.font")),
      el("p", "about-meta", t("about.credits.defaultLocation"))
    );

    wrapper.append(hero, whatIsCard, featuresBlock, changelogBlock, futureCard, aboutMeCard, creditsCard);
    return wrapper;
  }

  /* ------------------------------------------------------------------------
     Còpia de seguretat: exportar tot (tasques, llistes, paràmetres, aspecte i idioma) a un fitxer .json i
     importar-lo en un altre navegador o dispositiu. S'usa JSON (i no CSV) perquè conserva tota l'estructura.
     ------------------------------------------------------------------------ */
  const BACKUP_APP = "flucti";
  const BACKUP_FORMAT = 1;
  let pendingImport = null; // dades llegides d'un fitxer, a l'espera que l'usuari ho confirmi
  let dataMessage = null; // { text, error } sota els botons

  const exportPayload = () => ({ app: BACKUP_APP, format: BACKUP_FORMAT, exportedAt: new Date().toISOString(), language: I18n.current().code, data: state });

  function exportData() {
    const blob = new Blob([JSON.stringify(exportPayload(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = h("a", { href: url, download: `flucti-${toDateString(Flucti.now())}.json` });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    dataMessage = { text: t("data.exported") };
    renderSettings();
  }

  /* ------------------------------------------------------------------------
     Copia de seguridad automática: se elige un archivo una vez y Flucti lo reescribe cada cierto tiempo (el mismo archivo, sin
     crear otros nuevos). Usa la API de archivos del navegador, así que solo en navegadores basados en Chromium; el permiso para
     escribir lo puede volver a pedir el navegador al abrir Flucti.
     ------------------------------------------------------------------------ */
  const AUTO_KEY = "flucti:autobackup:v1";
  const autoSupported = () => "showSaveFilePicker" in window;
  let autoMeta = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(AUTO_KEY));
      return saved && typeof saved === "object" ? { last: Number(saved.last) || 0, name: String(saved.name || "") } : { last: 0, name: "" };
    } catch {
      return { last: 0, name: "" };
    }
  })();
  const saveAutoMeta = () => {
    try {
      localStorage.setItem(AUTO_KEY, JSON.stringify(autoMeta));
    } catch {
      /* sin almacenamiento disponible */
    }
  };
  let autoHandle = null;
  let autoStatus = ""; // "", "ok", "permission" o "error"
  let autoRunning = false;

  // El permiso sobre el archivo se guarda en IndexedDB para no tener que elegirlo en cada visita.
  const handleStore = (mode, run) =>
    new Promise((resolve) => {
      if (!window.indexedDB) return resolve(null);
      const open = indexedDB.open("flucti", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("kv");
      open.onerror = () => resolve(null);
      open.onsuccess = () => {
        const tx = open.result.transaction("kv", mode);
        const req = run(tx.objectStore("kv"));
        tx.oncomplete = () => resolve(req && req.result !== undefined ? req.result : null);
        tx.onerror = () => resolve(null);
      };
    });

  const autoEveryMs = () => state.settings.backup.n * { minute: 60000, hour: 3600000, day: 86400000 }[state.settings.backup.unit];

  async function writeAutoBackup(interactive) {
    if (!autoHandle) return false;
    try {
      const options = { mode: "readwrite" };
      let granted = (await autoHandle.queryPermission(options)) === "granted";
      if (!granted && interactive) granted = (await autoHandle.requestPermission(options)) === "granted";
      if (!granted) {
        autoStatus = "permission";
        return false;
      }
      const writable = await autoHandle.createWritable();
      await writable.write(JSON.stringify(exportPayload(), null, 2));
      await writable.close();
      autoMeta.last = Date.now();
      saveAutoMeta();
      autoStatus = "ok";
      return true;
    } catch {
      autoStatus = "error";
      return false;
    }
  }

  async function pickAutoFile() {
    try {
      autoHandle = await window.showSaveFilePicker({ suggestedName: "flucti-copia.json", types: [{ description: "Flucti", accept: { "application/json": [".json"] } }] });
      autoMeta.name = autoHandle.name;
      saveAutoMeta();
      await handleStore("readwrite", (store) => store.put(autoHandle, "backup-handle"));
      await writeAutoBackup(true);
    } catch {
      /* se canceló la elección */
    }
    refreshGeneral();
  }

  const refreshGeneral = () => {
    if ($("settings-dialog").open && settingsView === "general") renderSettings();
  };

  async function autoTick() {
    const backup = state.settings.backup;
    if (!backup.enabled || !autoHandle || autoRunning || Date.now() - autoMeta.last < autoEveryMs()) return;
    autoRunning = true;
    await writeAutoBackup(false);
    autoRunning = false;
    refreshGeneral();
  }

  if (autoSupported()) handleStore("readonly", (store) => store.get("backup-handle")).then((saved) => {
    autoHandle = saved;
    autoTick();
  });
  setInterval(autoTick, 30000);

  // Llegeix i valida un fitxer de còpia. No toca res fins que l'usuari confirma.
  async function readBackup(file) {
    pendingImport = null;
    try {
      const payload = JSON.parse(await file.text());
      if (!payload || payload.app !== BACKUP_APP || !payload.data || typeof payload.data !== "object") throw new Error("format");
      const imported = normalizeState(payload.data); // també posa al dia còpies de versions anteriors
      pendingImport = { state: imported, language: payload.language, lists: imported.lists.length, tasks: imported.tasks.length };
      dataMessage = null;
    } catch {
      dataMessage = { text: t("data.import.error"), error: true };
    }
    renderSettings();
  }

  function chooseBackupFile() {
    const input = h("input", { type: "file", accept: ".json,application/json", onchange: () => input.files[0] && readBackup(input.files[0]) });
    input.click();
  }

  // Substitueix les dades actuals per les importades. Abans es guarda una còpia de les d'ara i el canvi es pot desfer.
  function applyImport() {
    if (!pendingImport) return;
    const { state: imported, language } = pendingImport;
    try {
      localStorage.setItem(`${STORAGE_KEY}:before-import`, JSON.stringify(state));
    } catch {
      /* sense emmagatzematge disponible */
    }
    state = imported;
    saveState(); // queda a l'historial: Ctrl+Z ho desfà
    pendingImport = null;
    dataMessage = { text: t("data.import.done") };
    if (LANGUAGES.some((l) => l.code === language)) I18n.set(language); // també torna a dibuixar tot
    renderGrid();
    renderSettings();
  }

  function dataSection() {
    const button = (name, label, onclick) => h("button", { class: "data-btn", type: "button", onclick }, icon(name, 18), h("span", { text: label }));
    return h(
      "div",
      { class: "data-box" },
      h("span", { class: "field-label", text: t("data.heading") }),
      h("p", { class: "settings-hint", text: t("data.hint") }),
      pendingImport
        ? h(
          "div",
          { class: "data-confirm" },
          h("p", { text: t("data.import.confirm", { lists: pendingImport.lists, tasks: pendingImport.tasks }) }),
          h(
            "div",
            { class: "form-actions" },
            h("button", { class: "primary-btn", type: "button", text: t("data.import.apply"), onclick: applyImport }),
            h("button", {
              class: "text-btn",
              type: "button",
              text: t("param.cancel"),
              onclick: () => {
                pendingImport = null;
                renderSettings();
              },
            })
          )
        )
        : h("div", { class: "data-actions" }, button("download", t("data.export"), exportData), button("upload", t("data.import"), chooseBackupFile)),
      dataMessage ? h("p", { class: dataMessage.error ? "form-error" : "settings-hint", role: dataMessage.error ? "alert" : "status", text: dataMessage.text }) : null
    );
  }

  // Copia de seguridad automática: activarla, cada cuánto, qué archivo y cuándo fue la última.
  function autoBackupField() {
    const backup = state.settings.backup;
    if (!autoSupported()) {
      return h("div", { class: "field-group" }, h("span", { class: "field-label", text: t("general.auto.label") }), h("p", { class: "settings-hint", text: t("general.auto.unsupported") }));
    }
    const unitHost = h("div", { class: "repeat-unit" });
    const paintUnit = () =>
      unitHost.replaceChildren(dropdown({
        value: backup.unit,
        label: t("general.auto.every"),
        options: ["minute", "hour", "day"].map((unit) => ({ value: unit, label: tn(`general.unit.${unit}`, backup.n) })),
        onChange: (unit) => {
          backup.unit = unit;
          saveState();
        },
      }));
    paintUnit();
    const status = autoStatus === "permission" ? t("general.auto.permission") : autoStatus === "error" ? t("general.auto.error") : "";
    const last = autoMeta.last ? t("general.auto.last", { date: new Date(autoMeta.last).toLocaleString(I18n.current().locale) }) : t("general.auto.never");
    return h(
      "div",
      { class: "field-group" },
      h("span", { class: "field-label", text: t("general.auto.label") }),
      h(
        "label",
        { class: "check-row" },
        h("input", {
          type: "checkbox",
          checked: backup.enabled,
          onchange: (event) => {
            backup.enabled = event.target.checked;
            saveState();
            if (backup.enabled && !autoHandle) pickAutoFile(); // al activarla se elige el archivo
          },
        }),
        t("general.auto.enable")
      ),
      h(
        "div",
        { class: "repeat-row" },
        h("span", { class: "repeat-label", text: t("general.auto.every") }),
        h("input", {
          class: "field narrow",
          type: "number",
          min: 1,
          max: 999,
          inputmode: "numeric",
          value: backup.n,
          "aria-label": t("general.auto.every"),
          oninput: (event) => {
            const n = Math.floor(Number(event.target.value));
            if (!(n >= 1 && n <= 999)) return; // mientras se escribe, un valor no válido no se guarda
            backup.n = n;
            paintUnit();
            saveState();
          },
        }),
        unitHost
      ),
      h("p", { class: "settings-hint", text: `${autoMeta.name ? `${t("general.auto.file")}: ${autoMeta.name}` : t("general.auto.none")} · ${last}` }),
      h(
        "div",
        { class: "repeat-row" },
        h("button", { class: "text-btn", type: "button", text: t("general.auto.choose"), onclick: pickAutoFile }),
        autoHandle
          ? h("button", {
            class: "text-btn",
            type: "button",
            text: autoStatus === "permission" ? t("general.auto.resume") : t("general.auto.now"),
            onclick: async () => {
              await writeAutoBackup(true);
              refreshGeneral();
            },
          })
          : ""
      ),
      status ? h("p", { class: "form-error", role: "alert", text: status }) : null,
      h("p", { class: "settings-hint", text: t("general.auto.hint") })
    );
  }

  // Ajustes generales (aquí irán más opciones): por ahora, dónde se ve la ventana flotante de los temporizadores.
  function generalSection() {
    const place = state.settings.timerPlace;
    const pick = (key, label, values) =>
      dropdown({
        value: place[key],
        label,
        options: values.map((value) => ({ value, label: t(`general.${value}`) })),
        onChange: (value) => {
          place[key] = value;
          saveState();
          placePip();
        },
      });
    return h(
      "section",
      { class: "settings-section" },
      h(
        "div",
        { class: "field-group" },
        h("span", { class: "field-label", text: t("general.bg.label") }),
        dropdown({
          value: state.settings.background,
          label: t("general.bg.label"),
          options: ["sun", "sky", "white", "black"].map((value) => ({ value, label: t(`general.bg.${value}`) })),
          onChange: (value) => {
            state.settings.background = value;
            Flucti.background = value;
            saveState();
            if (Flucti.refreshSky) Flucti.refreshSky();
          },
        }),
        h("p", { class: "settings-hint", text: t("general.bg.hint") })
      ),
      autoBackupField(),
      h("p", { class: "settings-hint", text: t("general.pip.hint") }),
      pipSupported() ? null : h("p", { class: "settings-hint", text: t("general.pip.unsupported") }),
      h(
        "div",
        { class: "field-group" },
        h("span", { class: "field-label", text: t("general.pip.label") }),
        h("div", { class: "repeat-row" }, pick("v", t("general.pip.v"), ["top", "bottom"]), pick("h", t("general.pip.h"), ["left", "center", "right"]))
      )
    );
  }

  function settingsMenu() {
    return h("div", { class: "settings-home" }, settingsList(), dataSection());
  }

  function settingsList() {
    return h(
      "div",
      { class: "settings-menu" },
      ["general", "params", "lists", "about"].map((view) =>
        h(
          "button",
          {
            class: "menu-row",
            type: "button",
            onclick: () => {
              settingsView = view;
              renderSettings();
            },
          },
          h(
            "span",
            {
              text: t(
                view === "general"
                  ? "settings.general"
                  : view === "params"
                    ? "settings.params"
                    : view === "lists"
                      ? "settings.lists"
                      : "settings.about"
              ),
            }
          ),
          icon("chevron", 18)
        )
      )
    );
  }

  function renderSettings() {
    if (settingsView !== null) {
      pendingImport = null;
      dataMessage = null;
    }
    $("settings-back").hidden = settingsView === null;
    $("settings-title").textContent =
      settingsView === "general"
        ? t("settings.general")
        : settingsView === "params"
          ? t("settings.params")
          : settingsView === "lists"
            ? t("settings.lists")
            : settingsView === "about"
              ? t("settings.about")
              : t("menu.title");

    $("settings-body").replaceChildren(
      settingsView === "general"
        ? generalSection()
        : settingsView === "params"
          ? paramsSection(settingsScope)
          : settingsView === "lists"
            ? listsSection()
            : settingsView === "about"
              ? aboutSection()
              : settingsMenu()
    );
  }

  /* ------------------------------------------------------------------------
     Ventana de una lista: nombre y, en tres apartados, sus parámetros, su aspecto y su orden.
     Además: tareas completadas, ocultar y eliminar
     ------------------------------------------------------------------------ */
  let editingListId = null;
  let deleteArmed = false;
  let listTab = "params"; // "source" (solo dependientes), "params", "layout", "tasks" (solo horarios), "sort" o "highlight"

  function openListDialog(id, tab) {
    editingListId = id;
    deleteArmed = false;
    listTab = tab || (listById(id).kind === "linked" ? "source" : "params");
    listScope.form = null;
    renderListDialog();
    Flucti.openDialog($("list-dialog"));
  }

  const defaultDirection = (kind) => (kind === "level" || kind === "created" ? "desc" : "asc");

  // Una fila de criterio de orden. "rules" son los criterios disponibles de la lista, "index" su posición.
  function sortRow(list, rules, index, criteria) {
    const rule = rules[index];
    const kindOf = (id) => (criteria.find((c) => c.id === id) || { kind: "text" }).kind;
    const changed = () => {
      saveState();
      renderGrid();
      renderListDialog();
    };
    return h(
      "div",
      { class: "sort-row" },
      dropdown({
        value: rule.by,
        label: t("list.sort"),
        options: criteria.map((c) => ({ value: c.id, label: c.label })),
        onChange: (by) => {
          rule.by = by;
          rule.dir = defaultDirection(kindOf(by));
          changed();
        },
      }),
      dropdown({
        value: rule.dir,
        label: t("list.sort"),
        options: (rule.by === "sourceOrder" ? ["asc", "desc", "custom"] : ["asc", "desc"]).map((dir) => ({ value: dir, label: t(`dir.${kindOf(rule.by)}.${dir}`) })),
        onChange: (dir) => {
          rule.dir = dir;
          if (dir === "custom" && !Array.isArray(rule.order)) rule.order = [];
          changed();
        },
      }),
      index > 0
        ? h(
          "button",
          {
            class: "icon-btn small",
            type: "button",
            "aria-label": t("sort.up"),
            onclick: () => {
              const a = list.sort.indexOf(rules[index - 1]);
              const b = list.sort.indexOf(rule);
              [list.sort[a], list.sort[b]] = [list.sort[b], list.sort[a]];
              changed();
            },
          },
          icon("up", 16)
        )
        : h("span"),
      h(
        "button",
        {
          class: "icon-btn small",
          type: "button",
          "aria-label": t("sort.remove"),
          onclick: () => {
            list.sort.splice(list.sort.indexOf(rule), 1);
            changed();
          },
        },
        icon("close", 16)
      )
    );
  }

  // Lista que se reordena arrastrando el asa (o con las flechas): items = [{ id, label }]; onChange recibe los ids en el nuevo orden.
  function orderList(items, onChange) {
    const ul = h("ul", { class: "order-list" });
    const current = () => [...ul.children].map((li) => li.dataset.id);

    const drag = (event, li) => {
      if (event.button !== undefined && event.button !== 0) return;
      event.preventDefault();
      const before = current().join();
      li.classList.add("is-dragging");
      document.documentElement.classList.add("is-dragging");
      const move = (e) => {
        const next = [...ul.children].find((row) => {
          if (row === li) return false;
          const r = row.getBoundingClientRect();
          return e.clientY < r.top + r.height / 2;
        });
        if (next) {
          if (li.nextElementSibling !== next) ul.insertBefore(li, next);
        } else if (ul.lastElementChild !== li) {
          ul.append(li);
        }
      };
      const end = (e) => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", end);
        window.removeEventListener("pointercancel", end);
        li.classList.remove("is-dragging");
        document.documentElement.classList.remove("is-dragging");
        if (e.type === "pointerup" && current().join() !== before) onChange(current());
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", end);
      window.addEventListener("pointercancel", end);
    };

    items.forEach((item) => {
      const li = h(
        "li",
        { class: "order-row", dataset: { id: item.id } },
        h("button", {
          class: "icon-btn small grip",
          type: "button",
          "aria-label": `${t("order.move")}: ${item.label}`,
          onpointerdown: (event) => drag(event, li),
          onkeydown: (event) => {
            const by = { ArrowUp: -1, ArrowDown: 1 }[event.key];
            const sibling = by < 0 ? li.previousElementSibling : li.nextElementSibling;
            if (!by || !sibling) return;
            event.preventDefault();
            if (by < 0) ul.insertBefore(li, sibling);
            else ul.insertBefore(sibling, li);
            onChange(current());
          },
        }, icon("grip", 18)),
        h("span", { class: "order-name", text: item.label })
      );
      ul.append(li);
    });
    return ul;
  }

  // Orden personalizado de las listas de origen de una dependiente.
  function customOrderEditor(list, rule) {
    const sources = list.links.map((k) => state.lists.find((l) => l.id === k.listId)).filter(Boolean);
    const known = (rule.order || []).filter((id) => sources.some((l) => l.id === id));
    const ids = [...known, ...sources.map((l) => l.id).filter((id) => !known.includes(id))]; // las nuevas, al final
    if (!ids.length) return null;
    return orderList(ids.map((id) => ({ id, label: listName(sources.find((l) => l.id === id)) })), (order) => {
      rule.order = order;
      saveState();
      renderGrid();
      renderListDialog();
    });
  }

  function deleteList(id) {
    if (expandedId === id) closeFull();
    state.lists = state.lists.filter((l) => l.id !== id);
    state.lists.forEach((l) => (l.links = l.links.filter((k) => k.listId !== id))); // las dependientes dejan de enlazarla
    state.tasks = state.tasks.filter((x) => x.listId !== id);
    state.events = state.events.filter((x) => x.scheduleId !== id); // los períodos de un horario eliminado
    if (placing && placing.scheduleId === id) placing = null;
    titleDrafts.delete(id);
    if (!visibleLists().length) state.lists[0].hidden = false;
    saveState();
    $("list-dialog").close();
    renderGrid();
    if ($("settings-dialog").open) renderSettings();
  }

  // Orden de las tareas de la lista.
  function sortSection(list) {
    const criteria = sortCriteria(list.params);
    // los criterios de parámetros que ya no existen se saltan (se conservan por si el parámetro vuelve)
    const rules = list.sort.filter((r) => criteria.some((c) => c.id === r.by));
    const unused = criteria.find((c) => !rules.some((r) => r.by === c.id));
    return h(
      "section",
      { class: "settings-section" },
      h("p", { class: "settings-hint", text: t("list.sort.hint") }),
      ...rules.flatMap((rule, i) => [sortRow(list, rules, i, criteria), rule.by === "sourceOrder" && rule.dir === "custom" ? customOrderEditor(list, rule) : null]),
      unused
        ? h("button", {
          class: "text-btn",
          type: "button",
          text: t("sort.add"),
          onclick: () => {
            list.sort.push({ by: unused.id, dir: defaultDirection(unused.kind) });
            saveState();
            renderGrid();
            renderListDialog();
          },
        })
        : null
    );
  }

  // Paleta de colores: unos cuantos fijos y uno libre. onPick recibe el color elegido.
  function colorPicker(color, onPick, { auto = false } = {}) {
    const current = color.toLowerCase();
    const isCustom = current !== "auto" && !PALETTE.includes(current);
    return h(
      "div",
      { class: "swatches", role: "group", "aria-label": t("layout.color") },
      auto
        ? h("button", {
          type: "button",
          class: `swatch swatch-auto${current === "auto" ? " is-selected" : ""}`,
          "aria-label": t("hl.color.auto"),
          title: t("hl.color.auto"),
          "aria-pressed": String(current === "auto"),
          onclick: () => onPick("auto"),
        })
        : null,
      PALETTE.map((preset) =>
        h("button", {
          type: "button",
          class: `swatch${current === preset ? " is-selected" : ""}`,
          style: `--swatch:${preset}`,
          "aria-label": `${t("layout.color")} ${preset}`,
          "aria-pressed": String(current === preset),
          onclick: () => onPick(preset),
        })
      ),
      h("input", {
        type: "color",
        class: `swatch swatch-custom${isCustom ? " is-selected" : ""}`,
        value: isCustom ? color : PALETTE[0],
        "aria-label": t("layout.color.custom"),
        onchange: (event) => onPick(event.target.value),
      })
    );
  }

  // Aspecto de los parámetros en las tareas de la lista: cómo se ve cada uno y en qué orden.
  function layoutSection(list) {
    const entries = layoutOf(list);
    const changed = () => {
      saveState();
      renderGrid();
      renderListDialog();
    };
    const move = (index, by) => {
      const a = list.layout.indexOf(entries[index]);
      const b = list.layout.indexOf(entries[index + by]);
      [list.layout[a], list.layout[b]] = [list.layout[b], list.layout[a]];
      changed();
    };

    return h(
      "section",
      { class: "settings-section" },
      h("p", { class: "settings-hint", text: t("list.layout.hint") }),
      layoutRows(entries, (entry) => paramById(list.params, entry.id), move, changed)
    );
  }

  // Las filas del editor de aspecto: nombre, estilo, flechas para ordenar y color (si es una etiqueta de color).
  function layoutRows(entries, infoOf, move, changed) {
    return entries.map((entry, i) => {
      const info = infoOf(entry);
      const options = STYLES.filter((style) => !(style === "hidden" && info.locked)).map((style) => ({ value: style, label: t(`style.${style}`) }));
      const arrow = (by, name, glyph) =>
        (by < 0 ? i > 0 : i < entries.length - 1)
          ? h("button", { class: "icon-btn small", type: "button", "aria-label": `${t(name)}: ${info.name}`, onclick: () => move(i, by) }, icon(glyph, 16))
          : h("span");
      return h(
        "div",
        { class: "layout-row" },
        h(
          "div",
          { class: "layout-head" },
          h("span", { class: "layout-name", text: info.name }),
          dropdown({
            value: entry.style,
            label: `${t("layout.style")}: ${info.name}`,
            options,
            onChange: (style) => {
              entry.style = style;
              changed();
            },
          }),
          arrow(-1, "layout.up", "up"),
          arrow(1, "layout.down", "chevronDown")
        ),
        entry.style === "badge" && info.type !== "select" // en las listas desplegables el color lo da cada opción
          ? colorPicker(entry.color, (color) => {
            entry.color = color;
            changed();
          })
          : null
      );
    });
  }

  // Aspecto de las tareas dentro de los períodos de un horario (pestaña "Tareas"). Hasta que se cambia algo, el período
  // enseña solo el nombre de cada tarea y, a pantalla completa, el aspecto de su lista.
  function taskLayoutSection(list) {
    const { all, entries, infos } = taskLayoutOf(list);
    const changed = () => {
      list.taskLayout = all;
      saveState();
      renderGrid();
      renderListDialog();
    };
    const move = (index, by) => {
      const a = all.indexOf(entries[index]);
      const b = all.indexOf(entries[index + by]);
      [all[a], all[b]] = [all[b], all[a]];
      changed();
    };
    return h(
      "section",
      { class: "settings-section" },
      h("p", { class: "settings-hint", text: t("list.tasks.hint") }),
      layoutRows(entries, (entry) => infos.get(entry.key), move, changed)
    );
  }

  // Editor de requisitos sobre parámetros (resaltado y requisitos de las dependientes). "target" es { match, groups }:
  // cada grupo tiene sus condiciones, que se cumplen todas (Y) o alguna (O), y los grupos se unen entre sí con Y u O.
  // Devuelve los grupos con sus filas y los botones de añadir.
  function requirementsEditor(target, params, rebuild, apply, labelKey = "hl.match.label") {
    const infos = new Map(params.map((p) => [p.id, p]));
    const opsFor = (info) => HL_OPS[hlGroup(info.type)] || [];

    const newCondition = () => {
      const first = params.find((p) => p.id === "due") || params[0];
      const op = opsFor(first)[0];
      return { param: first.id, op, value: defaultConditionValue(op, first) };
    };

    const conditionRow = (group, cond) => {
      const info = infos.get(cond.param);
      const remove = h("button", {
        class: "icon-btn small",
        type: "button",
        "aria-label": t("hl.remove"),
        onclick: () => {
          group.conditions.splice(group.conditions.indexOf(cond), 1);
          if (!group.conditions.length) target.groups.splice(target.groups.indexOf(group), 1); // un grupo vacío desaparece
          rebuild();
        },
      }, icon("close", 16));
      if (!info) return h("div", { class: "hl-row" }, h("div", { class: "hl-line hl-missing" }, h("span", { text: t("hl.missing") }), remove));

      const paramSelect = dropdown({
        value: cond.param,
        label: t("hl.param"),
        options: params.map((p) => ({ value: p.id, label: p.name })),
        onChange: (id) => {
          cond.param = id;
          cond.op = opsFor(infos.get(id))[0];
          cond.value = defaultConditionValue(cond.op, infos.get(id));
          rebuild();
        },
      });
      const isDate = hlGroup(info.type) === "date";
      const ops = cond.op === "withinDays" ? [...opsFor(info), "withinDays"] : opsFor(info); // la condición antigua se conserva mientras se use
      const opSelect = dropdown({
        value: cond.op,
        label: t("hl.op"),
        options: ops.map((op) => ({ value: op, label: t(isDate && op !== "withinDays" ? `hl.date.${op}` : `hl.op.${op}`) })),
        onChange: (op) => {
          if (HL_NEEDS[op] !== HL_NEEDS[cond.op]) cond.value = defaultConditionValue(op, info);
          cond.op = op;
          rebuild();
        },
      });

      const needs = HL_NEEDS[cond.op];
      let value = null;
      if (needs === "number") {
        value = h("input", {
          class: "field",
          type: "number",
          inputmode: "decimal",
          step: "any",
          value: cond.value,
          "aria-label": t("hl.value"),
          oninput: (event) => {
            cond.value = event.target.value === "" ? "" : Number(event.target.value);
            apply();
          },
        });
      } else if (needs === "text") {
        value = h("input", {
          class: "field",
          type: "text",
          maxlength: 60,
          value: cond.value,
          placeholder: t("hl.value"),
          "aria-label": t("hl.value"),
          oninput: (event) => {
            cond.value = event.target.value;
            apply();
          },
        });
      } else if (needs === "select") {
        value = dropdown({
          value: cond.value,
          label: t("hl.value"),
          options: (info.options || []).map((o) => ({ value: o.id, label: o.label, color: o.color })),
          onChange: (v) => {
            cond.value = v;
            apply();
          },
        });
      }
      return h("div", { class: "hl-row" }, h("div", { class: "hl-line" }, paramSelect, opSelect, remove), value ? h("div", { class: "hl-value" }, value) : null);
    };

    // Y / O: "all" (todas) o "any" (alguna)
    const matchPicker = (value, label, onChange) =>
      dropdown({
        value,
        label,
        options: [{ value: "all", label: t("req.all") }, { value: "any", label: t("req.any") }],
        onChange,
      });

    const many = target.groups.length > 1;
    const out = [];
    target.groups.forEach((group, index) => {
      if (index > 0) {
        out.push(
          h(
            "div",
            { class: "req-between" },
            h("span", { class: "field-label", text: t("req.between.label") }),
            dropdown({
              value: target.match,
              label: t("req.between.label"),
              options: [{ value: "all", label: t("req.between.all") }, { value: "any", label: t("req.between.any") }],
              onChange: (match) => {
                target.match = match;
                rebuild(); // el mismo ajuste se ve entre todos los grupos
              },
            })
          )
        );
      }
      const body = [
        ...group.conditions.map((cond) => conditionRow(group, cond)),
        h("button", {
          class: "text-btn",
          type: "button",
          text: t("hl.add"),
          onclick: () => {
            group.conditions.push(newCondition());
            rebuild();
          },
        }),
        group.conditions.length > 1
          ? h(
            "div",
            { class: "field-group" },
            h("span", { class: "field-label", text: t(many ? "req.within.label" : labelKey) }),
            matchPicker(group.match, t(many ? "req.within.label" : labelKey), (match) => {
              group.match = match;
              apply();
            })
          )
          : null,
      ];
      out.push(
        many
          ? h(
            "div",
            { class: "req-group" },
            h(
              "div",
              { class: "req-head" },
              h("span", { class: "field-label", text: t("req.group", { n: index + 1 }) }),
              h("button", {
                class: "icon-btn small",
                type: "button",
                "aria-label": `${t("req.group.remove")}: ${index + 1}`,
                onclick: () => {
                  target.groups.splice(index, 1);
                  rebuild();
                },
              }, icon("close", 16))
            ),
            ...body
          )
          : h("div", { class: "req-flat" }, ...body)
      );
    });

    out.push(
      h("button", {
        class: "text-btn",
        type: "button",
        text: t(target.groups.length ? "req.addGroup" : "hl.add"),
        onclick: () => {
          target.groups.push({ match: "all", conditions: [newCondition()] });
          rebuild();
        },
      })
    );
    return out;
  }

  // Resaltado: condiciones sobre los parámetros de la lista, color y parpadeo.
  function highlightSection(list) {
    const hl = list.highlight;
    const rebuild = () => {
      saveState();
      renderGrid();
      renderListDialog();
    };
    const apply = () => {
      saveState();
      renderGrid();
    };
    return h(
      "section",
      { class: "settings-section" },
      h("p", { class: "settings-hint", text: t("list.highlight.hint") }),
      ...requirementsEditor(hl, highlightParams(list.params), rebuild, apply, "hl.match.label"),
      h(
        "div",
        { class: "field-group" },
        h("span", { class: "field-label", text: t("hl.color") }),
        colorPicker(hl.color, (color) => {
          hl.color = color;
          rebuild();
        }, { auto: true })
      ),
      h(
        "label",
        { class: "check-row" },
        h("input", {
          type: "checkbox",
          checked: hl.blink,
          onchange: (event) => {
            hl.blink = event.target.checked;
            apply();
          },
        }),
        t("hl.blink")
      )
    );
  }

  // Origen de una lista dependiente: de qué listas salen las tareas y qué requisitos tienen que cumplir.
  // Sus parámetros son todos los distintos de esas listas, y con ellos se configuran requisitos, aspecto y orden.
  function sourceSection(list) {
    const rebuild = () => {
      saveState();
      renderGrid();
      renderListDialog();
    };
    const apply = () => {
      saveState();
      renderGrid();
    };

    const picks = ownLists().map((source) =>
      h(
        "label",
        { class: "check-row" },
        h("input", {
          type: "checkbox",
          checked: list.links.some((k) => k.listId === source.id),
          onchange: (event) => {
            if (event.target.checked) list.links.push({ listId: source.id });
            else list.links = list.links.filter((k) => k.listId !== source.id);
            syncLinkedParams(list);
            rebuild();
          },
        }),
        listName(source)
      )
    );

    return h(
      "section",
      { class: "settings-section" },
      h("p", { class: "settings-hint", text: t("link.hint") }),
      h("p", { class: "field-label", text: t("link.lists") }),
      h("div", { class: "check-group stacked" }, picks),
      h(
        "div",
        { class: "link-block" },
        h("p", { class: "field-label", text: t("link.filter") }),
        h("p", { class: "settings-hint", text: t("link.filter.hint") }),
        ...requirementsEditor(list.filter, highlightParams(list.params), rebuild, apply, "link.match.label")
      )
    );
  }

  // Opciones del horario: cuántos días se ven (en el menú y ampliado) y cuánto mueven la flecha simple y la doble.
  function scheduleFields(list) {
    const dayOptions = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ value: String(n), label: tn("sched.days", n, { count: n }) }));
    const daysDropdown = (key, label) =>
      h("div", { class: "field-group" }, h("span", { class: "field-label", text: label }), dropdown({
        value: String(list[key]),
        label,
        options: dayOptions,
        onChange: (value) => {
          list[key] = Number(value);
          saveState();
          renderGrid();
        },
      }));
    const stepField = (key, label) => {
      const step = list[key];
      const unitHost = h("div", { class: "repeat-unit" });
      const paintUnit = () =>
        unitHost.replaceChildren(dropdown({
          value: step.unit,
          label,
          options: ["day", "week", "month"].map((unit) => ({ value: unit, label: tn(`repeat.unit.${unit}`, step.n) })),
          onChange: (unit) => {
            step.unit = unit;
            saveState();
            renderGrid();
          },
        }));
      paintUnit();
      const amount = h("input", {
        class: "field narrow",
        type: "number",
        min: 1,
        max: 999,
        inputmode: "numeric",
        value: step.n,
        "aria-label": label,
        oninput: (event) => {
          const n = Math.floor(Number(event.target.value));
          if (!(n >= 1 && n <= 999)) return; // mientras se escribe, un valor no válido no se guarda
          step.n = n;
          paintUnit(); // "día" / "días" según el número
          saveState();
          renderGrid();
        },
      });
      return h("div", { class: "field-group" }, h("span", { class: "field-label", text: label }), h("div", { class: "repeat-row" }, amount, unitHost));
    };
    const toggle = (key, label) =>
      h(
        "label",
        { class: "check-row" },
        h("input", {
          type: "checkbox",
          checked: list[key] !== false,
          onchange: (event) => {
            list[key] = event.target.checked;
            saveState();
            renderGrid();
          },
        }),
        label
      );
    return [
      daysDropdown("days", t("sched.days.label")),
      daysDropdown("fullDays", t("sched.days.fullLabel")),
      stepField("step", t("sched.step.label")),
      stepField("bigStep", t("sched.bigStep.label")),
      toggle("showPast", t("sched.showPast")),
      toggle("showDoneTimers", t("sched.showDoneTimers")),
      alarmField(list),
    ];
  }

  function renderListDialog() {
    const list = state.lists.find((l) => l.id === editingListId);
    if (!list) return;
    listScope.list = list;
    const onlyVisible = !list.hidden && visibleLists().length === 1;

    const nameInput = h("input", {
      class: "field",
      id: "list-name-input",
      type: "text",
      maxlength: 30,
      value: listName(list),
      "aria-label": t("list.name"),
      onchange: (event) => {
        const name = event.target.value.trim();
        if (!name) {
          event.target.value = listName(list);
          return;
        }
        list.name = name;
        saveState();
        renderGrid();
      },
      onkeydown: (event) => {
        if (event.key === "Enter") event.target.blur();
      },
    });

    const linked = list.kind === "linked";
    const schedule = list.kind === "schedule"; // sin orden ni resaltado: los períodos se colocan por su hora
    listScope.event = schedule;
    if (schedule && (listTab === "sort" || listTab === "highlight")) listTab = "params";
    if (!schedule && listTab === "tasks") listTab = "params";
    if (!linked && listTab === "source") listTab = "params";
    if (linked && listTab === "params") listTab = "source"; // una dependiente no tiene parámetros propios
    const tabs = segmented({
      label: t("list.tabs"),
      options: [
        linked ? { value: "source", label: t("list.tab.source") } : { value: "params", label: t("list.tab.params") },
        { value: "layout", label: t("list.tab.layout") },
        ...(schedule ? [{ value: "tasks", label: t("list.tab.tasks") }] : [{ value: "sort", label: t("list.tab.sort") }, { value: "highlight", label: t("list.tab.highlight") }]),
      ],
      value: listTab,
      onChange: (tab) => {
        listTab = tab;
        listScope.form = null;
        renderListDialog();
      },
    });

    const section =
      listTab === "source"
        ? sourceSection(list)
        : listTab === "layout"
        ? layoutSection(list)
        : listTab === "tasks"
        ? taskLayoutSection(list)
        : listTab === "sort"
          ? sortSection(list)
          : listTab === "highlight"
            ? highlightSection(list)
            : h("section", { class: "settings-section" }, paramsSection(listScope));

    $("list-body").replaceChildren(
      h("div", { class: "field-group" }, h("label", { class: "field-label", for: "list-name-input", text: t("list.name") }), nameInput),
      ...(schedule ? scheduleFields(list) : []), // (replaceChildren escribiría "null" si se le pasa null)
      h("div", { class: "list-tabs" }, tabs),
      section,
      h(
        "div",
        { class: "check-group stacked" },
        schedule ? null : h(
          "label",
          { class: "check-row" },
          h("input", {
            type: "checkbox",
            checked: list.showCompleted,
            onchange: (event) => {
              list.showCompleted = event.target.checked;
              saveState();
              renderGrid();
            },
          }),
          t("list.showCompleted")
        ),
        h(
          "label",
          { class: "check-row" },
          h("input", {
            type: "checkbox",
            checked: list.hidden,
            disabled: onlyVisible,
            onchange: () => {
              toggleListHidden(list.id);
              renderListDialog();
            },
          }),
          t("list.hide")
        )
      ),
      schedule ? "" : h("button", {
        class: "text-btn",
        type: "button",
        text: t("sched.add"),
        onclick: () => {
          listDialog.close();
          openSchedulePicker({ listId: list.id }); // luego se pulsa el período donde va
        },
      }),
      h("button", {
        class: "text-btn danger",
        type: "button",
        disabled: state.lists.length === 1 || (list.kind === "own" && ownLists().length === 1), // siempre queda una independiente
        text: deleteArmed ? t("list.delete.confirm") : t("list.delete"),
        onclick: () => {
          if (deleteArmed) {
            deleteList(list.id);
            return;
          }
          deleteArmed = true;
          renderListDialog();
          setTimeout(() => {
            if (deleteArmed && $("list-dialog").open) {
              deleteArmed = false;
              renderListDialog();
            }
          }, 4000);
        },
      })
    );
  }

  /* ------------------------------------------------------------------------
     Arranque y eventos
     ------------------------------------------------------------------------ */
  const settingsDialog = $("settings-dialog");
  const listDialog = $("list-dialog");
  const taskDialog = $("task-dialog");

  Flucti.bindDialog(settingsDialog);
  Flucti.bindDialog(listDialog);
  Flucti.bindDialog(taskDialog);
  Flucti.bindDialog(newDialog);
  Flucti.bindDialog(pickDialog);
  $("new-close").addEventListener("click", () => newDialog.close());
  $("pick-close").addEventListener("click", () => pickDialog.close());

  $("menu-btn").addEventListener("click", () => {
    settingsView = null;
    settingsScope.form = null;
    renderSettings();
    Flucti.openDialog(settingsDialog);
  });
  $("settings-back").addEventListener("click", () => {
    settingsView = null;
    settingsScope.form = null;
    renderSettings();
  });
  $("settings-close").addEventListener("click", () => settingsDialog.close());
  $("list-close").addEventListener("click", () => listDialog.close());
  listDialog.addEventListener("close", () => {
    renderGrid();
    if (settingsDialog.open) renderSettings();
  });

  // Ventana de confirmación en el centro de la pantalla: una opción por cada forma de eliminar, y cancelar.
  const confirmDialog = $("confirm-dialog");
  function askConfirm(title, text, choices) {
    $("confirm-title").textContent = title;
    $("confirm-text").textContent = text;
    $("confirm-text").hidden = !text;
    $("confirm-actions").replaceChildren(
      ...choices.map((choice) =>
        h("button", {
          class: choice.neutral ? "text-btn" : "text-btn danger",
          type: "button",
          text: choice.label,
          onclick: () => {
            confirmDialog.close();
            choice.run();
          },
        })
      ),
      h("button", { class: "text-btn", type: "button", text: t("param.cancel"), onclick: () => confirmDialog.close() })
    );
    Flucti.openDialog(confirmDialog);
  }
  Flucti.bindDialog(confirmDialog);
  confirmDialog.addEventListener("cancel", () => confirmDialog.close()); // aquí Esc sí cancela

  $("task-delete-btn").addEventListener("click", () => {
    if (!draft || !draft.editingTaskId) return;
    const id = draft.editingTaskId;
    const done = () => {
      saveState();
      closeTaskDialog(); // sin borrador: al cerrarse no se guarda nada
      paintSidePanel(true);
      renderGrid();
    };
    if (!draft.scheduleId) {
      askConfirm(t("confirm.task"), nameOfTask(id), [
        { label: t("task.delete"), run: () => ((state.tasks = state.tasks.filter((x) => x.id !== id)), done()) },
      ]);
      return;
    }
    const ev = state.events.find((x) => x.id === id);
    const all = { label: ev.recurrence ? t("confirm.event.all") : t("event.delete"), run: () => ((state.events = state.events.filter((x) => x.id !== id && x.seriesId !== id)), done()) }; // y los temporizadores que se iniciaron desde ella
    if (!ev.recurrence) return askConfirm(t("confirm.event"), nameOf(ev, state.lists.find((l) => l.id === ev.scheduleId).params), [all]);
    const date = draft.occurrence;
    askConfirm(t("confirm.event.recurring"), nameOf(ev, state.lists.find((l) => l.id === ev.scheduleId).params), [
      { label: t("confirm.event.this"), run: () => (ev.exceptions.includes(date) || ev.exceptions.push(date), done()) },
      {
        label: t("confirm.event.following"),
        run: () => {
          if (date <= ev.recurrence.anchor) state.events = state.events.filter((x) => x.id !== id && x.seriesId !== id); // era la primera: se van todas
          else {
            ev.recurrence.until = addDays(date, -1);
            state.events = state.events.filter((x) => !(x.seriesId === id && x.values.period.start.date >= date)); // y los iniciados desde ese día
          }
          done();
        },
      },
      all,
    ]);
  });

  // Añadir la tarea a un horario: primero se guarda (si falta algo, la ventana sigue abierta) y luego se elige el horario.
  $("task-sched-btn").addEventListener("click", () => {
    if (!draft || draft.scheduleId) return;
    lastSavedTaskId = null;
    attemptCloseTask(true);
    if (lastSavedTaskId) openSchedulePicker({ taskId: lastSavedTaskId });
  });
  $("task-close").addEventListener("click", () => attemptCloseTask(false));
  $("task-save-btn").addEventListener("click", () => attemptCloseTask(true));
  taskDialog.addEventListener("close", () => {
    const typed = draft && !draft.editingTaskId && !draft.scheduleId ? draftRefText() : "";
    if (typed) {
      titleDrafts.set(draft.listId, typed);
      draft = null;
      renderGrid();
    }

    draft = null;
    $("task-dialog-title").textContent = t("task.dialog.new");
  });
  // Al cambiar de idioma se vuelve a dibujar lo que genera este archivo.
  I18n.onChange(() => {
    renderGrid();
    if (settingsDialog.open) renderSettings();
    if (listDialog.open) renderListDialog();
    if (newDialog.open) renderNewMenu();
    if (taskDialog.open && draft) renderTaskDialog();
  });

  // Las fechas relativas ("Mañana") cambian con el día: se refrescan cada minuto y al volver a la pestaña,
  // sin interrumpir si se está escribiendo o hay una ventana abierta.
  const refresh = () => {
    if (!focusedKey && !Flucti.dragging && [...Flucti.openDialogs].every((d) => d === fullView)) renderGrid(); // la lista a pantalla completa también se refresca
  };
  setInterval(refresh, 60 * 1000);

  /* ------------------------------------------------------------------------
     Novedades: al entrar tras una actualización, una ventana con lo nuevo (versión, nombre, fecha y descripción del changelog)
     ------------------------------------------------------------------------ */
  const localized = (value) => (typeof value === "string" ? value : value[I18n.current().code] || value[LANGUAGES[0].code] || "");

  function showNews() {
    const SEEN_KEY = "flucti:seen-version:v1";
    let seen = null;
    try {
      seen = localStorage.getItem(SEEN_KEY);
      localStorage.setItem(SEEN_KEY, Flucti.version);
    } catch {
      return;
    }
    if (!seen || seen === Flucti.version) return; // la primera vez, o no hay nada nuevo
    const at = CHANGELOG.findIndex((entry) => localized(entry.version) === seen);
    const entries = at === -1 ? CHANGELOG.slice(-1) : CHANGELOG.slice(at + 1); // las versiones que se han salido de largo, también
    if (!entries.length) return;
    $("news-body").replaceChildren(
      ...entries.reverse().map((entry) =>
        h(
          "section",
          { class: "news-entry" },
          h("div", { class: "news-meta" }, h("strong", { text: localized(entry.version) }), h("span", { text: localized(entry.date) })),
          h("h3", { class: "news-name", text: localized(entry.title) }),
          h("p", { class: "news-text", text: localized(entry.body) })
        )
      )
    );
    Flucti.openDialog($("news-dialog"));
  }
  $("news-close").addEventListener("click", () => $("news-dialog").close());
  $("news-ok").addEventListener("click", () => $("news-dialog").close());
  Flucti.bindDialog($("news-dialog"));
  setTimeout(showNews, 500);
  setInterval(tickTimers, 1000); // temporizadores en marcha
  tickTimers();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });

  // Al cambiar el ancho o cargarse la tipografía cambia la altura de las tarjetas: se vuelven a repartir.
  let gridWidth = 0;
  let frame = 0;
  window.addEventListener("resize", () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const width = $("lists-grid").clientWidth;
      if (width === gridWidth) return;
      gridWidth = width;
      rebalance();
    });
  });
  wide.addEventListener("change", rebalance);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(rebalance);

  // Ctrl+Z deshace el último cambio y Ctrl+Mayús+Z (o Ctrl+Y) lo rehace. En un campo de texto manda el propio campo
  // (deshace lo que se escribe), salvo en el recuadro de añadir tareas cuando está vacío, que no tiene nada que deshacer.
  document.addEventListener("keydown", (event) => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    const key = event.key.toLowerCase();
    const wantsRedo = key === "y" || (key === "z" && event.shiftKey);
    const wantsUndo = key === "z" && !event.shiftKey;
    if (!wantsUndo && !wantsRedo) return;
    const target = event.target;
    const field = target.closest ? target.closest("input, textarea, select, [contenteditable='true']") : null;
    if (field && !(field.classList.contains("add-input") && !field.value)) return;
    if (taskDialog.open || Flucti.dragging) return;
    event.preventDefault();
    if (wantsRedo) redo();
    else undo();
  });

  saveState();
  renderGrid();

  // Para pruebas desde la consola: Flucti.tasks.state(), Flucti.tasks.sortTasks(...)
  Flucti.tasks = {
    state: () => state,
    sortTasks,
    advanceRecurring,
    nextOccurrence,
    dateLabel,
    normalizeState,
    repeatSummary,
    renderGrid,
    layoutOf,
    makeList,
    undo,
    redo,
  };
})();