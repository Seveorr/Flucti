/* ==========================================================================
   languages.js — base de datos de idiomas y traducciones

   Cómo editarla:
   - Cada elemento con texto de la aplicación tiene una clave en TRANSLATIONS
     y, dentro, su texto en todos los idiomas de LANGUAGES.
   - Cambia cualquier texto y se actualiza solo al recargar la página.
   - {name}, {date}, {count}… son valores que la aplicación rellena; no los borres.
   - Las claves con ".one" y ".other" son singular y plural (1 día / 2 días).
   - Para añadir un idioma: agrégalo a LANGUAGES y añade su código a cada clave.
   - Para añadir un texto nuevo: crea una clave nueva y úsala en el HTML con
     data-i18n="clave" (texto), data-i18n-aria-label="clave" o
     data-i18n-placeholder="clave", o desde el JS con t("clave").
   - Si falta una traducción, la consola del navegador lo avisa y se usa el
     primer idioma de la lista.
   ========================================================================== */

// "label" son las dos letras del botón; "locale" da formato a las fechas.
const LANGUAGES = [
  { code: "es", label: "ES", name: "Español", locale: "es-ES" },
  { code: "ca", label: "CA", name: "Català", locale: "ca-ES" },
  { code: "en", label: "EN", name: "English", locale: "en-GB" },
  { code: "de", label: "DE", name: "Deutsch", locale: "de-DE" },
];

