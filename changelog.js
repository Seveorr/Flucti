"use strict";

/* ==========================================================================
   changelog.js — registro de versiones de Flucti

   - Cada versión es una entrada de CHANGELOG, de la más antigua a la más reciente.
   - Para publicar una versión nueva: añade una entrada al final (y ponle open: true para que salga desplegada).
   - "version" y "date" son un texto; "title" y "body" tienen un texto por idioma (es, ca, en, de).
   - La versión actual que se ve en pequeño en la pantalla de tareas es la de la última entrada.
   ========================================================================== */

const CHANGELOG = [
    {
        version: "v.0.1.0-alpha",
        date: "02/11/2026",
        title: {
            es: "Primera versión",
            ca: "Primera versió",
            en: "First version",
            de: "Erste Version",
        },
        body: {
            es: "La primera versión del proyecto, con la hora, un fondo que cambia de color según la hora, un mensaje de saludo y una lista para poder agregar y completar tareas, únicamente con un campo de texto.",
            ca: "La primera versió del projecte, amb l'hora, un fons que canvia de color segons l'hora, un missatge de salutació i una llista per poder afegir i completar tasques, únicament amb un camp de text.",
            en: "The first version of the project, with the time, a background that changes color according to the time, a greeting message and a list to add and complete tasks, only with a text field.",
            de: "Die erste Version des Projekts, mit der Uhrzeit, einem Hintergrund, der sich entsprechend der Uhrzeit färbt, einer Begrüßungsnachricht und einer Liste zum Hinzufügen und Abschließen von Aufgaben, nur mit einem Textfeld.",
        },
        open: false,
    },
    {
        version: "v.0.1.1-beta",
        date: "02/11/2026",
        title: {
            es: "Meteorología avanzada, dinámica y exacta",
            ca: "Meteorologia avançada, dinàmica i exacta",
            en: "Advanced, dynamic and accurate weather",
            de: "Fortgeschritten, dynamisch und präzise Wetter",
        },
        body: {
            es: "En esta versión el fondo cambia según la meteorología del lugar donde se encuentra el usuario, con muchas opciones (lluvia, nieve, tormenta, sol, nubes...). Además, las horas de sol se adaptan según la localización del usuario y hay diversas tonalidades del cielo.",
            ca: "En aquesta versió el fons canvia segons la meteorologia del lloc on es troba l'usuari, amb moltes opcions (pluja, neu, tempesta, sol, núvols...). A més, les hores de sol s'adapten segons la localització de l'usuari i hi ha diverses tonalitats del cel.",
            en: "In this version, the background changes according to the weather conditions of the location where the user is found, with many options (rain, snow, storm, sun, clouds...). Additionally, the hours of sunlight adapt according to the user's location and there are various sky tones.",
            de: "In dieser Version ändert sich der Hintergrund entsprechend den Wetterbedingungen des Ortes, an dem sich der Benutzer befindet, mit vielen Optionen (Regen, Schnee, Sturm, Sonne, Wolken...). Darüber hinaus passen die Sonnenstunden sich entsprechend der Standortbestimmung des Benutzers an und es gibt verschiedene Himmelsfarben.",
        },
        open: false,
    },
    {
        version: "v.0.1.2-beta",
        date: "06/11/2026",
        title: {
            es: "¡Idiomas!",
            ca: "Idiomes!",
            en: "Languages!",
            de: "Sprachen!",
        },
        body: {
            es: "Se ha añadido la posibilidad de cambiar el idioma de la aplicación. Además, hay el botón del menú, y se ha mejorado el color del fondo según la hora del día.",
            ca: "S'ha afegit la possibilitat de canviar l'idioma de l'aplicació. A més, hi ha el botó del menú, i s'ha millorat el color del fons segons l'hora del dia.",
            en: "The ability to change the application language has been added. Additionally, there is a menu button, and the background color has been improved according to the time of day.",
            de: "Die Möglichkeit, die Sprache der Anwendung zu ändern, wurde hinzugefügt. Außerdem gibt es eine Menütaste, und die Hintergrundfarbe wurde entsprechend der Tageszeit verbessert.",
        },
        open: false,
    },
    {
        version: "v.0.1.3-beta",
        date: "15/11/2026",
        title: {
            es: "Tareas con parámetros",
            ca: "Tasques amb paràmetres",
            en: "Tasks with parameters",
            de: "Aufgaben mit Parametern",
        },
        body: {
            es: "Ahora las tareas tienen parámetros. También puedes crear listas con configuraciones diferentes. Las tareas se ordenan automáticamente según sus parámetros. También puedes crear tareas recurrentes, que se repitan cada cierto tiempo.",
            ca: "Ara les tasques tenen paràmetres. També pots crear llistes amb configuracions diferents. Les tasques s'ordenen automàticament segons els seus paràmetres. També pots crear tasques recurrents, que es repeteixin cada cert temps.",
            en: "Now tasks have parameters. You can also create lists with different configurations. Tasks are automatically sorted according to their parameters. You can also create recurring tasks that repeat every so often.",
            de: "Die Möglichkeit, die Sprache der Anwendung zu ändern, wurde hinzugefügt. Außerdem gibt es eine Menütaste, und die Hintergrundfarbe wurde entsprechend der Tageszeit verbessert.",
        },
        open: false,
    },
    {
        version: "v.0.1.4-beta",
        date: "19/11/2026",
        title: {
            es: "Mejora de estilo y correción de errores",
            ca: "Millora d'estil i correcció d'errors",
            en: "Style improvement and error correction",
            de: "Stilverbesserung und Fehlerkorrektur",
        },
        body: {
            es: "Se ha mejorado el estilo de la aplicación y se han corregido errores menores. Además, se ha añadido la sección 'sobre Flucti' con información sobre la aplicación y sus créditos.",
            ca: "S'ha millorat l'estil de l'aplicació i s'han corregit errors menors. A més, s'ha afegit la secció 'sobre Flucti' amb informació sobre l'aplicació i els seus crèdits.",
            en: "The app's style has been improved and minor errors have been fixed. Additionally, the 'About Flucti' section has been added with information about the application and its credits.",
            de: "Der Stil der Anwendung wurde verbessert und kleinere Fehler wurden behoben. Zudem wurde der Abschnitt 'Über Flucti' hinzugefügt, der Informationen über die Anwendung und ihre Urheber enthält.",
        },
        open: false,
    },
    {
        version: "v.0.1.5-beta",
        date: "20/11/2026",
        title: {
            es: "Parámetros personalizados por lista y mejora de su visualización",
            ca: "Paràmetres personalitzats per llista i millora de la seva visualització",
            en: "Custom parameters per list and improvement of their visualization",
            de: "Benutzerdefinierte Parameter je Liste und Verbesserung ihrer Darstellung",
        },
        body: {
            es: "Ahora, cada lista puede tener sus propios parámetros personalizados y se ha mejorado la visualización de los mismos en la interfaz de usuario.",
            ca: "Ara, cada llista pot tenir els seus propis paràmetres personalitzats i s'ha millorat la visualització dels mateixos a la interfície d'usuari.",
            en: "Now, each list can have its own custom parameters and the visualization of these has been improved in the user interface.",
            de: "Jetzt kann jede Liste ihre eigenen benutzerdefinierten Parameter haben und die Darstellung dieser wurde in der Benutzeroberfläche verbessert.",
        },
        open: false,
    },
    {
        version: "v.0.1.6-beta",
        date: "21/11/2026",
        title: {
            es: "Movimiento de listas, resaltado de tareas y corrección de estilo y errores",
            ca: "Moviment de llistes, ressaltat de tasques i correcció d'estil i errors",
            en: "Moving lists, highlighting tasks, and style and error correction",
            de: "Verschieben von Listen, Hervorheben von Aufgaben und Stil- und Fehlerkorrektur",
        },
        body: {
            es: "Ahora puedes mover libremente las listas por el menú principal y resaltar tareas en específico. También se han realizado mejoras en el estilo de la aplicación y se han corregido errores menores.",
            ca: "Ara pots moure lliurement les llistes pel menú principal i ressaltar tasques en específic. També s'han realitzat millores en l'estil de l'aplicació i s'han corregit errors menors.",
            en: "You can now move lists freely through the main menu and highlight specific tasks. Additionally, improvements have been made to the application's style and minor errors have been corrected.",
            de: "Jetzt kannst du Listen frei durch das Hauptmenü verschieben und bestimmte Aufgaben hervorheben. Außerdem wurden Verbesserungen am Stil der Anwendung vorgenommen und kleinere Fehler behoben.",
        },
        open: false,
    },
    {
        version: "v.0.2.0-beta",
        date: "24/11/2026",
        title: {
            es: "Listas dependientes, más parámetros, y mejora visual general",
            ca: "Llistes dependents, més paràmetres, i millora visual general",
            en: "Dependent lists, more parameters, and general visual improvement",
            de: "Abhängige Listen, mehr Parameter und allgemeine visuelle Verbesserung",
        },
        body: {
            es: "Esta es una actualización que trae cambios importantes. Introduce el concepto de listas dependientes y permite más parámetros personalizados, como lista de procedencia, requisitos en grupos así cómo la agrupación de los parámetros en grupos paramétricos y parámetro referente. Además, se ha mejorado la visualización de la aplicación en general, y se han solucionado inumerables errores menores.",
            ca: "Aquesta és una actualització que porta canvis importants. Introduïx el concepte de llistes dependents i permet més paràmetres personalitzats, com llista de procedència, requisits en grups així com l'agrupació dels paràmetres en grups paramètrics i paràmetre referent. A més, s'ha millorat la visualització de l'aplicació en general, i s'han solucionat innombrables errors menors.",
            en: "This is an update that brings important changes. It introduces the concept of dependent lists and allows for more customized parameters, such as source lists, requirements in groups, as well as the grouping of parameters into parametric groups and reference parameters. Additionally, the visualization of the application has been improved in general, and numerous minor errors have been fixed.",
            de: "Dies ist ein Update, das wichtige Änderungen mit sich bringt. Es führt das Konzept abhängiger Listen ein und ermöglicht mehr benutzerdefinierte Parameter, wie z.B. Quelllisten, Anforderungen in Gruppen sowie die Gruppierung der Parameter in parametrischen Gruppen und Bezugspunkte. Darüber hinaus wurde die Darstellung der Anwendung im Allgemeinen verbessert, und zahlreiche kleinere Fehler wurden behoben.",
        },
        open: false,
    },
    {
        version: "v.0.2.1-beta",
        date: "06/12/2026",
        title: {
            es: "Migración de los datos",
            ca: "Migració de les dades",
            en: "Data migration",
            de: "Datenmigration",
        },
        body: {
            es: "Se han añadido dos botones en la configuración, que te permiten importar y exportar tus datos de Flucti. Esto es útil para hacer copias de seguridad o para migrar tus datos a otro dispositivo o navegador.",
            ca: "S'han afegit dos botons a la configuració, que et permeten importar i exportar les teves dades de Flucti. Això és útil per fer còpies de seguretat o per migrar les teves dades a un altre dispositiu o navegador.",
            en: "Two buttons have been added to the settings, allowing you to import and export your Flucti data. This is useful for creating backups or migrating your data to another device or browser.",
            de: "Zwei Schaltflächen wurden zur Konfiguration hinzugefügt, mit denen Sie Ihre Flucti-Daten importieren und exportieren können. Dies ist nützlich für das Erstellen von Sicherungskopien oder das Migrieren Ihrer Daten auf ein anderes Gerät oder Browser.",
        },
        open: false,
    },
    {
        version: "v.0.3.0-beta",
        date: "12/12/2026",
        title: {
            es: "Horarios",
            ca: "Horaris",
            en: "Schedules",
            de: "Zeitpläne",
        },
        body: {
            es: "Nuevo bloque «Horario»: un calendario por días y horas, parecido al de Google Calendar, donde creas períodos con inicio y final (o de todo el día), título, color y los parámetros que quieras. Ves 1 día en pantallas pequeñas y 7 en grandes, o la cantidad fija que elijas. Cada tarea tiene ahora un botón para añadirla a un horario, y al completarla desde allí también se completa en su lista.",
            ca: "Nou bloc «Horari»: un calendari per dies i hores, semblant al de Google Calendar, on crees períodes amb inici i final (o de tot el dia), títol, color i els paràmetres que vulguis. Veus 1 dia en pantalles petites i 7 en grans, o la quantitat fixa que triïs. Cada tasca té ara un botó per afegir-la a un horari, i en completar-la des d'allà també es completa a la seva llista.",
            en: "New “Schedule” block: a calendar by days and hours, similar to Google Calendar, where you create periods with a start and end (or all day), a title, a colour and any parameters you want. You see 1 day on small screens and 7 on large ones, or a fixed number of your choice. Every task now has a button to add it to a schedule, and completing it from there also completes it in its list.",
            de: "Neuer Block „Zeitplan“: ein Kalender nach Tagen und Stunden, ähnlich wie Google Kalender, in dem du Zeiträume mit Beginn und Ende (oder ganztägig), Titel, Farbe und beliebigen Parametern anlegst. Auf kleinen Bildschirmen siehst du 1 Tag, auf großen 7 oder eine feste Anzahl nach Wahl. Jede Aufgabe hat jetzt eine Schaltfläche, um sie einem Zeitplan hinzuzufügen; wird sie dort erledigt, ist sie auch in ihrer Liste erledigt.",
        },
        open: false,
    },
    {
        version: "v.0.3.1-beta",
        date: "12/12/2026",
        title: {
            es: "Confirmar al eliminar",
            ca: "Confirmar a l'eliminar",
            en: "Confirm before deleting",
            de: "Bestätigung vor dem Löschen",
        },
        body: {
            es: "Al eliminar una tarea o un período aparece una ventana en el centro de la pantalla para confirmar. En un período recurrente puedes elegir si eliminar solo el de ese día, ese día y los siguientes, o todos.",
            ca: "En eliminar una tasca o un període apareix una finestra al mig de la pantalla per confirmar. En un període recurrent pots triar si eliminar només el d'aquell dia, aquell dia i els següents, o tots.",
            en: "When deleting a task or a period, a window appears in the center of the screen to confirm. In a recurring period, you can choose whether to delete only that day, that day and the following days, or all.",
            de: "Beim Löschen einer Aufgabe oder eines Zeitraums erscheint ein Fenster in der Mitte des Bildschirms zur Bestätigung. Bei einem wiederkehrenden Zeitraum kannst du wählen, ob nur dieser Tag, dieser Tag und die folgenden Tage oder alle gelöscht werden sollen.",
        },
        open: false,
    },
    {
        version: "v.0.3.2-beta",
        date: "13/12/2026",
        title: {
            es: "Fijación, fechas y orden de las listas",
            ca: "Fixació, dates i ordre de les llistes",
            en: "Fixation, dates and order of lists",
            de: "Fixierung, Daten und Reihenfolge von Listen"
        },
        body: {
            es: "Ahora se pueden fijar los bloques en el menú, para impedir su movimiento automático. También se han mejorado las opciones para ordenar según la lista de procedencia y para ordenar según la fecha.",
            ca: "Ara es poden fixar els blocs en el menú, per impedir el seu moviment automàtic. També s'han millorat les opcions per ordenar segons la llista de procedència i per ordenar segons la data.",
            en: "Now you can pin blocks in the menu to prevent their automatic movement. Also, the options for sorting by source list and by date have been improved.",
            de: "Jetzt können Blöcke im Menü fixiert werden, um ihren automatischen Bewegung zu verhindern. Auch die Optionen zum Sortieren nach Quellliste und nach Datum wurden verbessert."
        },
        open: false,
    },
    {
        version: "v.0.3.3-beta",
        date: "13/12/2026",
        title: {
            es: "Tamaño real de los periodos y poder añadir tareas a un único periodo",
            ca: "Mida real dels períodes i poder afegir tasques a un únic període",
            en: "Real size of periods and ability to add tasks to a single period",
            de: "Reale Größe von Zeiträumen und Möglichkeit, Aufgaben zu einem einzelnen Zeitraum hinzuzufügen"
        },
        body: {
            es: "Ahora los periodos tienen el tamaño real y se pueden añadir tareas o listas a un único periodo recurrente",
            ca: "Ara els períodes tenen la mida real i es poden afegir tasques o llistes a un únic període recurrent",
            en: "Now periods have their real size and you can add tasks or lists to a single recurring period",
            de: "Jetzt haben Zeiträume ihre reale Größe und Sie können Aufgaben oder Listen zu einem einzelnen wiederkehrenden Zeitraum hinzufügen"
        },
        open: false,
    },
    {
        version: "v.0.3.4-beta",
        date: "15/12/2026",
        title: {
            es: "Confirmar al eliminar",
            ca: "Confirmar a l'eliminar",
            en: "Confirm before deleting",
            de: "Bestätigung vor dem Löschen",
        },
        body: {
            es: "Al eliminar una tarea o un período aparece una ventana en el centro de la pantalla para confirmar. En un período recurrente puedes elegir si eliminar solo el de ese día, ese día y los siguientes, o todos.",
            ca: "En eliminar una tasca o un període apareix una finestra al mig de la pantalla per confirmar. En un període recurrent pots triar si eliminar només el d'aquell dia, aquell dia i els següents, o tots.",
            en: "When deleting a task or a period, a window appears in the center of the screen to confirm. In a recurring period, you can choose whether to delete only that day, that day and the following days, or all.",
            de: "Beim Löschen einer Aufgabe oder eines Zeitraums erscheint ein Fenster in der Mitte des Bildschirms zur Bestätigung. Bei einem wiederkehrenden Zeitraum kannst du wählen, ob nur dieser Tag, dieser Tag und die folgenden Tage oder alle gelöscht werden sollen.",
        },
        open: false,
    },
    {
        version: "v.0.3.5-beta",
        date: "21/12/2026",
        title: {
            es: "Mejoras en el estilo de los horarios",
            ca: "Millores en l'estil dels horaris",
            en: "Improvements to the style of the schedules",
            de: "Verbesserungen am Stil der Zeitpläne",
        },
        body: {
            es: "Ahora puedes configurar cuanto avanzan o retroceden exactamente las flechas y dobles flechas de los horarios. Además, también puedes configurar cuantos días se muestran en la vista del menú y en la vista ampliada, independientemente. También se ha optimizado el espacio.",
            ca: "Ara pots configurar quant avancen o retroceden exactament les fletxes i dobles fletxes dels horaris. A més, també pots configurar quants dies es mostren en la vista del menú i en la vista ampliada, independentment. També s'ha optimitzat l'espai.",
            en: "You can now configure exactly how much the arrows and double arrows advance or retreat in the schedules. Additionally, you can also configure how many days are displayed in the menu view and the expanded view, independently. The space has also been optimized.",
            de: "Du kannst jetzt genau konfigurieren, wie viel die Pfeile und Doppelpfeile in den Zeitplänen voranschreiten oder rückwärts gehen. Darüber hinaus kannst du auch konfigurieren, wie viele Tage in der Menüansicht und in der erweiterten Ansicht angezeigt werden, unabhängig voneinander. Der Platz wurde ebenfalls optimiert.",
        },
        open: false,
    },
    {
        version: "v.0.3.6-beta",
        date: "21/12/2026",
        title: {
            es: "4 idiomas en el readme",
            ca: "4 idiomes en el readme",
            en: "4 languages in the readme",
            de: "4 Sprachen in der readme",
        },
        body: {
            es: "El readme ya está disponible en 4 idiomas: español, catalán, inglés y alemán.",
            ca: "El readme ja està disponible en 4 idiomes: català, anglès, alemany i espanyol.",
            en: "The readme is now available in 4 languages: Spanish, Catalan, English, and German.",
            de: "Die readme ist jetzt in 4 Sprachen verfügbar: Spanisch, Katalanisch, Englisch und Deutsch.",
        },
        open: false,
    },
    {
        version: "v.0.3.7-beta",
        date: "21/12/2026",
        title: {
            es: "Mejoras en el estilo del calendario ampliado en los horarios",
            ca: "Millores a l'estil del calendari ampliat al horaris",
            en: "Improvements to the style of the expanded calendar in the schedules",
            de: "Verbesserungen an der Gestaltung des erweiterten Kalenders in den Zeitplänen",
        },
        body: {
            es: "Se han realizado mejoras en el estilo del calendario ampliado en los horarios. Además, las tareas de todo el día ocupan menos espacio en el horario.",
            ca: "S'han realitzat millores a l'estil del calendari ampliat al horaris. A més, les tasques de tot el dia ocupen menys espai a l'horari.",
            en: "Improvements have been made to the style of the expanded calendar in the schedules. Additionally, all-day tasks now occupy less space in the schedule.",
            de: "Verbesserungen an der Gestaltung des erweiterten Kalenders in den Zeitplänen wurden vorgenommen. Darüber hinaus belegen die ganztägigen Aufgaben nun weniger Platz im Zeitplan.",
        },
        open: false,
    },
    {
        version: "v.0.4.0-beta",
        date: "22/12/2026",
        title: {
            es: "Temporizadores programados y arrastre de periodos en los horarios",
            ca: "Temporitzadors programats i arrossegament de períodes als horaris",
            en: "Scheduled timers and dragging of periods in the schedules",
            de: "Geplante Timer und Ziehen von Perioden in den Zeitplänen",
        },
        body: {
            es: "Se ha añadido la posibilidad de programar temporizadores en los horarios. Ahora también se pueden arrastrar los periodos para cambiar su hora. Siempre que modifiquemos un periodo, podemos elegir si afecta a uno solo, a partir de ese o a todos.",
            ca: "S'ha afegit la possibilitat de programar temporitzadors als horaris. Ara també es poden arrossegar els períodes per canviar la seva hora. Sempre que modifiquem un període, podem triar si afecta a un sol, a partir d'aquest o a tots.",
            en: "The ability to schedule timers in the schedules has been added. You can now also drag periods to change their time. Whenever we modify a period, we can choose whether it affects only one, from that one onwards, or all.",
            de: "Geplante Timer und Ziehen von Perioden in den Zeitplänen wurden hinzugefügt. Sie können nun auch Perioden verschieben, um ihre Zeit zu ändern. Wenn Sie einen Zeitraum ändern, können Sie wählen, ob nur dieser, ab diesem oder alle betroffen sind.",
        },
        open: false,
    },
    {
        version: "v.0.4.1-beta",
        date: "22/12/2026",
        title: {
            es: "Temporizadores recurrentes y solución de bugs",
            ca: "Temporitzadors recurrents i solució de bugs",
            en: "Recurring timers and bug fixes",
            de: "Wiederkehrende Timer und Fehlerbehebungen",
        },
        body: {
            es: "Ahora puedes programar temporizadores recurrentes, y también hemos solucionado algunos errores de estilo.",
            ca: "Ara pots programar temporitzadors recurrents, i també hem solucionat alguns errors d'estil.",
            en: "You can now schedule recurring timers, and we have also fixed some style bugs.",
            de: "Sie können jetzt wiederkehrende Timer planen, und wir haben auch einige Stilfehler behoben.",
        },
        open: false,
    },
    {
        version: "v.0.4.2-beta",
        date: "25/12/2026",
        title: {
            es: "Menú lateral de periodos y temporizadores activos",
            ca: "Menú lateral de períodes i temporitzadors actius",
            en: "Side menu for periods and active timers",
            de: "Seitliches Menü für Perioden und aktive Timer",
        },
        body: {
            es: "Se ha añadido un menú en el lateral derecho de la pantalla de la hora, donde se muestran los periodos y temporizadores activos. También se han solucionado algunos errores de estilo.",
            ca: "S'ha afegit un menú en el lateral dret de la pantalla de l'hora, on es mostren els períodes i temporitzadors actius. També s'han solucionat alguns errors d'estil.",
            en: "A side menu has been added to the right side of the time screen, where active periods and timers are displayed. Some style bugs have also been fixed.",
            de: "Ein seitliches Menü wurde rechts auf dem Zeitbildschirm hinzugefügt, wo aktive Perioden und Timer angezeigt werden. Einige Stilfehler wurden ebenfalls behoben.",
        },
        open: false,
    },
    {
        version: "v.0.4.3-beta",
        date: "25/12/2026",
        title: {
            es: "Pin de los temporizadores activos en una ventana emergente",
            ca: "Pin dels temporitzadors actius en una finestra emergent",
            en: "Pinned active timers in a popup window",
            de: "Gepinnte aktive Timer in einem Popup-Fenster",
        },
        body: {
            es: "Ahora puedes hacer pin de los temporizadores activos en una ventana emergente, para que siempre estén visibles mientras trabajas en otras tareas. También se han solucionado algunos errores de estilo.",
            ca: "Ara pots fer pin dels temporitzadors actius en una finestra emergent, perquè sempre estiguin visibles mentre treballes en altres tasques. També s'han solucionat alguns errors d'estil.",
            en: "You can now pin active timers in a popup window, so they remain visible while you work on other tasks. Some style bugs have also been fixed.",
            de: "Sie können aktive Timer in einem Popup-Fenster anheften, sodass sie während der Arbeit an anderen Aufgaben sichtbar bleiben. Einige Stilfehler wurden ebenfalls behoben.",
        },
        open: false,
    },
    {
        version: "v.0.4.4-beta",
        date: "27/12/2026",
        title: {
            es: "Alarmas para los temporizadores",
            ca: "Alarmes per als temporitzadors",
            en: "Alarms for timers",
            de: "Alarmen für Timer",
        },
        body: {
            es: "Ahora puedes configurar alarmas para cuando acaben los temporizadores, crear las tuyas o cargarlas desde tu dispositivo.",
            ca: "Ara pots configurar alarmes per quan acabin els temporitzadors, crear les teves o carregar-les des del teu dispositiu.",
            en: "You can now set alarms for when timers finish, create your own or load them from your device.",
            de: "Sie können jetzt Alarme für Timer festlegen, eigene erstellen oder sie von Ihrem Gerät laden.",
        },
        open: false,
    },
    {
        version: "v.0.4.5-beta",
        date: "28/12/2026",
        title: {
            es: "Personalización del color del fondo, copia de seguridad automática y listas ocultadas en chips",
            ca: "Personalització del color del fons, còpia de seguretat automàtica i llistes ocultades en chips",
            en: "Background color customization, automatic backup and hidden lists in chips",
            de: "Anpassung der Hintergrundfarbe, automatische Sicherung und verborgene Listen in Chips",
        },
        body: {
            es: "Ahora puedes escoger cómo cambiará el fondo de Flucti (según el color del cielo, según el sol) o si quieres un tema blanco o negro. También se ha añadido la posibilidad de hacer copias de seguridad automáticas cada cierto tiempo. Finalmente, las listas ocultadas ahora se ven en la parte superior del menú principal en forma de chips.",
            ca: "Ara pots escollir com canviarà el fons de Flucti (segons el color del cel, segons el sol) o si vols un tema blanc o negre. També s'ha afegit la possibilitat de fer còpies de seguretat automàtiques cada cert temps. Finalment, les llistes ocultades ara es veuen a la part superior del menú principal en forma de chips.",
            en: "You can now customize the background color of Flucti (according to the sky color, according to the sun) or choose a light or dark theme. Automatic backups have also been added at regular intervals. Finally, hidden lists are now displayed at the top of the main menu in chip form.",
            de: "Sie können jetzt die Hintergrundfarbe von Flucti anpassen (gemäß der Himmelsfarbe,gemäß der Sonne) oder ein helles oder dunkles Thema wählen. Automatische Sicherungen wurden ebenfalls hinzugefügt. Schließlich werden verborgene Listen jetzt am oberen Rand des Hauptmenüs in Form von Chips angezeigt.",
        },
        open: true,
    },
];