const TRANSLATIONS = {
  /* General */
  "app.title": { es: "Flucti", ca: "Flucti", en: "Flucti", de: "Flucti" },
  "dialog.close": { es: "Cerrar", ca: "Tanca", en: "Close", de: "Schließen" },
  "language.change": {
    es: "Cambiar idioma (actual: {language})",
    ca: "Canvia l'idioma (actual: {language})",
    en: "Change language (current: {language})",
    de: "Sprache ändern (aktuell: {language})",
  },

  /* Pantalla de inicio */
  "home.label": { es: "Inicio", ca: "Inici", en: "Home", de: "Start" },
  "greeting.morning": { es: "Buenos días", ca: "Bon dia", en: "Good morning", de: "Guten Morgen" },
  "greeting.afternoon": { es: "Buenas tardes", ca: "Bona tarda", en: "Good afternoon", de: "Guten Tag" },
  "greeting.night": { es: "Buenas noches", ca: "Bona nit", en: "Good evening", de: "Guten Abend" },
  "scroll.label": { es: "Ver tareas", ca: "Veure tasques", en: "Show tasks", de: "Aufgaben anzeigen" },

  /* Listas (en la pantalla de inicio y en la hoja de tareas) */
  "list.default": { es: "Actual", ca: "Actual", en: "Current", de: "Aktuell" },
  "list.add": { es: "Nuevo", ca: "Nou", en: "New", de: "Neu" },
  "list.new": { es: "Nuevo", ca: "Nou", en: "New", de: "Neu" },
  "list.new.placeholder": { es: "Nueva lista", ca: "Nova llista", en: "New list", de: "Neue Liste" },
  "list.options": { es: "Opciones de la lista", ca: "Opcions de la llista", en: "List options", de: "Listenoptionen" },

  /* Barra superior y ajustes */
  "menu.open": { es: "Abrir ajustes", ca: "Obre la configuració", en: "Open settings", de: "Einstellungen öffnen" },
  "menu.title": { es: "Ajustes", ca: "Configuració", en: "Settings", de: "Einstellungen" },

  /* Hoja de tareas */
  "tasks.section": { es: "Tareas", ca: "Tasques", en: "Tasks", de: "Aufgaben" },
  "task.input.label": { es: "Nombre de la tarea", ca: "Nom de la tasca", en: "Task name", de: "Name der Aufgabe" },
  "task.input.placeholder": { es: "Nombre de la tarea", ca: "Nom de la tasca", en: "Task name", de: "Name der Aufgabe" },
  "task.save": { es: "Guardar tarea", ca: "Desa la tasca", en: "Save task", de: "Aufgabe speichern" },
  "task.params": {
    es: "Parámetros de la tarea",
    ca: "Paràmetres de la tasca",
    en: "Task parameters",
    de: "Aufgabenparameter",
  },
  "task.complete": {
    es: "Completar tarea: {name}",
    ca: "Completa la tasca: {name}",
    en: "Complete task: {name}",
    de: "Aufgabe erledigen: {name}",
  },
  "task.empty": {
    es: "No hay tareas pendientes en esta lista. Escribe una arriba y pulsa +.",
    ca: "No hi ha tasques pendents en aquesta llista. Escriu-ne una a dalt i prem +.",
    en: "No pending tasks in this list. Type one above and press +.",
    de: "Keine offenen Aufgaben in dieser Liste. Schreibe oben eine und drücke +.",
  },

  /* Ventana de la tarea */
  "task.dialog.new": { es: "Nueva tarea", ca: "Nova tasca", en: "New task", de: "Neue Aufgabe" },
  "task.dialog.edit": { es: "Editar tarea", ca: "Editar tasca", en: "Edit task", de: "Aufgabe bearbeiten" },
  "task.kind.label": { es: "Tipo de tarea", ca: "Tipus de tasca", en: "Task type", de: "Aufgabentyp" },
  "kind.once": { es: "Única", ca: "Única", en: "One-time", de: "Einmalig" },
  "kind.recurring": { es: "Recurrente", ca: "Recurrent", en: "Recurring", de: "Wiederkehrend" },
  "task.saveButton": { es: "Guardar", ca: "Desa", en: "Save", de: "Speichern" },
  "task.error.missing": {
    es: "Falta rellenar: {names}",
    ca: "Falta omplir: {names}",
    en: "Missing: {names}",
    de: "Bitte ausfüllen: {names}",
  },
  "task.error.title": {
    es: "Sin título, la tarea se descarta.",
    ca: "Sense títol, la tasca es descarta.",
    en: "Without a title, the task is discarded.",
    de: "Ohne Titel wird die Aufgabe verworfen.",
  },
  "task.completed.title": { es: "Completadas", ca: "Completades", en: "Completed", de: "Erledigt" },
  "cal.prev": { es: "Mes anterior", ca: "Mes anterior", en: "Previous month", de: "Vorheriger Monat" },
  "cal.next": { es: "Mes siguiente", ca: "Mes següent", en: "Next month", de: "Nächster Monat" },
  "field.clear": { es: "Quitar", ca: "Treu", en: "Clear", de: "Entfernen" },
  "field.date": { es: "Fecha", ca: "Data", en: "Date", de: "Datum" },
  "field.time": { es: "Hora (opcional)", ca: "Hora (opcional)", en: "Time (optional)", de: "Uhrzeit (optional)" },
  "field.none": { es: "—", ca: "—", en: "—", de: "—" },

  /* Nombres de los parámetros que trae la app */
  "param.title": { es: "Título", ca: "Títol", en: "Title", de: "Titel" },
  "param.description": { es: "Descripción", ca: "Descripció", en: "Description", de: "Beschreibung" },
  "param.due": { es: "Fecha de vencimiento", ca: "Data de venciment", en: "Due date", de: "Fälligkeitsdatum" },
  "param.date": { es: "Fecha", ca: "Data", en: "Date", de: "Datum" },
  "param.repeat": { es: "Repetición", ca: "Repetició", en: "Repeat", de: "Wiederholung" },
  "param.planned": { es: "Fecha de planificación", ca: "Data de planificació", en: "Planned date", de: "Geplantes Datum" },
  "param.energy": { es: "Energía", ca: "Energia", en: "Energy", de: "Energie" },
  "energy.high": { es: "Alta", ca: "Alta", en: "High", de: "Hoch" },
  "energy.medium": { es: "Media", ca: "Mitjana", en: "Medium", de: "Mittel" },
  "energy.low": { es: "Baja", ca: "Baixa", en: "Low", de: "Niedrig" },

  /* Tipos de parámetro */
  "type.text": { es: "Texto", ca: "Text", en: "Text", de: "Text" },
  "type.textarea": { es: "Texto largo", ca: "Text llarg", en: "Long text", de: "Langer Text" },
  "type.number": { es: "Número", ca: "Número", en: "Number", de: "Zahl" },
  "type.date": {
    es: "Fecha (hora opcional)",
    ca: "Data (hora opcional)",
    en: "Date (optional time)",
    de: "Datum (Uhrzeit optional)",
  },
  "type.select": { es: "Lista desplegable", ca: "Llista desplegable", en: "Dropdown list", de: "Dropdown-Liste" },
  "type.checkbox": { es: "Sí / No", ca: "Sí / No", en: "Yes / No", de: "Ja / Nein" },
  "type.recurrence": { es: "Regla de repetición", ca: "Regla de repetició", en: "Repeat rule", de: "Wiederholungsregel" },

  /* Repetición de las tareas recurrentes */
  "repeat.mode.label": { es: "Tipo de repetición", ca: "Tipus de repetició", en: "Repeat type", de: "Wiederholungsart" },
  "repeat.mode.interval": { es: "Cada cierto tiempo", ca: "Cada cert temps", en: "Every so often", de: "In Abständen" },
  "repeat.mode.weekdays": { es: "Días de la semana", ca: "Dies de la setmana", en: "Weekdays", de: "Wochentage" },
  "repeat.every": { es: "Cada", ca: "Cada", en: "Every", de: "Alle" },
  "repeat.end.label": { es: "Hasta cuándo se repite", ca: "Fins quan es repeteix", en: "Repeat until", de: "Wiederholen bis" },
  "repeat.end.never": { es: "Para siempre", ca: "Per sempre", en: "Forever", de: "Für immer" },
  "repeat.end.untilOption": { es: "Hasta una fecha", ca: "Fins a una data", en: "Until a date", de: "Bis zu einem Datum" },
  "repeat.end.countOption": { es: "Un número de veces", ca: "Un nombre de vegades", en: "A number of times", de: "Eine Anzahl" },
  "repeat.end.until": { es: "Hasta el", ca: "Fins al", en: "Until", de: "Bis" },
  "repeat.end.times": { es: "Repeticiones", ca: "Repeticions", en: "Repetitions", de: "Wiederholungen" },
  "repeat.end.summary.until": { es: "hasta el {date}", ca: "fins al {date}", en: "until {date}", de: "bis {date}" },
  "repeat.end.summary.count": { es: "{done} de {count} veces", ca: "{done} de {count} vegades", en: "{done} of {count} times", de: "{done} von {count} Mal" },
  "repeat.unit.day.one": { es: "día", ca: "dia", en: "day", de: "Tag" },
  "repeat.unit.day.other": { es: "días", ca: "dies", en: "days", de: "Tage" },
  "repeat.unit.week.one": { es: "semana", ca: "setmana", en: "week", de: "Woche" },
  "repeat.unit.week.other": { es: "semanas", ca: "setmanes", en: "weeks", de: "Wochen" },
  "repeat.unit.month.one": { es: "mes", ca: "mes", en: "month", de: "Monat" },
  "repeat.unit.month.other": { es: "meses", ca: "mesos", en: "months", de: "Monate" },
  "repeat.unit.year.one": { es: "año", ca: "any", en: "year", de: "Jahr" },
  "repeat.unit.year.other": { es: "años", ca: "anys", en: "years", de: "Jahre" },
  "repeat.summary.day": { es: "Cada día", ca: "Cada dia", en: "Every day", de: "Jeden Tag" },
  "repeat.summary.week": { es: "Cada semana", ca: "Cada setmana", en: "Every week", de: "Jede Woche" },
  "repeat.summary.month": { es: "Cada mes", ca: "Cada mes", en: "Every month", de: "Jeden Monat" },
  "repeat.summary.year": { es: "Cada año", ca: "Cada any", en: "Every year", de: "Jedes Jahr" },
  "repeat.summary.many": {
    es: "Cada {count} {unit}",
    ca: "Cada {count} {unit}",
    en: "Every {count} {unit}",
    de: "Alle {count} {unit}",
  },

  /* Fechas en la lista */
  "due.today": { es: "Hoy", ca: "Avui", en: "Today", de: "Heute" },
  "due.tomorrow": { es: "Mañana", ca: "Demà", en: "Tomorrow", de: "Morgen" },
  "due.overdue": { es: "Vencida · {date}", ca: "Vençuda · {date}", en: "Overdue · {date}", de: "Überfällig · {date}" },
  "meta.planned": { es: "Plan: {date}", ca: "Pla: {date}", en: "Plan: {date}", de: "Plan: {date}" },

  /* Ajustes: parámetros de las tareas */
  "settings.params": {
    es: "Parámetros por defecto",
    ca: "Paràmetres per defecte",
    en: "Default parameters",
    de: "Standardparameter",
  },
  "settings.params.hint": {
    es: "Parámetros con los que empiezan las listas nuevas. Cada lista puede cambiar los suyos en sus opciones.",
    ca: "Paràmetres amb què comencen les llistes noves. Cada llista pot canviar els seus a les seves opcions.",
    en: "Parameters that new lists start with. Each list can change its own in its options.",
    de: "Parameter, mit denen neue Listen starten. Jede Liste kann ihre eigenen in ihren Optionen ändern.",
  },
  "settings.back": { es: "Volver", ca: "Enrere", en: "Back", de: "Zurück" },
  "settings.params.restore": {
    es: "Parámetros eliminados",
    ca: "Paràmetres eliminats",
    en: "Removed parameters",
    de: "Entfernte Parameter",
  },
  "col.once": { es: "Única", ca: "Única", en: "Once", de: "Einmal" },
  "col.recurring": { es: "Recurr.", ca: "Recurr.", en: "Repeat", de: "Wiederh." },
  "col.required": { es: "Oblig.", ca: "Oblig.", en: "Req.", de: "Pflicht" },
  "param.required": { es: "Obligatorio", ca: "Obligatori", en: "Required", de: "Pflichtfeld" },
  "param.add": { es: "Añadir parámetro", ca: "Afegeix un paràmetre", en: "Add parameter", de: "Parameter hinzufügen" },
  "param.name": { es: "Nombre del parámetro", ca: "Nom del paràmetre", en: "Parameter name", de: "Parametername" },
  "param.type": { es: "Tipo", ca: "Tipus", en: "Type", de: "Typ" },
  "param.options": {
    es: "Opciones",
    ca: "Opcions",
    en: "Options",
    de: "Optionen",
  },
  "param.create": { es: "Añadir", ca: "Afegeix", en: "Add", de: "Hinzufügen" },
  "param.cancel": { es: "Cancelar", ca: "Cancel·la", en: "Cancel", de: "Abbrechen" },
  "param.remove": { es: "Eliminar parámetro", ca: "Elimina el paràmetre", en: "Remove parameter", de: "Parameter entfernen" },
  "param.error": {
    es: "Escribe un nombre. Si es una lista, añade al menos una opción.",
    ca: "Escriu un nom. Si és una llista, afegeix almenys una opció.",
    en: "Enter a name. For a list, add at least one option.",
    de: "Gib einen Namen ein. Bei einer Liste mindestens eine Option.",
  },

  /* Ajustes: listas */
  "settings.lists": { es: "Listas", ca: "Llistes", en: "Lists", de: "Listen" },
  "list.show": { es: "Mostrar en inicio", ca: "Mostra a l'inici", en: "Show on home", de: "Auf dem Start zeigen" },
  "list.hide": { es: "Ocultar en inicio", ca: "Amaga a l'inici", en: "Hide on home", de: "Auf dem Start ausblenden" },
  "list.showCompleted": {
    es: "Mostrar tareas completadas",
    ca: "Mostra les tasques completades",
    en: "Show completed tasks",
    de: "Erledigte Aufgaben anzeigen",
  },
  "list.edit": { es: "Editar lista", ca: "Edita la llista", en: "Edit list", de: "Liste bearbeiten" },
  "list.hidden": { es: "Oculta", ca: "Amagada", en: "Hidden", de: "Ausgeblendet" },

  /* Ventana de una lista */
  "list.dialog.title": { es: "Lista", ca: "Llista", en: "List", de: "Liste" },
  "list.name": { es: "Nombre", ca: "Nom", en: "Name", de: "Name" },
  "list.sort": { es: "Orden de las tareas", ca: "Ordre de les tasques", en: "Task order", de: "Reihenfolge der Aufgaben" },
  "list.sort.hint": {
    es: "Se ordena por el primer criterio y, si empatan, por el siguiente.",
    ca: "S'ordena pel primer criteri i, si empaten, pel següent.",
    en: "Sorted by the first criterion, then by the next one when tied.",
    de: "Zuerst nach dem ersten Kriterium, bei Gleichstand nach dem nächsten.",
  },
  "sort.add": { es: "Añadir criterio", ca: "Afegeix un criteri", en: "Add criterion", de: "Kriterium hinzufügen" },
  "sort.remove": { es: "Quitar criterio", ca: "Treu el criteri", en: "Remove criterion", de: "Kriterium entfernen" },
  "sort.up": { es: "Subir prioridad", ca: "Puja la prioritat", en: "Raise priority", de: "Priorität erhöhen" },
  "sort.created": { es: "Fecha de creación", ca: "Data de creació", en: "Creation date", de: "Erstellungsdatum" },
  "dir.date.asc": { es: "Primero las más próximas", ca: "Primer les més properes", en: "Soonest first", de: "Früheste zuerst" },
  "dir.date.desc": { es: "Primero las más lejanas", ca: "Primer les més llunyanes", en: "Latest first", de: "Späteste zuerst" },
  "dir.level.asc": { es: "De menos a más", ca: "De menys a més", en: "Low to high", de: "Niedrig zuerst" },
  "dir.level.desc": { es: "De más a menos", ca: "De més a menys", en: "High to low", de: "Hoch zuerst" },
  "dir.text.asc": { es: "A → Z", ca: "A → Z", en: "A → Z", de: "A → Z" },
  "dir.text.desc": { es: "Z → A", ca: "Z → A", en: "Z → A", de: "Z → A" },
  "dir.number.asc": { es: "De menor a mayor", ca: "De menor a major", en: "Smallest first", de: "Kleinste zuerst" },
  "dir.number.desc": { es: "De mayor a menor", ca: "De major a menor", en: "Largest first", de: "Größte zuerst" },
  "dir.created.asc": { es: "Más antiguas primero", ca: "Primer les més antigues", en: "Oldest first", de: "Älteste zuerst" },
  "dir.created.desc": { es: "Más recientes primero", ca: "Primer les més recents", en: "Newest first", de: "Neueste zuerst" },
  "list.delete": { es: "Eliminar lista", ca: "Elimina la llista", en: "Delete list", de: "Liste löschen" },
  "list.delete.confirm": {
    es: "Pulsa otra vez para eliminar la lista y sus tareas",
    ca: "Prem una altra vegada per eliminar la llista i les seves tasques",
    en: "Press again to delete the list and its tasks",
    de: "Noch einmal drücken, um die Liste und ihre Aufgaben zu löschen",
  },

  /* Parámetros y aspecto de cada lista (ventana de la lista) */
  "list.tabs": { es: "Apartados de la lista", ca: "Apartats de la llista", en: "List sections", de: "Abschnitte der Liste" },
  "list.tab.params": { es: "Parámetros", ca: "Paràmetres", en: "Parameters", de: "Parameter" },
  "list.tab.layout": { es: "Aspecto", ca: "Aspecte", en: "Look", de: "Darstellung" },
  "list.tab.tasks": { es: "Tareas", ca: "Tasques", en: "Tasks", de: "Aufgaben" },
  "param.source": { es: "Lista", ca: "Llista", en: "List", de: "Liste" },
  "list.tab.sort": { es: "Orden", ca: "Ordre", en: "Order", de: "Reihenfolge" },
  "list.kind.own": { es: "Lista de tareas independiente", ca: "Llista de tasques independent", en: "Independent task list", de: "Unabhängige Aufgabenliste" },
  "list.kind.own.hint": { es: "Tus propias tareas: aquí puedes añadir tareas nuevas.", ca: "Les teves pròpies tasques: aquí pots afegir-ne de noves.", en: "Your own tasks: add new ones here.", de: "Eigene Aufgaben: hier kannst du neue hinzufügen." },
  "list.kind.linked": { es: "Lista de tareas dependiente", ca: "Llista de tasques dependent", en: "Dependent task list", de: "Abhängige Aufgabenliste" },
  "list.kind.linked.hint": { es: "Reúne tareas de otras listas independientes que cumplan los requisitos que elijas.", ca: "Reuneix tasques d'altres llistes independents que compleixin els requisits que triïs.", en: "Gathers tasks from other independent lists that meet the requirements you choose.", de: "Sammelt Aufgaben aus anderen unabhängigen Listen, die deine Bedingungen erfüllen." },
  "list.kind.linked.short": { es: "dependiente", ca: "dependent", en: "dependent", de: "abhängig" },
  "list.tab.source": { es: "Origen", ca: "Origen", en: "Source", de: "Quelle" },
  "link.hint": { es: "Marca de qué listas vienen las tareas. Los parámetros de esta lista son todos los distintos que tengan esas listas, y con ellos configuras los requisitos, el aspecto y el orden. Las tareas se completan y se editan como en su lista.", ca: "Marca de quines llistes vénen les tasques. Els paràmetres d'aquesta llista són tots els diferents que tinguin aquestes llistes, i amb ells configures els requisits, l'aspecte i l'ordre. Les tasques es completen i s'editen com a la seva llista.", en: "Mark which lists the tasks come from. This list's parameters are all the different ones those lists have, and you use them to set the requirements, look and order. Tasks are completed and edited as in their own list.", de: "Markiere, aus welchen Listen die Aufgaben kommen. Die Parameter dieser Liste sind alle unterschiedlichen Parameter dieser Listen; damit stellst du Bedingungen, Darstellung und Reihenfolge ein. Aufgaben werden wie in ihrer Liste erledigt und bearbeitet." },
  "link.lists": { es: "Listas de origen", ca: "Llistes d'origen", en: "Source lists", de: "Quelllisten" },
  "link.filter": { es: "Requisitos", ca: "Requisits", en: "Requirements", de: "Bedingungen" },
  "link.filter.hint": { es: "Solo salen las tareas que cumplan los requisitos. Sin requisitos, salen todas.", ca: "Només surten les tasques que compleixin els requisits. Sense requisits, surten totes.", en: "Only tasks that meet the requirements are shown. With none, all tasks are shown.", de: "Es werden nur Aufgaben angezeigt, die die Bedingungen erfüllen. Ohne Bedingungen alle." },
  "link.empty": { es: "Elige en las opciones de qué listas salen las tareas.", ca: "Tria a les opcions de quines llistes surten les tasques.", en: "Choose in the options which lists the tasks come from.", de: "Wähle in den Optionen, aus welchen Listen die Aufgaben kommen." },
  "list.tab.highlight": { es: "Resaltado", ca: "Ressaltat", en: "Highlight", de: "Markierung" },
  "list.highlight.hint": { es: "Las tareas que cumplan las condiciones se resaltan con el color que elijas. Sin condiciones, no se resalta ninguna.", ca: "Les tasques que compleixin les condicions es ressalten amb el color que triïs. Sense condicions, no es ressalta cap.", en: "Tasks that meet the conditions are highlighted in the colour you choose. With no conditions, nothing is highlighted.", de: "Aufgaben, die die Bedingungen erfüllen, werden in der gewählten Farbe hervorgehoben. Ohne Bedingungen wird nichts hervorgehoben." },
  "hl.add": { es: "Añadir condición", ca: "Afegeix una condició", en: "Add condition", de: "Bedingung hinzufügen" },
  "hl.remove": { es: "Quitar condición", ca: "Treu la condició", en: "Remove condition", de: "Bedingung entfernen" },
  "hl.param": { es: "Parámetro", ca: "Paràmetre", en: "Parameter", de: "Parameter" },
  "hl.op": { es: "Condición", ca: "Condició", en: "Condition", de: "Bedingung" },
  "hl.value": { es: "Valor", ca: "Valor", en: "Value", de: "Wert" },
  "hl.missing": { es: "Parámetro eliminado de la lista", ca: "Paràmetre eliminat de la llista", en: "Parameter removed from the list", de: "Parameter aus der Liste entfernt" },
  "hl.match.label": { es: "Se resalta cuando se cumple", ca: "Es ressalta quan es compleix", en: "Highlight when", de: "Hervorheben, wenn erfüllt" },
  "hl.match.all": { es: "Todas las condiciones", ca: "Totes les condicions", en: "All conditions", de: "Alle Bedingungen" },
  "hl.match.any": { es: "Alguna condición", ca: "Alguna condició", en: "Any condition", de: "Eine der Bedingungen" },
  "hl.color": { es: "Color del resaltado", ca: "Color del ressaltat", en: "Highlight colour", de: "Farbe der Hervorhebung" },
  "hl.color.auto": { es: "Automático (el del tema)", ca: "Automàtic (el del tema)", en: "Automatic (theme colour)", de: "Automatisch (Themenfarbe)" },
  "hl.blink": { es: "Que parpadee", ca: "Fes que pampalluguegi", en: "Make it blink", de: "Blinken lassen" },
  "hl.op.overdue": { es: "Está vencida", ca: "Està vençuda", en: "Is overdue", de: "Ist überfällig" },
  "hl.op.today": { es: "Es hoy", ca: "És avui", en: "Is today", de: "Ist heute" },
  "hl.op.inDays": { es: "Es dentro de … días (1 = mañana)", ca: "És d'aquí a … dies (1 = demà)", en: "Is in … days (1 = tomorrow)", de: "Ist in … Tagen (1 = morgen)" },
  "hl.op.withinDays": { es: "Es en los próximos … días", ca: "És en els propers … dies", en: "Is within the next … days", de: "Ist in den nächsten … Tagen" },
  "hl.op.empty": { es: "Está vacío", ca: "Està buit", en: "Is empty", de: "Ist leer" },
  "hl.op.notEmpty": { es: "Tiene valor", ca: "Té valor", en: "Has a value", de: "Hat einen Wert" },
  "hl.op.is": { es: "Es", ca: "És", en: "Is", de: "Ist" },
  "hl.op.isNot": { es: "No es", ca: "No és", en: "Is not", de: "Ist nicht" },
  "hl.op.contains": { es: "Contiene", ca: "Conté", en: "Contains", de: "Enthält" },
  "hl.op.gt": { es: "Es mayor que", ca: "És més gran que", en: "Is greater than", de: "Ist größer als" },
  "hl.op.lt": { es: "Es menor que", ca: "És més petit que", en: "Is less than", de: "Ist kleiner als" },
  "hl.op.eq": { es: "Es igual a", ca: "És igual a", en: "Equals", de: "Ist gleich" },
  "hl.op.checked": { es: "Está marcado", ca: "Està marcat", en: "Is checked", de: "Ist angekreuzt" },
  "hl.op.unchecked": { es: "No está marcado", ca: "No està marcat", en: "Is not checked", de: "Ist nicht angekreuzt" },
  "hl.date.before": { es: "La fecha es anterior a hoy", ca: "La data és anterior a avui", en: "Date is before today", de: "Datum liegt vor heute" },
  "hl.date.beforeOrToday": { es: "La fecha es anterior o es hoy", ca: "La data és anterior o és avui", en: "Date is before today or today", de: "Datum liegt vor heute oder ist heute" },
  "hl.date.today": { es: "La fecha es hoy", ca: "La data és avui", en: "Date is today", de: "Datum ist heute" },
  "hl.date.afterOrToday": { es: "La fecha es posterior o es hoy", ca: "La data és posterior o és avui", en: "Date is today or after", de: "Datum ist heute oder später" },
  "hl.date.after": { es: "La fecha es posterior a hoy", ca: "La data és posterior a avui", en: "Date is after today", de: "Datum liegt nach heute" },
  "hl.date.daysAgo": { es: "La fecha es hace … días (1 = ayer)", ca: "La data és fa … dies (1 = ahir)", en: "Date is … days ago (1 = yesterday)", de: "Datum liegt … Tage zurück (1 = gestern)" },
  "hl.date.inDays": { es: "La fecha es de aquí a … días (1 = mañana)", ca: "La data és d'aquí a … dies (1 = demà)", en: "Date is in … days (1 = tomorrow)", de: "Datum liegt in … Tagen (1 = morgen)" },
  "hl.date.daysAgoOrMore": { es: "La fecha es hace … días y atrás", ca: "La data és fa … dies i enrere", en: "Date is … days ago or earlier", de: "Datum liegt … Tage oder länger zurück" },
  "hl.date.inDaysOrMore": { es: "La fecha es de aquí a … días y adelante", ca: "La data és d'aquí a … dies i endavant", en: "Date is in … days or later", de: "Datum liegt in … Tagen oder später" },
  "hl.date.empty": { es: "La fecha está vacía", ca: "La data està buida", en: "Date is empty", de: "Datum ist leer" },
  "hl.date.notEmpty": { es: "La fecha no está vacía", ca: "La data no està buida", en: "Date is not empty", de: "Datum ist nicht leer" },
  "param.suggest.hint": { es: "Parámetros de otras listas", ca: "Paràmetres d'altres llistes", en: "Parameters from other lists", de: "Parameter aus anderen Listen" },
  "list.move": { es: "Fijar la lista (clic) o moverla (arrastra o usa las flechas)", ca: "Fixa la llista (clic) o mou-la (arrossega o fes servir les fletxes)", en: "Pin list (click) or move it (drag or use the arrow keys)", de: "Liste fixieren (Klick) oder verschieben (ziehen oder Pfeiltasten)" },
  "list.unpin": { es: "Lista fijada (clic para soltarla)", ca: "Llista fixada (clic per deixar-la anar)", en: "List pinned (click to unpin)", de: "Liste fixiert (Klick zum Lösen)" },
  "list.open": { es: "Abrir la lista a pantalla completa", ca: "Obre la llista a pantalla completa", en: "Open list full screen", de: "Liste im Vollbild öffnen" },
  "list.back": { es: "Volver a las listas", ca: "Torna a les llistes", en: "Back to lists", de: "Zurück zu den Listen" },
  "task.delete": { es: "Eliminar tarea", ca: "Elimina la tasca", en: "Delete task", de: "Aufgabe löschen" },
  "task.delete.confirm": { es: "Pulsa otra vez para eliminar", ca: "Prem un altre cop per eliminar", en: "Press again to delete", de: "Zum Löschen erneut drücken" },
  "time.hour": { es: "Hora", ca: "Hora", en: "Hour", de: "Stunde" },
  "time.minute": { es: "Minutos", ca: "Minuts", en: "Minutes", de: "Minuten" },
  "rich.toolbar": { es: "Formato del texto", ca: "Format del text", en: "Text formatting", de: "Textformatierung" },
  "rich.bold": { es: "Negrita", ca: "Negreta", en: "Bold", de: "Fett" },
  "rich.italic": { es: "Cursiva", ca: "Cursiva", en: "Italic", de: "Kursiv" },
  "rich.strike": { es: "Tachado", ca: "Tallat", en: "Strikethrough", de: "Durchgestrichen" },
  "rich.ul": { es: "Lista con viñetas", ca: "Llista amb pics", en: "Bulleted list", de: "Aufzählung" },
  "rich.ol": { es: "Lista numerada", ca: "Llista numerada", en: "Numbered list", de: "Nummerierte Liste" },
  "list.params.hint": {
    es: "Solo afectan a esta lista. El título siempre está.",
    ca: "Només afecten aquesta llista. El títol sempre hi és.",
    en: "These only apply to this list. The title is always there.",
    de: "Gelten nur für diese Liste. Der Titel ist immer dabei.",
  },
  "list.layout.hint": {
    es: "Elige cómo se ve cada parámetro en la lista y en qué orden aparece.",
    ca: "Tria com es veu cada paràmetre a la llista i en quin ordre apareix.",
    en: "Choose how each parameter looks in the list and the order it appears in.",
    de: "Lege fest, wie jeder Parameter in der Liste aussieht und in welcher Reihenfolge er erscheint.",
  },
  "list.tasks.hint": {
    es: "Elige qué parámetros se ven en las tareas de los períodos, cómo y en qué orden. Mientras no lo cambies, el período muestra solo el nombre y, a pantalla completa, cada tarea conserva el aspecto de su lista.",
    ca: "Tria quins paràmetres es veuen a les tasques dels períodes, com i en quin ordre. Mentre no ho canviïs, el període mostra només el nom i, a pantalla completa, cada tasca conserva l'aspecte de la seva llista.",
    en: "Choose which parameters show in the tasks of periods, how, and in what order. Until you change it, a period shows only the name and, full screen, each task keeps its list's look.",
    de: "Lege fest, welche Parameter bei den Aufgaben eines Zeitraums erscheinen, wie und in welcher Reihenfolge. Solange du nichts änderst, zeigt der Zeitraum nur den Namen und im Vollbild behält jede Aufgabe das Aussehen ihrer Liste.",
  },
  "layout.style": { es: "Cómo se ve", ca: "Com es veu", en: "Appearance", de: "Darstellung" },
  "style.title": { es: "Título", ca: "Títol", en: "Title", de: "Titel" },
  "style.description": { es: "Descripción", ca: "Descripció", en: "Description", de: "Beschreibung" },
  "style.meta": { es: "Dato", ca: "Dada", en: "Detail", de: "Detail" },
  "style.tag": { es: "Etiqueta", ca: "Etiqueta", en: "Tag", de: "Etikett" },
  "style.badge": { es: "Etiqueta de color", ca: "Etiqueta de color", en: "Color tag", de: "Farbetikett" },
  "style.hidden": { es: "Oculto", ca: "Amagat", en: "Hidden", de: "Ausgeblendet" },
  "layout.color": { es: "Color", ca: "Color", en: "Color", de: "Farbe" },
  "layout.color.custom": { es: "Elegir otro color", ca: "Tria un altre color", en: "Pick another color", de: "Andere Farbe wählen" },
  "layout.up": { es: "Mover arriba", ca: "Mou amunt", en: "Move up", de: "Nach oben" },
  "layout.down": { es: "Mover abajo", ca: "Mou avall", en: "Move down", de: "Nach unten" },
  "param.edit": { es: "Editar parámetro", ca: "Edita el paràmetre", en: "Edit parameter", de: "Parameter bearbeiten" },

  "option.add": { es: "Añadir opción", ca: "Afegeix una opció", en: "Add option", de: "Option hinzufügen" },
  "option.label": { es: "Nombre de la opción", ca: "Nom de l'opció", en: "Option name", de: "Name der Option" },
  "option.placeholder": { es: "Opción", ca: "Opció", en: "Option", de: "Option" },
  "option.up": { es: "Subir opción", ca: "Puja l'opció", en: "Move option up", de: "Option nach oben" },
  "option.remove": { es: "Quitar opción", ca: "Treu l'opció", en: "Remove option", de: "Option entfernen" },

  /* Orden por lista de procedencia, requisitos en grupos y parámetro referente */
  "sort.source.order": { es: "Lista de origen (orden de las listas)", ca: "Llista d'origen (ordre de les llistes)", en: "Source list (order of the lists)", de: "Quellliste (Reihenfolge der Listen)" },
  "sort.source.name": { es: "Lista de origen (por nombre)", ca: "Llista d'origen (per nom)", en: "Source list (by name)", de: "Quellliste (nach Name)" },
  "dir.order.asc": { es: "Como en el menú", ca: "Com al menú", en: "As in the menu", de: "Wie im Menü" },
  "dir.order.desc": { es: "Al revés", ca: "Al revés", en: "Reversed", de: "Umgekehrt" },
  "dir.order.custom": { es: "Personalizado", ca: "Personalitzat", en: "Custom", de: "Benutzerdefiniert" },
  "order.move": { es: "Mover (arrastra o usa las flechas)", ca: "Mou (arrossega o fes servir les fletxes)", en: "Move (drag or use the arrow keys)", de: "Verschieben (ziehen oder Pfeiltasten)" },
  "req.all": { es: "Todas las condiciones (Y)", ca: "Totes les condicions (I)", en: "All conditions (AND)", de: "Alle Bedingungen (UND)" },
  "req.any": { es: "Alguna condición (O)", ca: "Alguna condició (O)", en: "Any condition (OR)", de: "Eine der Bedingungen (ODER)" },
  "req.within.label": { es: "En este grupo se cumplen", ca: "En aquest grup es compleixen", en: "In this group, meet", de: "In dieser Gruppe erfüllt" },
  "req.between.label": { es: "Entre grupos se cumplen", ca: "Entre grups es compleixen", en: "Between groups, meet", de: "Zwischen Gruppen erfüllt" },
  "req.between.all": { es: "Todos los grupos (Y)", ca: "Tots els grups (I)", en: "All groups (AND)", de: "Alle Gruppen (UND)" },
  "req.between.any": { es: "Algún grupo (O)", ca: "Algun grup (O)", en: "Any group (OR)", de: "Eine der Gruppen (ODER)" },
  "req.addGroup": { es: "Añadir grupo", ca: "Afegeix un grup", en: "Add group", de: "Gruppe hinzufügen" },
  "req.group": { es: "Grupo {n}", ca: "Grup {n}", en: "Group {n}", de: "Gruppe {n}" },
  "req.group.remove": { es: "Quitar grupo", ca: "Treu el grup", en: "Remove group", de: "Gruppe entfernen" },
  "link.match.label": { es: "Salen las tareas que cumplan", ca: "Surten les tasques que compleixin", en: "Show tasks that meet", de: "Aufgaben anzeigen, die erfüllen" },
  "ref.label": { es: "Parámetro referente", ca: "Paràmetre referent", en: "Reference parameter", de: "Referenzparameter" },
  "ref.hint": { es: "Es el que escribes en el recuadro de la lista y el que da nombre a cada tarea. Puede ser cualquier parámetro de texto.", ca: "És el que escrius al requadre de la llista i el que dona nom a cada tasca. Pot ser qualsevol paràmetre de text.", en: "It is what you type in the list box and what names each task. It can be any text parameter.", de: "Das ist, was du in das Feld der Liste schreibst und was jede Aufgabe benennt. Es kann jeder Textparameter sein." },
  "param.refBadge": { es: "referente", ca: "referent", en: "reference", de: "Referenz" },

  /* Copia de seguridad: exportar e importar */
  "data.heading": { es: "Copia de seguridad", ca: "Còpia de seguretat", en: "Backup", de: "Sicherung" },
  "data.hint": {
    es: "Guarda todas las tareas, listas y ajustes en un archivo, o recupéralos desde uno en este u otro navegador o dispositivo.",
    ca: "Desa totes les tasques, llistes i ajustos en un fitxer, o recupera'ls des d'un en aquest o un altre navegador o dispositiu.",
    en: "Save all your tasks, lists and settings to a file, or restore them from one in this or another browser or device.",
    de: "Speichere alle Aufgaben, Listen und Einstellungen in einer Datei oder stelle sie aus einer Datei in diesem oder einem anderen Browser oder Gerät wieder her.",
  },
  "data.export": { es: "Exportar", ca: "Exporta", en: "Export", de: "Exportieren" },
  "data.import": { es: "Importar", ca: "Importa", en: "Import", de: "Importieren" },
  "data.exported": { es: "Archivo descargado.", ca: "Fitxer descarregat.", en: "File downloaded.", de: "Datei heruntergeladen." },
  "data.import.confirm": {
    es: "Se importarán {lists} listas y {tasks} tareas. Esto sustituye todo lo que hay ahora en este dispositivo (se guarda antes una copia y puedes deshacerlo con Ctrl+Z).",
    ca: "S'importaran {lists} llistes i {tasks} tasques. Això substitueix tot el que hi ha ara en aquest dispositiu (abans es desa una còpia i ho pots desfer amb Ctrl+Z).",
    en: "{lists} lists and {tasks} tasks will be imported. This replaces everything on this device now (a copy is saved first and you can undo it with Ctrl+Z).",
    de: "Es werden {lists} Listen und {tasks} Aufgaben importiert. Das ersetzt alles, was jetzt auf diesem Gerät ist (vorher wird eine Kopie gespeichert, und du kannst es mit Strg+Z rückgängig machen).",
  },
  "data.import.apply": { es: "Sustituir e importar", ca: "Substitueix i importa", en: "Replace and import", de: "Ersetzen und importieren" },
  "data.import.error": { es: "Este archivo no es una copia de seguridad de Flucti.", ca: "Aquest fitxer no és una còpia de seguretat de Flucti.", en: "This file is not a Flucti backup.", de: "Diese Datei ist keine Flucti-Sicherung." },
  "data.import.done": { es: "Datos importados.", ca: "Dades importades.", en: "Data imported.", de: "Daten importiert." },

  // --- Existentes ---
  "settings.about": {
    es: "Acerca de",
    ca: "Quant a",
    en: "About",
    de: "Über Flucti"
  },
  "about.title": {
    es: "Flucti",
    ca: "Flucti",
    en: "Flucti",
    de: "Flucti"
  },
  "about.description": {
    es: "Gestor de tareas minimalista, limpio y ordenado que adapta su aspecto al cielo real de tu ubicación.",
    ca: "Gestor de tasques minimalista, net i endreçat que adapta el seu aspecte al cel real de la teva ubicació.",
    en: "A minimalist, clean, and orderly task manager that adapts its look to the real sky at your location.",
    de: "Ein minimalistischer, sauberer und aufgeräumter Aufgabenmanager, der sein Aussehen an den echten Himmel an deinem Standort anpasst."
  },
  "about.whatIs.title": {
    es: "Qué es Flucti",
    ca: "Què és Flucti",
    en: "What Flucti is",
    de: "Was Flucti ist"
  },
  "about.whatIs.text": {
    es: "La pantalla de inicio muestra la hora con segundos, un saludo y la fecha sobre un fondo vivo que cambia con la hora, la época del año y el tiempo atmosférico. Al deslizar hacia abajo aparecen tus listas de tareas.",
    ca: "La pantalla d'inici mostra l'hora amb segons, una salutació i la data sobre un fons viu que canvia amb l'hora, l'època de l'any i el temps atmosfèric. En lliscar cap avall apareixen les teves llistes de tasques.",
    en: "The home screen shows the time with seconds, a greeting, and the date over a live background that changes with the time of day, season, and weather. Swipe down to reveal your task lists.",
    de: "Der Startbildschirm zeigt die Uhrzeit mit Sekunden, eine Begrüßung und das Datum vor einem lebendigen Hintergrund, der sich mit Tageszeit, Jahreszeit und Wetter verändert. Wische nach unten, um deine Aufgabenlisten zu öffnen."
  },
  "about.features.title": {
    es: "Qué hace",
    ca: "Què fa",
    en: "Features",
    de: "Funktionen"
  },
  "about.features.text": {
    es: "Organiza tareas únicas y recurrentes en listas personalizables, con orden inteligente por vencimiento y energía, parámetros a medida y cuatro idiomas.",
    ca: "Organitza tasques úniques i recurrents en llistes personalitzables, amb ordre intel·ligent per venciment i energia, paràmetres a mida i quatre idiomes.",
    en: "Organize one-off and recurring tasks in customizable lists, with smart sorting by due date and energy, custom parameters, and four languages.",
    de: "Organisiere einmalige und wiederkehrende Aufgaben in anpassbaren Listen – mit intelligenter Sortierung nach Fälligkeit und Energie, eigenen Parametern und vier Sprachen."
  },
  "about.future.title": {
    es: "En evolución",
    ca: "En evolució",
    en: "What's next",
    de: "Ausblick"
  },
  "about.future.text": {
    es: "Flucti crece manteniendo su esencia ligera y sin dependencias externas, cuidando cada detalle visual y protegiendo siempre tus datos locales.",
    ca: "Flucti creix mantenint la seva essència lleugera i sense dependències externes, cuidant cada detall visual i protegint sempre les teves dades locals.",
    en: "Flucti continues to grow while staying lightweight and free of external dependencies, refining every visual detail and always keeping your local data safe.",
    de: "Flucti entwickelt sich weiter und bleibt dabei leichtgewichtig und frei von externen Abhängigkeiten – mit Liebe zum visuellen Detail und vollem Schutz deiner lokalen Daten."
  },

  // --- Nuevos ---
  "about.badge": {
    es: "100 % en tu navegador · Sin cuentas",
    ca: "100 % al teu navegador · Sense comptes",
    en: "100% in your browser · No accounts",
    de: "100 % in deinem Browser · Ohne Konten"
  },
  "about.storage.text": {
    es: "No hay servidor ni registro: todas tus tareas se guardan en localStorage dentro de este dispositivo y navegador.",
    ca: "No hi ha servidor ni registre: totes les teves tasques es desen a localStorage dins d'aquest dispositiu i navegador.",
    en: "No server or sign-up required: all your tasks are stored in localStorage on this device and browser.",
    de: "Kein Server und keine Anmeldung: Alle deine Aufgaben werden im localStorage auf diesem Gerät und Browser gespeichert."
  },
  "about.features.sky.title": {
    es: "Cielo dinámico",
    ca: "Cel dinàmic",
    en: "Dynamic sky",
    de: "Dynamischer Himmel"
  },
  "about.features.sky.desc": {
    es: "Sigue la posición real del sol (hora azul, hora dorada, día y noche) y el clima: sol, nubes, lluvia, nieve, tormenta y niebla.",
    ca: "Segueix la posició real del sol (hora blava, hora daurada, dia i nit) i el clima: sol, núvols, pluja, neu, tempesta i boira.",
    en: "Follows the sun's real position (blue hour, golden hour, day, and night) and local weather: sun, clouds, rain, snow, storm, and fog.",
    de: "Folgt dem echten Sonnenstand (blaue Stunde, goldene Stunde, Tag und Nacht) sowie dem Wetter: Sonne, Wolken, Regen, Schnee, Gewitter und Nebel."
  },
  "about.features.lists.title": {
    es: "Listas a tu medida",
    ca: "Llistes a la teva mida",
    en: "Tailored lists",
    de: "Individuelle Listen"
  },
  "about.features.lists.desc": {
    es: "Crea, oculta, renombra o elimina listas. Cada una tiene su propio orden y decide si muestra las tareas completadas.",
    ca: "Crea, oculta, reanomena o elimina llistes. Cadascuna té el seu propi ordre i decideix si mostra les tasques completades.",
    en: "Create, hide, rename, or delete lists. Each list keeps its own sort order and chooses whether to show completed tasks.",
    de: "Erstelle, verberge, benenne um oder lösche Listen. Jede Liste hat ihre eigene Sortierung und entscheidet, ob erledigte Aufgaben angezeigt werden."
  },
  "about.features.tasks.title": {
    es: "Tareas únicas y recurrentes",
    ca: "Tasques úniques i recurrents",
    en: "One-off & recurring tasks",
    de: "Einmalige & wiederkehrende Aufgaben"
  },
  "about.features.tasks.desc": {
    es: "Añade vencimiento, planificación y nivel de energía. Las que vencen mañana se resaltan y las recurrentes avanzan solas al completarlas.",
    ca: "Afegeix venciment, planificació i nivell d'energia. Les que vencen demà es ressalten i les recurrents avancen soles en completar-les.",
    en: "Add due dates, planned dates, and energy levels. Tasks due tomorrow are highlighted, and recurring ones advance automatically when completed.",
    de: "Füge Fälligkeit, Planung und Energielevel hinzu. Morgen fällige Aufgaben werden hervorgehoben und wiederkehrende springen beim Abhaken weiter."
  },
  "about.features.params.title": {
    es: "Parámetros flexibles",
    ca: "Paràmetres flexibles",
    en: "Flexible parameters",
    de: "Flexible Parameter"
  },
  "about.features.params.desc": {
    es: "Configura campos obligatorios u opcionales y crea los tuyos propios (texto, número, fecha, lista o sí/no) sin perder datos al quitarlos.",
    ca: "Configura camps obligatoris o opcionals i crea els teus propis (text, número, data, llista o sí/no) sense perdre dades en treure'ls.",
    en: "Set required or optional fields and create your own (text, number, date, dropdown, or yes/no) without losing data if removed.",
    de: "Lege Pflicht- oder optionale Felder fest und erstelle eigene (Text, Zahl, Datum, Auswahl oder Ja/Nein), ohne Daten beim Entfernen zu verlieren."
  },
  "about.features.i18n.title": {
    es: "Cuatro idiomas",
    ca: "Quatre idiomes",
    en: "Four languages",
    de: "Vier Sprachen"
  },
  "about.features.i18n.desc": {
    es: "Disponible en español, catalán, inglés y alemán, con todos los textos centralizados en languages.js.",
    ca: "Disponible en espanyol, català, anglès i alemany, amb tots els textos centralitzats a languages.js.",
    en: "Available in Spanish, Catalan, English, and German, with all strings centralized in languages.js.",
    de: "Verfügbar auf Spanisch, Katalanisch, Englisch und Deutsch – alle Texte sind zentral in languages.js abgelegt."
  },
  "about.features.backups.title": {
    es: "Copias de seguridad",
    ca: "Còpies de seguretat",
    en: "Automatic backups",
    de: "Automatische Sicherungen"
  },
  "about.features.backups.desc": {
    es: "Las actualizaciones nunca borran tus tareas: antes de migrar datos se guarda una copia íntegra en el navegador.",
    ca: "Les actualitzacions mai esborren les teves tasques: abans de migrar dades es desa una còpia íntegra al navegador.",
    en: "Updates never erase your tasks: a full backup is saved in your browser before any data migration.",
    de: "Updates löschen niemals deine Aufgaben: Vor jeder Datenmigration wird eine vollständige Sicherung im Browser gespeichert."
  },
  "about.changelog.title": {
    es: "Registro de cambios",
    ca: "Registre de canvis",
    en: "Change log",
    de: "Änderungsprotokoll"
  },
  "about.changelog.subtitle": {
    es: "Registro de todas las versiones de Flucti",
    ca: "Registre de totes les versions de Flucti",
    en: "Complete changelog for all Flucti versions",
    de: "Vollständiges Änderungsprotokoll für alle Flucti-Versionen"
  },

  "list.kind.schedule": { es: "Horario", ca: "Horari", en: "Schedule", de: "Zeitplan" },
  "list.kind.schedule.hint": { es: "Un calendario por días y horas donde colocar períodos y tareas.", ca: "Un calendari per dies i hores on col·locar períodes i tasques.", en: "A calendar by days and hours where you place periods and tasks.", de: "Ein Kalender nach Tagen und Stunden für Zeiträume und Aufgaben." },
  "list.kind.schedule.short": { es: "horario", ca: "horari", en: "schedule", de: "Zeitplan" },
  "sched.new.placeholder": { es: "Nuevo horario", ca: "Nou horari", en: "New schedule", de: "Neuer Zeitplan" },
  "sched.default": { es: "Horario", ca: "Horari", en: "Schedule", de: "Zeitplan" },
  "sched.new": { es: "Nuevo horario", ca: "Nou horari", en: "New schedule", de: "Neuer Zeitplan" },
  "sched.add": { es: "Añadir a un horario", ca: "Afegeix a un horari", en: "Add to a schedule", de: "Zu einem Zeitplan hinzufügen" },
  "sched.placing": { es: "Toca un período para añadir «{name}»", ca: "Toca un període per afegir-hi «{name}»", en: "Tap a period to add “{name}”", de: "Tippe auf einen Zeitraum, um „{name}“ hinzuzufügen" },
  "sched.prev": { es: "Anterior", ca: "Anterior", en: "Previous", de: "Zurück" },
  "sched.next": { es: "Siguiente", ca: "Següent", en: "Next", de: "Weiter" },
  "sched.newEvent": { es: "Nuevo período", ca: "Nou període", en: "New period", de: "Neuer Zeitraum" },
  "sched.days.label": { es: "Días que se ven en el menú", ca: "Dies que es veuen al menú", en: "Days shown in the menu", de: "Angezeigte Tage im Menü" },
  "sched.days.fullLabel": { es: "Días que se ven ampliado", ca: "Dies que es veuen ampliat", en: "Days shown when expanded", de: "Angezeigte Tage in der Vollansicht" },
  "sched.step.label": { es: "La flecha simple mueve", ca: "La fletxa simple mou", en: "The single arrow moves", de: "Der einfache Pfeil verschiebt um" },
  "sched.bigStep.label": { es: "La doble flecha mueve", ca: "La doble fletxa mou", en: "The double arrow moves", de: "Der Doppelpfeil verschiebt um" },
  "sched.bigPrev": { es: "Salto anterior", ca: "Salt anterior", en: "Jump back", de: "Weit zurück" },
  "sched.bigNext": { es: "Salto siguiente", ca: "Salt següent", en: "Jump forward", de: "Weit vor" },
  "event.tasks.toggle": { es: "Mostrar u ocultar las tareas", ca: "Mostra o amaga les tasques", en: "Show or hide tasks", de: "Aufgaben ein- oder ausblenden" },
  "sched.days.one": { es: "1 día", ca: "1 dia", en: "1 day", de: "1 Tag" },
  "sched.days.other": { es: "{count} días", ca: "{count} dies", en: "{count} days", de: "{count} Tage" },
  "param.period": { es: "Período", ca: "Període", en: "Period", de: "Zeitraum" },
  "param.color": { es: "Color", ca: "Color", en: "Color", de: "Farbe" },
  "type.period": { es: "Inicio y final", ca: "Inici i final", en: "Start and end", de: "Beginn und Ende" },
  "type.color": { es: "Color", ca: "Color", en: "Color", de: "Farbe" },
  "event.dialog.new": { es: "Nuevo período", ca: "Nou període", en: "New period", de: "Neuer Zeitraum" },
  "event.kind.label": { es: "Tipo", ca: "Tipus", en: "Type", de: "Art" },
  "event.kind.period": { es: "Período", ca: "Període", en: "Period", de: "Zeitraum" },
  "event.kind.timer": { es: "Temporizador", ca: "Temporitzador", en: "Timer", de: "Timer" },
  "confirm.edit.recurring": { es: "Este período se repite. ¿Qué quieres cambiar?", ca: "Aquest període es repeteix. Què vols canviar?", en: "This period repeats. What do you want to change?", de: "Dieser Zeitraum wiederholt sich. Was möchtest du ändern?" },
  "timer.duration": { es: "Duración", ca: "Durada", en: "Duration", de: "Dauer" },
  "timer.h": { es: "Horas", ca: "Hores", en: "Hours", de: "Stunden" },
  "timer.m": { es: "Minutos", ca: "Minuts", en: "Minutes", de: "Minuten" },
  "timer.s": { es: "Segundos", ca: "Segons", en: "Seconds", de: "Sekunden" },
  "timer.unit.h": { es: "h", ca: "h", en: "h", de: "Std" },
  "timer.unit.m": { es: "min", ca: "min", en: "min", de: "Min" },
  "timer.unit.s": { es: "s", ca: "s", en: "s", de: "Sek" },
  "timer.strict": { es: "Sin pausa: hay que hacerlo seguido", ca: "Sense pausa: s'ha de fer seguit", en: "No pause: it has to run straight through", de: "Ohne Pause: am Stück durchlaufen" },
  "timer.strict.note": { es: "Este temporizador no se puede parar.", ca: "Aquest temporitzador no es pot aturar.", en: "This timer can't be paused.", de: "Dieser Timer kann nicht angehalten werden." },
  "timer.error": { es: "Pon una duración mayor que cero.", ca: "Posa una durada més gran que zero.", en: "Set a duration longer than zero.", de: "Lege eine Dauer größer als null fest." },
  "timer.start": { es: "Iniciar", ca: "Inicia", en: "Start", de: "Starten" },
  "timer.pause": { es: "Parar", ca: "Atura", en: "Pause", de: "Anhalten" },
  "timer.resume": { es: "Continuar", ca: "Continua", en: "Resume", de: "Fortsetzen" },
  "timer.restart": { es: "Volver a empezar", ca: "Torna a començar", en: "Start over", de: "Neu starten" },
  "timer.cancel": { es: "Cancelar temporizador", ca: "Cancel·la el temporitzador", en: "Cancel timer", de: "Timer abbrechen" },
  "timer.cancel.title": { es: "¿Cancelar el temporizador? Se pierde el tiempo hecho.", ca: "Cancel·lar el temporitzador? Es perd el temps fet.", en: "Cancel the timer? The time done is lost.", de: "Timer abbrechen? Die bereits gelaufene Zeit geht verloren." },
  "timer.done": { es: "Terminado", ca: "Acabat", en: "Finished", de: "Beendet" },
  "timer.prev": { es: "Temporizador anterior", ca: "Temporitzador anterior", en: "Previous timer", de: "Vorheriger Timer" },
  "settings.general": { es: "General", ca: "General", en: "General", de: "Allgemein" },
  "general.bg.label": { es: "Color de fondo de la aplicación", ca: "Color de fons de l'aplicació", en: "App background color", de: "Hintergrundfarbe der App" },
  "general.bg.sun": { es: "Seguir el sol", ca: "Seguir el sol", en: "Follow the sun", de: "Der Sonne folgen" },
  "general.bg.sky": { es: "Seguir el cielo", ca: "Seguir el cel", en: "Follow the sky", de: "Dem Himmel folgen" },
  "general.bg.white": { es: "Blanco", ca: "Blanc", en: "White", de: "Weiß" },
  "general.bg.black": { es: "Negro", ca: "Negre", en: "Black", de: "Schwarz" },
  "general.bg.hint": { es: "El sol cambia el color según su posición (hora azul, hora dorada, día y noche); el cielo suma además el tiempo atmosférico, como hasta ahora.", ca: "El sol canvia el color segons la seva posició (hora blava, hora daurada, dia i nit); el cel hi suma el temps atmosfèric, com fins ara.", en: "The sun changes the color with its position (blue hour, golden hour, day, and night); the sky also adds the weather, as before.", de: "Die Sonne ändert die Farbe je nach Stand (blaue Stunde, goldene Stunde, Tag und Nacht); der Himmel bezieht zusätzlich das Wetter ein, wie bisher." },
  "list.hidden.chips": { es: "Listas ocultas", ca: "Llistes amagades", en: "Hidden lists", de: "Ausgeblendete Listen" },
  "list.hidden.open": { es: "Abrir la lista oculta", ca: "Obre la llista amagada", en: "Open the hidden list", de: "Ausgeblendete Liste öffnen" },
  "general.auto.label": { es: "Copia de seguridad automática", ca: "Còpia de seguretat automàtica", en: "Automatic backup", de: "Automatische Sicherung" },
  "general.auto.enable": { es: "Guardar una copia automática en un archivo", ca: "Desa una còpia automàtica en un fitxer", en: "Save an automatic copy to a file", de: "Automatisch eine Kopie in einer Datei speichern" },
  "general.auto.every": { es: "Cada", ca: "Cada", en: "Every", de: "Alle" },
  "general.unit.minute.one": { es: "minuto", ca: "minut", en: "minute", de: "Minute" },
  "general.unit.minute.other": { es: "minutos", ca: "minuts", en: "minutes", de: "Minuten" },
  "general.unit.hour.one": { es: "hora", ca: "hora", en: "hour", de: "Stunde" },
  "general.unit.hour.other": { es: "horas", ca: "hores", en: "hours", de: "Stunden" },
  "general.unit.day.one": { es: "día", ca: "dia", en: "day", de: "Tag" },
  "general.unit.day.other": { es: "días", ca: "dies", en: "days", de: "Tage" },
  "general.auto.file": { es: "Archivo", ca: "Fitxer", en: "File", de: "Datei" },
  "general.auto.none": { es: "Ningún archivo elegido", ca: "Cap fitxer triat", en: "No file chosen", de: "Keine Datei gewählt" },
  "general.auto.choose": { es: "Elegir archivo", ca: "Tria el fitxer", en: "Choose file", de: "Datei wählen" },
  "general.auto.now": { es: "Copiar ahora", ca: "Copia ara", en: "Back up now", de: "Jetzt sichern" },
  "general.auto.resume": { es: "Reactivar la copia", ca: "Reactiva la còpia", en: "Resume backups", de: "Sicherung reaktivieren" },
  "general.auto.last": { es: "Última copia: {date}", ca: "Darrera còpia: {date}", en: "Last backup: {date}", de: "Letzte Sicherung: {date}" },
  "general.auto.never": { es: "todavía no hay ninguna copia", ca: "encara no hi ha cap còpia", en: "no backup yet", de: "noch keine Sicherung" },
  "general.auto.permission": { es: "Falta permiso para escribir en el archivo: pulsa «Reactivar la copia».", ca: "Falta permís per escriure al fitxer: prem «Reactiva la còpia».", en: "Permission to write to the file is missing: press “Resume backups”.", de: "Es fehlt die Berechtigung zum Schreiben in die Datei: „Sicherung reaktivieren“ drücken." },
  "general.auto.error": { es: "No se pudo escribir en el archivo.", ca: "No s'ha pogut escriure al fitxer.", en: "Couldn't write to the file.", de: "In die Datei konnte nicht geschrieben werden." },
  "general.auto.hint": { es: "El archivo se va actualizando solo: es siempre el mismo, no se crean archivos nuevos. Solo funciona en navegadores basados en Chromium (Chrome, Edge…) y, al abrir Flucti, el navegador puede volver a pedir permiso.", ca: "El fitxer s'actualitza sol: és sempre el mateix, no es creen fitxers nous. Només funciona en navegadors basats en Chromium (Chrome, Edge…) i, en obrir Flucti, el navegador pot tornar a demanar permís.", en: "The file updates by itself: it is always the same one, no new files are created. It only works in Chromium-based browsers (Chrome, Edge…) and, when you open Flucti, the browser may ask for permission again.", de: "Die Datei wird automatisch aktualisiert: Es ist immer dieselbe, es entstehen keine neuen Dateien. Das funktioniert nur in Chromium-Browsern (Chrome, Edge …), und beim Öffnen von Flucti fragt der Browser eventuell erneut nach der Berechtigung." },
  "general.auto.unsupported": { es: "Tu navegador no permite actualizar un archivo desde la página (hace falta uno basado en Chromium, como Chrome o Edge, en un ordenador). Mientras tanto puedes usar Exportar en Ajustes.", ca: "El teu navegador no permet actualitzar un fitxer des de la pàgina (en cal un basat en Chromium, com Chrome o Edge, en un ordinador). Mentrestant pots fer servir Exportar a Ajustos.", en: "Your browser can't update a file from the page (it needs a Chromium-based one, like Chrome or Edge, on a computer). Meanwhile you can use Export in Settings.", de: "Dein Browser kann keine Datei von der Seite aus aktualisieren (nötig ist ein Chromium-Browser wie Chrome oder Edge auf einem Computer). Bis dahin kannst du Exportieren in den Einstellungen nutzen." },
  "news.title": { es: "Flucti se ha actualizado", ca: "Flucti s'ha actualitzat", en: "Flucti has been updated", de: "Flucti wurde aktualisiert" },
  "news.close": { es: "Entendido", ca: "Entesos", en: "Got it", de: "Verstanden" },
  "general.pip.label": { es: "Dónde se ven los temporizadores al salir de Flucti", ca: "On es veuen els temporitzadors en sortir de Flucti", en: "Where timers show when you leave Flucti", de: "Wo Timer angezeigt werden, wenn du Flucti verlässt" },
  "general.pip.v": { es: "Arriba o abajo", ca: "A dalt o a baix", en: "Top or bottom", de: "Oben oder unten" },
  "general.pip.h": { es: "Izquierda, centro o derecha", ca: "Esquerra, centre o dreta", en: "Left, center or right", de: "Links, Mitte oder rechts" },
  "general.top": { es: "Arriba", ca: "A dalt", en: "Top", de: "Oben" },
  "general.bottom": { es: "Abajo", ca: "A baix", en: "Bottom", de: "Unten" },
  "general.left": { es: "Izquierda", ca: "Esquerra", en: "Left", de: "Links" },
  "general.center": { es: "Centro", ca: "Centre", en: "Center", de: "Mitte" },
  "general.right": { es: "Derecha", ca: "Dreta", en: "Right", de: "Rechts" },
  "general.pip.hint": { es: "Un temporizador se puede mantener a la vista en una ventana flotante que queda por encima de todo, para controlarlo desde fuera de Flucti. Aquí eliges en qué esquina o borde de la pantalla se coloca.", ca: "Un temporitzador es pot mantenir a la vista en una finestra flotant que queda per sobre de tot, per controlar-lo des de fora de Flucti. Aquí tries en quina cantonada o vora de la pantalla es col·loca.", en: "A timer can be kept in view in a floating window that stays on top of everything, so you can control it from outside Flucti. Here you choose which corner or edge of the screen it goes to.", de: "Ein Timer kann in einem schwebenden Fenster, das über allem bleibt, im Blick behalten werden, um ihn außerhalb von Flucti zu steuern. Hier wählst du, an welcher Ecke oder welchem Rand des Bildschirms es erscheint." },
  "general.pip.unsupported": { es: "Tu navegador no permite esta función (hace falta un navegador basado en Chromium, como Chrome o Edge, en un ordenador).", ca: "El teu navegador no permet aquesta funció (cal un navegador basat en Chromium, com Chrome o Edge, en un ordinador).", en: "Your browser doesn't support this (it needs a Chromium-based browser, like Chrome or Edge, on a computer).", de: "Dein Browser unterstützt diese Funktion nicht (nötig ist ein Chromium-Browser wie Chrome oder Edge auf einem Computer)." },
  "timer.pin": { es: "Mantener a la vista fuera de Flucti", ca: "Mantén a la vista fora de Flucti", en: "Keep in view outside Flucti", de: "Außerhalb von Flucti im Blick behalten" },
  "timer.unpin": { es: "Dejar de mantener a la vista", ca: "Deixa de mantenir a la vista", en: "Stop keeping in view", de: "Nicht mehr im Blick behalten" },
  "alarm.label": { es: "Alarma de los temporizadores", ca: "Alarma dels temporitzadors", en: "Timer alarm", de: "Timer-Alarm" },
  "alarm.default": { es: "Pip pip pip (predeterminada)", ca: "Pip pip pip (predeterminada)", en: "Beep beep beep (default)", de: "Piep piep piep (Standard)" },
  "alarm.none": { es: "Sin sonido", ca: "Sense so", en: "No sound", de: "Kein Ton" },
  "alarm.test": { es: "Probar", ca: "Prova", en: "Test", de: "Testen" },
  "alarm.load": { es: "Cargar alarma", ca: "Carrega una alarma", en: "Load alarm", de: "Alarm laden" },
  "alarm.remove": { es: "Quitar alarma", ca: "Treu l'alarma", en: "Remove alarm", de: "Alarm entfernen" },
  "alarm.hint": { es: "Las alarmas que cargues (archivos de audio de hasta 1 MB) son las mismas para todos los horarios. Se guardan solo en este navegador y no entran en la copia de seguridad.", ca: "Les alarmes que carreguis (fitxers d'àudio de fins a 1 MB) són les mateixes per a tots els horaris. Es desen només en aquest navegador i no entren a la còpia de seguretat.", en: "The alarms you load (audio files up to 1 MB) are shared by all schedules. They are stored only in this browser and are not part of the backup.", de: "Die geladenen Alarme (Audiodateien bis 1 MB) gelten für alle Zeitpläne. Sie werden nur in diesem Browser gespeichert und sind nicht Teil der Sicherung." },
  "beep.create": { es: "Crear pitidos", ca: "Crea pitidos", en: "Create beeps", de: "Pieptöne erstellen" },
  "beep.edit": { es: "Editar", ca: "Edita", en: "Edit", de: "Bearbeiten" },
  "beep.add": { es: "Añadir pitido", ca: "Afegeix un piulet", en: "Add beep", de: "Piepton hinzufügen" },
  "beep.save": { es: "Guardar alarma", ca: "Desa l'alarma", en: "Save alarm", de: "Alarm speichern" },
  "beep.cancel": { es: "Cancelar", ca: "Cancel·la", en: "Cancel", de: "Abbrechen" },
  "beep.name": { es: "Nombre de la alarma", ca: "Nom de l'alarma", en: "Alarm name", de: "Name des Alarms" },
  "beep.default.name": { es: "Pitidos", ca: "Piulets", en: "Beeps", de: "Pieptöne" },
  "beep.repeat": { es: "Repeticiones", ca: "Repeticions", en: "Repeats", de: "Wiederholungen" },
  "beep.remove": { es: "Quitar pitido", ca: "Treu el piulet", en: "Remove beep", de: "Piepton entfernen" },
  "beep.tone": { es: "Tono", ca: "To", en: "Tone", de: "Ton" },
  "beep.length": { es: "Duración", ca: "Durada", en: "Length", de: "Länge" },
  "beep.volume": { es: "Volumen", ca: "Volum", en: "Volume", de: "Lautstärke" },
  "beep.pause": { es: "Pausa", ca: "Pausa", en: "Pause", de: "Pause" },
  "beep.f.low": { es: "Grave", ca: "Greu", en: "Low", de: "Tief" },
  "beep.f.mid": { es: "Medio", ca: "Mitjà", en: "Mid", de: "Mittel" },
  "beep.f.high": { es: "Agudo", ca: "Agut", en: "High", de: "Hoch" },
  "beep.f.top": { es: "Muy agudo", ca: "Molt agut", en: "Very high", de: "Sehr hoch" },
  "beep.d.short": { es: "Corto", ca: "Curt", en: "Short", de: "Kurz" },
  "beep.d.medium": { es: "Medio", ca: "Mitjà", en: "Medium", de: "Mittel" },
  "beep.d.long": { es: "Largo", ca: "Llarg", en: "Long", de: "Lang" },
  "beep.v.soft": { es: "Flojo", ca: "Fluix", en: "Soft", de: "Leise" },
  "beep.v.normal": { es: "Normal", ca: "Normal", en: "Normal", de: "Normal" },
  "beep.v.loud": { es: "Fuerte", ca: "Fort", en: "Loud", de: "Laut" },
  "beep.gap.none": { es: "Seguido", ca: "Seguit", en: "Instant", de: "Direkt" },
  "beep.gap.short": { es: "Corta", ca: "Curta", en: "Short", de: "Kurz" },
  "beep.gap.normal": { es: "Normal", ca: "Normal", en: "Normal", de: "Normal" },
  "beep.gap.long": { es: "Larga", ca: "Llarga", en: "Long", de: "Lang" },
  "beep.error.name": { es: "Pon un nombre a la alarma.", ca: "Posa un nom a l'alarma.", en: "Give the alarm a name.", de: "Gib dem Alarm einen Namen." },
  "alarm.error.type": { es: "Elige un archivo de audio.", ca: "Tria un fitxer d'àudio.", en: "Choose an audio file.", de: "Wähle eine Audiodatei." },
  "alarm.error.size": { es: "El archivo es demasiado grande (máximo 1 MB).", ca: "El fitxer és massa gran (màxim 1 MB).", en: "The file is too large (1 MB maximum).", de: "Die Datei ist zu groß (maximal 1 MB)." },
  "alarm.error.save": { es: "No hay espacio para guardar la alarma.", ca: "No hi ha espai per desar l'alarma.", en: "There isn't room to save the alarm.", de: "Es ist kein Platz zum Speichern des Alarms." },
  "side.open": { es: "Abrir el menú de ahora", ca: "Obre el menú d'ara", en: "Open the now menu", de: "Jetzt-Menü öffnen" },
  "side.close": { es: "Cerrar el menú de ahora (arrastra su borde para cambiar la anchura)", ca: "Tanca el menú d'ara (arrossega'n la vora per canviar l'amplada)", en: "Close the now menu (drag its edge to change the width)", de: "Jetzt-Menü schließen (Rand ziehen, um die Breite zu ändern)" },
  "side.title": { es: "Ahora", ca: "Ara", en: "Now", de: "Jetzt" },
  "side.timers": { es: "Temporizadores activos", ca: "Temporitzadors actius", en: "Active timers", de: "Aktive Timer" },
  "side.periods": { es: "Períodos activos", ca: "Períodes actius", en: "Active periods", de: "Aktive Zeiträume" },
  "side.empty": { es: "No hay nada activo ahora.", ca: "No hi ha res actiu ara.", en: "Nothing is active right now.", de: "Im Moment ist nichts aktiv." },
  "sched.showPast": { es: "Ver los períodos que ya han pasado", ca: "Veure els períodes que ja han passat", en: "Show periods that have already passed", de: "Bereits vergangene Zeiträume anzeigen" },
  "sched.showDoneTimers": { es: "Ver los temporizadores terminados o pasados", ca: "Veure els temporitzadors acabats o passats", en: "Show finished or past timers", de: "Beendete oder vergangene Timer anzeigen" },
  "timer.next": { es: "Temporizador siguiente", ca: "Temporitzador següent", en: "Next timer", de: "Nächster Timer" },
  "event.dialog.edit": { es: "Editar período", ca: "Edita el període", en: "Edit period", de: "Zeitraum bearbeiten" },
  "event.start": { es: "Inicio", ca: "Inici", en: "Start", de: "Beginn" },
  "event.end": { es: "Final", ca: "Final", en: "End", de: "Ende" },
  "event.time": { es: "Hora", ca: "Hora", en: "Time", de: "Uhrzeit" },
  "event.allDay": { es: "Todo el día", ca: "Tot el dia", en: "All day", de: "Ganztägig" },
  "event.delete": { es: "Eliminar período", ca: "Elimina el període", en: "Delete period", de: "Zeitraum löschen" },
  "event.tasks": { es: "Tareas del período", ca: "Tasques del període", en: "Tasks in this period", de: "Aufgaben in diesem Zeitraum" },
  "event.tasks.empty": { es: "Aún no hay tareas. Se añaden con el botón de horario de cada tarea.", ca: "Encara no hi ha tasques. S'afegeixen amb el botó d'horari de cada tasca.", en: "No tasks yet. Add them with the schedule button on each task.", de: "Noch keine Aufgaben. Füge sie über die Zeitplan-Schaltfläche jeder Aufgabe hinzu." },
  "event.untask": { es: "Quitar del período", ca: "Treu del període", en: "Remove from period", de: "Aus dem Zeitraum entfernen" },
  "event.error.order": { es: "El final no puede ser anterior al inicio.", ca: "El final no pot ser anterior a l'inici.", en: "The end can't be before the start.", de: "Das Ende darf nicht vor dem Beginn liegen." },
  "event.params.hint": { es: "Los períodos de este horario llevan estos parámetros. El período (inicio y final) no se puede quitar.", ca: "Els períodes d'aquest horari duen aquests paràmetres. El període (inici i final) no es pot treure.", en: "The periods in this schedule have these parameters. The period (start and end) can't be removed.", de: "Die Zeiträume dieses Zeitplans haben diese Parameter. Der Zeitraum (Beginn und Ende) kann nicht entfernt werden." },

  "cal.prevYear": { es: "Año anterior", ca: "Any anterior", en: "Previous year", de: "Vorheriges Jahr" },
  "cal.nextYear": { es: "Año siguiente", ca: "Any següent", en: "Next year", de: "Nächstes Jahr" },
  "sched.goto": { es: "Ir a una fecha", ca: "Ves a una data", en: "Go to a date", de: "Zu einem Datum springen" },
  "sched.resize": { es: "Cambiar la altura del horario", ca: "Canvia l'alçada de l'horari", en: "Change the schedule height", de: "Höhe des Zeitplans ändern" },
  "event.repeat": { es: "Repetir", ca: "Repeteix", en: "Repeat", de: "Wiederholen" },
  "event.lists": { es: "Listas del período", ca: "Llistes del període", en: "Lists in this period", de: "Listen in diesem Zeitraum" },
  "event.lists.hint": { es: "Las tareas de estas listas aparecen solas en el período, en el mismo orden que en su lista.", ca: "Les tasques d'aquestes llistes apareixen soles al període, en el mateix ordre que a la seva llista.", en: "Tasks from these lists appear in the period automatically, in the same order as in their list.", de: "Aufgaben dieser Listen erscheinen automatisch im Zeitraum, in derselben Reihenfolge wie in ihrer Liste." },
  "event.sort": { es: "Orden de las tareas", ca: "Ordre de les tasques", en: "Task order", de: "Reihenfolge der Aufgaben" },
  "event.sort.asc": { es: "Alfabético (A → Z)", ca: "Alfabètic (A → Z)", en: "Alphabetical (A → Z)", de: "Alphabetisch (A → Z)" },
  "event.sort.desc": { es: "Alfabético inverso (Z → A)", ca: "Alfabètic invers (Z → A)", en: "Reverse alphabetical (Z → A)", de: "Umgekehrt alphabetisch (Z → A)" },
  "event.empty": { es: "Este período aún no tiene tareas.", ca: "Aquest període encara no té tasques.", en: "This period has no tasks yet.", de: "Dieser Zeitraum hat noch keine Aufgaben." },
  "event.completed.show": { es: "Mostrar tareas completadas", ca: "Mostra les tasques completades", en: "Show completed tasks", de: "Erledigte Aufgaben anzeigen" },
  "event.completed.hide": { es: "Ocultar tareas completadas", ca: "Amaga les tasques completades", en: "Hide completed tasks", de: "Erledigte Aufgaben ausblenden" },
  "confirm.task": { es: "¿Eliminar esta tarea?", ca: "Vols eliminar aquesta tasca?", en: "Delete this task?", de: "Diese Aufgabe löschen?" },
  "confirm.event": { es: "¿Eliminar este período?", ca: "Vols eliminar aquest període?", en: "Delete this period?", de: "Diesen Zeitraum löschen?" },
  "confirm.event.recurring": { es: "Este período se repite. ¿Qué quieres eliminar?", ca: "Aquest període es repeteix. Què vols eliminar?", en: "This period repeats. What do you want to delete?", de: "Dieser Zeitraum wiederholt sich. Was möchtest du löschen?" },
  "confirm.event.this": { es: "Solo el de este día", ca: "Només el d'aquest dia", en: "Only this day's", de: "Nur den dieses Tages" },
  "confirm.event.following": { es: "Este día y los siguientes", ca: "Aquest dia i els següents", en: "This day and the following ones", de: "Diesen Tag und alle folgenden" },
  "confirm.event.all": { es: "Todos", ca: "Tots", en: "All of them", de: "Alle" },
  "event.add.recurring": { es: "Este período se repite. ¿Dónde quieres añadirlo?", ca: "Aquest període es repeteix. On vols afegir-ho?", en: "This period repeats. Where do you want to add it?", de: "Dieser Zeitraum wiederholt sich. Wo möchtest du es hinzufügen?" },
  "event.add.this": { es: "Solo al período de este día", ca: "Només al període d'aquest dia", en: "Only this day's period", de: "Nur zum Zeitraum dieses Tages" },
  "event.add.all": { es: "A todos los períodos", ca: "A tots els períodes", en: "All periods", de: "Zu allen Zeiträumen" },
  "sched.now": { es: "Ahora", ca: "Ara", en: "Now", de: "Jetzt" },
  "about.me.title": {
    es: "¿Quién soy?",
    ca: "Qui soc?",
    en: "Who am I?",
    de: "Wer bin ich?"
  },
  "about.me.description": {
    es: "Hola, me llamo Sergi Ventosa y soy el desarrollador de Flucti. Soy un joven programador que ha creado esta aplicación por necesidad personal y para ayudar a la gente en la gestión de sus tareas. Me apasiona la programación y siempre estoy buscando mejorar mis habilidades y aprender nuevas tecnologías. Espero que disfrutes usando Flucti tanto como he disfrutado creándola.",
    ca: "Hola, em dic Sergi Ventosa i soc el desenvolupador de Flucti. Soc un jove programador que ha creat aquesta aplicació per necessitat personal i per ajudar a la gent en la gestió de les seves tasques. M'encanta la programació i sempre estic buscant millorar les meves habilitats i aprendre noves tecnologies. Espero que gaudeixis utilitzant Flucti tant com jo he gaudit creant-lo.",
    en: "Hello, I'm Sergi Ventosa and I'm the developer of Flucti. I'm a young programmer who created this application out of personal need and to help people manage their tasks. I'm passionate about programming and always look for ways to improve my skills and learn new technologies. I hope you enjoy using Flucti as much as I've enjoyed creating it.",
    de: "Hallo, ich bin Sergi Ventosa und ich bin der Entwickler von Flucti. Ich bin ein junger Programmierer, der diese Anwendung aus persönlichen Bedürfnissen und um anderen zu helfen, ihre Aufgaben zu verwalten, erstellt hat. Ich liebe Programmierung und suche immer nach Möglichkeiten, meine Fähigkeiten zu verbessern und neue Technologien zu lernen. Ich hoffe, Sie genießen Flucti genauso sehr wie ich es beim Erstellen genieße."
  },
  "about.me.contact": {
    es: "Para dudas o sugerencias, escríbeme en servenord2@gmail.com.",
    ca: "Per a preguntes o suggeriments, escriu-me a servenord2@gmail.com.",
    en: "For questions or suggestions, feel free to contact me at servenord2@gmail.com.",
    de: "Für Fragen oder Vorschläge können Sie mich unter servenord2@gmail.com erreichen."
  },
  "about.credits.title": {
    es: "Créditos y datos técnicos",
    ca: "Crèdits i dades tècniques",
    en: "Credits & technical notes",
    de: "Quellen & technische Hinweise"
  },
  "about.credits.weather": {
    es: "Datos meteorológicos proporcionados por Open-Meteo (licencia CC BY 4.0).",
    ca: "Dades meteorològiques proporcionades per Open-Meteo (llicència CC BY 4.0).",
    en: "Weather data provided by Open-Meteo (CC BY 4.0 license).",
    de: "Wetterdaten bereitgestellt von Open-Meteo (CC BY 4.0-Lizenz)."
  },
  "about.credits.font": {
    es: "Tipografía Manrope (SIL Open Font License) servida mediante Google Fonts.",
    ca: "Tipografia Manrope (SIL Open Font License) servida mitjançant Google Fonts.",
    en: "Manrope typeface (SIL Open Font License) served via Google Fonts.",
    de: "Schriftart Manrope (SIL Open Font License), bereitgestellt über Google Fonts."
  },
  "about.credits.defaultLocation": {
    es: "Si el navegador bloquea la ubicación o abres el archivo directamente, Flucti usa Igualada como ubicación por defecto.",
    ca: "Si el navegador bloca la ubicació o obres el fitxer directament, Flucti fa servir Igualada com a ubicació per defecte.",
    en: "If your browser blocks location access or you open the file directly, Flucti defaults to Igualada.",
    de: "Wenn der Browser den Standort blockiert oder die Datei direkt geöffnet wird, verwendet Flucti standardmäßig Igualada."
  }

};

// Aviso en la consola si falta alguna traducción (útil al editar a mano).
for (const [key, texts] of Object.entries(TRANSLATIONS)) {
  for (const { code } of LANGUAGES) {
    if (typeof texts[code] !== "string" || texts[code] === "") {
      console.warn(`languages.js: falta la traducción "${code}" de "${key}".`);
    }
  }
}