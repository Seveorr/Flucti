<p align="center">
  <a href="#es"><strong>Español</strong></a> &nbsp;·&nbsp;
  <a href="#ca"><strong>Català</strong></a> &nbsp;·&nbsp;
  <a href="#en"><strong>English</strong></a> &nbsp;·&nbsp;
  <a href="#de"><strong>Deutsch</strong></a>
</p>

---

<a id="es"></a>

# Flucti

Gestor de tareas minimalista, limpio y ordenado. La pantalla de inicio muestra la hora con segundos, un saludo y la fecha, y el fondo cambia con el cielo real del lugar donde estás: la hora, la época del año y el tiempo atmosférico. Al deslizar hacia abajo aparecen tus listas de tareas. Al entrar o recargar siempre se empieza en la pantalla de la hora.

Funciona **solo en tu navegador**: no hay servidor ni cuentas, y las tareas se guardan en este dispositivo.

## Qué hace

- **Cielo dinámico.** El color de fondo sigue la posición real del sol (hora azul, hora dorada, día y noche) según tu ubicación, y cambia con el tiempo: sol, nubes, lluvia, nieve, tormenta con rayos y niebla.
- **Listas.** Se crean con el botón **Nuevo**, que abre un menú con dos tipos (ver *Listas dependientes*). Cada lista es un recuadro con sus tareas dentro, a todo el ancho de la pantalla con márgenes siempre iguales. En pantallas grandes hay dos columnas que se reparten **por altura**, sin cambiar el orden: si la primera lista es tan larga como tres vacías, va sola a la izquierda y las otras a la derecha. En las pequeñas hay una sola columna. **Se pueden mover** arrastrando el asa (⋮⋮) de su título (o con las flechas del teclado sobre el asa): las columnas se vuelven a igualar solas. **Un clic en el asa fija la lista** (el símbolo cambia a una chincheta): las fijadas conservan su columna y su fila cuando las demás se reparten solas, no se arrastran y se sueltan con otro clic. **Pulsando el título** la lista se abre a pantalla completa (flecha o Esc para volver). Por defecto hay una llamada "Actual"; se crean con el recuadro de "Nueva lista". Se pueden ocultar, renombrar y eliminar; las ocultas salen como **chips** arriba del todo y al pulsar uno se abre esa lista. En las opciones de cada lista hay cuatro apartados: **Parámetros**, **Aspecto**, **Orden** y **Resaltado**, además de decidir si se muestran las tareas completadas.
- **Listas dependientes.** No tienen tareas propias ni se les añaden: muestran las de otras listas independientes. En sus opciones hay un apartado **Origen** donde marcas de qué listas salen las tareas y los **requisitos** que deben cumplir (las mismas condiciones que el resaltado). No se les añaden parámetros: tienen todos los distintos que haya en las listas de origen (los que coinciden en tipo y nombre cuentan como uno), y con ellos configuras los requisitos, el aspecto, el orden y el resaltado; al ordenar por **lista de origen** hay tres opciones: como el menú, al revés o **personalizado** (se arrastran las listas de origen hasta dejarlas en el orden que quieras). Completar o editar una tarea desde una dependiente actúa sobre la tarea real, en su lista.
- **Horarios.** Un tercer tipo de bloque en el menú **Nuevo** (junto a las listas independientes y dependientes). Es un calendario por días y horas, parecido al de Google Calendar: se ven **1 día en el menú y 7 (una semana, desde el lunes) ampliado**, o los que elijas en sus opciones (cada vista tiene su ajuste), y se navega con las flechas (el rango de fechas vuelve a hoy). Se mueve, oculta, renombra y elimina como una lista. Un **período** se crea pulsando un hueco del horario (o el botón **+**) y lleva por defecto **título**, **período** (fecha y hora de inicio y final, o *todo el día*; si mueves el inicio, el final se mueve igual) y **color**. Sus parámetros se editan, quitan (menos el período) y amplían como los de las listas, y el apartado *Aspecto* decide cómo se ve cada uno dentro del período.
  - **Ver y mover.** Una línea marca la hora actual. Cada período mide exactamente lo que dura (empieza y acaba justo en la línea de su hora) y, si es tan bajo que no cabe ni una línea de texto, se quita el texto (su nombre sale al pasar el ratón). El alto del bloque se cambia arrastrando su arista inferior; el zoom de las horas, con **Mayús + rueda**. A pantalla completa las flechas se quedan fijas arriba aunque bajes por el horario. Las flechas simples mueven lo que se ve **un día** (también al ver una semana, de uno en uno) y las dobles **un mes**, y ambos saltos se pueden cambiar en las opciones del horario (N días, semanas o meses), y pulsando las fechas se abre un calendario (con flechas de mes y de año) para ir a cualquier día; su botón **Ahora** vuelve a hoy y baja hasta la línea de la hora actual.
  - **Arrastrar y editar.** Los períodos con hora se **arrastran** para cambiarles la hora (de 5 en 5 minutos) o el día; en pantallas táctiles, con una pulsación larga. Al editar un período que se repite (desde su ventana o arrastrándolo) se pregunta si el cambio es **solo para ese día**, **para ese y los siguientes** o **para todos**.
  - **Temporizadores.** Al añadir un período, un selector de arriba permite elegir entre **Período** y **Temporizador**: se programa para un día (y hora, o todo el día), con una duración en horas, minutos y segundos y un título. Si lo programas para hoy, significa que hoy debes dedicarle ese tiempo en total: se puede **iniciar, parar y continuar** cuando quieras (desde su pantalla completa, desde el horario o desde el menú lateral de la hora). La casilla **sin pausa** impide pararlo. Un botón de chincheta en cada temporizador lo **mantiene a la vista fuera de Flucti**, en una ventana flotante del tamaño justo del chip que queda por encima de todo y con la que se para o continúa (el marco de la ventana lo pone el navegador); en *Ajustes → General* se elige en qué lado de la pantalla se coloca (arriba o abajo, izquierda, centro o derecha). Solo funciona en navegadores basados en Chromium (Chrome, Edge…), en ordenador. Los que están en marcha salen en el menú lateral de la hora, con su nombre, el tiempo que queda y el botón de parar o continuar; un punto del color del temporizador parpadea despacio a su izquierda mientras está en marcha. Un temporizador puede **repetirse** (cada repetición lleva su propio tiempo: al iniciarla pasa a ser un temporizador propio) pero no lleva tareas. La hora siempre queda en el centro vertical de la pantalla. Al terminar un temporizador **suena una alarma** (por defecto, «pip pip pip»): en las opciones de cada horario se elige otra (o ninguna), se prueba y se pueden **cargar alarmas propias** (archivos de audio de hasta 1 MB) o **crearlas con el editor de pitidos** (varios pitidos con el tono, la duración, el volumen y la pausa que quieras, repetidos las veces que quieras); las alarmas cargadas son las mismas para todos los horarios, se guardan solo en este navegador y no entran en la copia de seguridad.
  - **Menú de "ahora".** En la pantalla de la hora hay una barra fina en el borde derecho (se resalta al acercar el cursor, a la altura que sea): al pulsarla sale un panel de un tercio de la pantalla y la hora ocupa el resto. Su **anchura se cambia arrastrando su borde** (se recuerda), y con él abierto se puede bajar a las listas igual que siempre (el menú se cierra solo al hacerlo); se cierra con la misma barra o con Esc. Enseña de un vistazo los **temporizadores activos** (chips con su botón de parar o continuar) y los **períodos activos**, también los de todo el día (recuadros con la franja de su color, su horario y lo que falta para que acaben). Pulsar cualquiera abre su ventana de edición. El panel usa los colores del tema (se lee igual con fondos claros y oscuros) y cada período lleva una franja de su color. En el propio horario, cada temporizador tiene a la derecha de su tiempo un botón de **parar o continuar**. Y en las opciones del horario se elige si se ven **los períodos que ya han pasado** y **los temporizadores terminados o pasados** (un temporizador en marcha nunca se oculta).
  - **Períodos.** Pueden **repetirse** (cada N días, semanas, meses o años, o ciertos días de la semana) y, como las tareas recurrentes, tener un **final**: para siempre (por defecto), hasta una fecha o un número de veces. Los períodos **de todo el día** con tareas salen plegados (enseñan cuántas tienen) y se despliegan con su flecha. Pulsar un período lo abre a pantalla completa, con sus tareas con el aspecto de su lista; desde ahí se edita.
  - **Eliminar.** Eliminar una tarea o un período abre una ventana en el centro de la pantalla para confirmar. En un período recurrente se elige entre eliminar **solo el de ese día**, **ese día y los siguientes** o **todos**.
  - **Tareas y listas en un período.** El botón **Añadir a un horario** está en las opciones de cada tarea (y en las de cada lista): abre un menú con los horarios (y *Nuevo horario*); al elegir uno se abre y se pulsa el período donde va (en un hueco libre se crea un período nuevo con ella dentro). Si el período **se repite**, se pregunta si se añade **solo al período de ese día** (esa repetición pasa a ser un período propio, como al eliminar solo un día) o **a todos los períodos**. A un período se le pueden asignar **listas** (también desde la propia lista): sus tareas salen solas, con el orden de cada lista. Sin listas asignadas, las tareas sueltas se ordenan alfabéticamente o al revés. **Las tareas recurrentes solo salen los días en que les toca** (si te duchas lunes, miércoles y sábado, solo aparecen en los períodos de esos días, no en los demás); en los días futuros solo se ven, y una repetición ya hecha se ve como completada. Las tareas se completan desde el período y se completan también en su lista. En las opciones de un horario, la pestaña **Tareas** decide qué parámetros se ven en las tareas de sus períodos, cómo (título, descripción, dato, etiqueta, etiqueta de color u oculto) y en qué orden, igual que el aspecto de una lista; mientras no se cambie, el período enseña solo el nombre y, a pantalla completa, cada tarea conserva el aspecto de su lista. En la vista a pantalla completa de un período, el botón del ojo muestra u oculta las tareas completadas (por defecto, ocultas).
- **Tareas.** Escribe el título en el recuadro de la lista y pulsa **+** para guardarla, o abre sus **parámetros** (botón de al lado) para completar más datos. Si falta un parámetro obligatorio no se guarda y se avisa de cuál es.
  - Los campos de **texto largo** (como la descripción) admiten negrita, cursiva, tachado y listas, y recuerdan la altura en que los dejaste.
  - *Únicas*: descripción, fecha de vencimiento (hora opcional), fecha de planificación (opcional) y energía (alta, media o baja).
  - *Recurrentes*: lo mismo, más cada cuánto se repite (cada N días, semanas, meses o años) o en qué días de la semana. Al completarlas pasan a su siguiente fecha. Se elige **hasta cuándo se repiten**: para siempre (por defecto), hasta una fecha (solo se pueden elegir días en que la tarea se repite) o un número de veces; al hacer la última, la tarea queda completada (y se puede recuperar desmarcándola).
  - En la ventana de una tarea hay un botón para **eliminarla** (pide confirmación en una ventana).
  - El **resaltado** lo decide cada lista (apartado *Resaltado*): condiciones sobre sus parámetros (la fecha es anterior a hoy, es hoy, es posterior a hoy, es hace o de aquí a N días —o de ahí hacia atrás o adelante—, está vacía…, la energía es alta, contiene un texto…), que se cumplan todas o alguna, con el color que elijas y, si quieres, parpadeo. Por defecto se resaltan las que vencen mañana.
  - Al completar una tarea se **marca, no se borra**: se puede mostrar u ocultar desde las opciones de la lista y recuperar desmarcándola.
- **Orden por lista.** Por defecto: primero las que vencen antes y, a igual fecha, las que más energía suponen. Se puede cambiar en las opciones de cada lista.
- **Parámetros por lista.** Cada lista tiene los suyos y cambiarlos no afecta a las demás. En *Ajustes → Parámetros por defecto* se eligen los que reciben las listas **nuevas** (al principio, los de siempre). En los parámetros se elige en qué tipos de tarea aparece cada uno y si es obligatorio, se pueden añadir los propios (texto, texto largo, número, fecha, lista desplegable o sí/no; los de otras listas se ofrecen abajo con un **+**), editar el nombre y las opciones de los propios y quitar cualquiera excepto el título. **Todas las listas desplegables, también la energía, se editan con un editor de opciones**: una fila por opción con su color, su nombre y botones para subirla o quitarla (Enter en un nombre abre otra opción debajo). El color de cada opción se ve como un punto junto al texto, en el contorno de la etiqueta, en el relleno de la etiqueta de color y en las barras de la energía; la primera opción es la "mayor" al ordenar. Los datos que ya tenían las tareas no se pierden al quitar un parámetro: se pueden restaurar.
- **Aspecto de los parámetros.** En el apartado *Aspecto* de cada lista se elige cómo se ve cada parámetro: **título**, **descripción**, **dato** (texto pequeño, como ahora), **etiqueta** (palabra con contorno), **etiqueta de color** (rellena del color que elijas) u **oculto**, y se cambia el orden en que aparecen. Los datos y etiquetas seguidos se juntan en una misma fila.
- **Ajustes.** Cuatro apartados: *General*, *Parámetros por defecto*, *Listas* y *Acerca de*. En *General* se elige el **color de fondo de la aplicación** (seguir el sol, seguir el cielo —sol y tiempo, como hasta ahora—, blanco o negro) y dónde se ve la ventana flotante de los temporizadores.
- **Copia de seguridad.** En *Ajustes* hay dos botones: **Exportar** descarga un archivo `.json` con todas las tareas, listas, parámetros, aspecto y el idioma; **Importar** lo carga en otro navegador o dispositivo (pide confirmación, guarda antes una copia de lo que había en `flucti:data:v1:before-import` y se puede deshacer con `Ctrl+Z`). Se usa JSON y no CSV porque conserva toda la estructura. En *Ajustes → General* también se puede activar una **copia automática**: eliges un archivo una vez y Flucti lo vuelve a escribir cada cierto tiempo (cada N minutos, horas o días, como quieras; siempre el mismo archivo). Solo en navegadores basados en Chromium, y el navegador puede pedir permiso de nuevo al abrir Flucti.
- **Novedades.** Al entrar tras una actualización aparece una ventana con lo nuevo: la versión, su nombre, la fecha y la descripción (las del `changelog.js`; si te has saltado varias versiones, salen todas).
- **Cuatro idiomas:** español, catalán, inglés y alemán. Todos los textos están en `languages.js` y se pueden editar a mano.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Estructura de la página y ventanas |
| `style.css` | Estilos y paletas del cielo |
| `script.js` | Reloj, cielo, tiempo atmosférico y desplazamiento entre pantallas |
| `tasks.js` | Tareas, listas, horarios, parámetros (por lista), aspecto, orden y recurrencias |
| `ui.js` | Componentes propios: desplegables (con color por opción), calendario, reloj para elegir la hora, editor de texto con formato y deslizador |
| `i18n.js` | Lógica de idiomas y utilidades comunes |
| `languages.js` | Idiomas y traducciones (el único archivo que hay que tocar para cambiar textos) |
| `changelog.js` | Registro de versiones de Flucti; la última es la versión que se ve en la pantalla de tareas |

## Usarlo

No necesita instalar nada: basta con servir la carpeta con cualquier servidor estático (por ejemplo la extensión Live Server de VS Code, o `python3 -m http.server`) y abrir `index.html`. También funciona en **GitHub Pages**.

Si abres `index.html` directamente como archivo, el navegador puede bloquear la ubicación; en ese caso la app usa Igualada como lugar por defecto.

## Tus datos

Todo se guarda en `localStorage`, en este navegador y dispositivo. Si borras los datos del sitio, se pierden las tareas, y no se sincronizan entre dispositivos.

**Las actualizaciones no borran tareas.** Cuando cambia el formato de los datos, la app guarda antes una copia exacta de lo que había (`flucti:data:v1:backup-v2`, `…:corrupt` si los datos no se podían leer) y migra sin descartar ninguna tarea. Al pasar a parámetros por lista, cada lista existente conserva los parámetros que tenía y se ve igual que antes.

## Probar el cielo desde la consola

```js
testSky({ weather: "storm", time: "21:30", place: "tokyo" })
testSky("help")   // muestra todas las opciones
testSky()         // vuelve al estado real
```

Durante 60 segundos (o los que indiques en `duration`) la página hace caso a lo que pidas. Las fechas de las tareas (por ejemplo, qué vence "mañana") siguen también esa hora de prueba.

## Créditos

- Datos del tiempo: [Open-Meteo](https://open-meteo.com/) (licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Su uso gratuito es solo para proyectos no comerciales.
- Tipografía: [Manrope](https://fonts.google.com/specimen/Manrope) (SIL Open Font License), servida por Google Fonts.

## Licencia

Por definir.

---

<a id="ca"></a>

<p align="center">
  <a href="#es">Español</a> &nbsp;·&nbsp;
  <a href="#ca"><strong>Català</strong></a> &nbsp;·&nbsp;
  <a href="#en">English</a> &nbsp;·&nbsp;
  <a href="#de">Deutsch</a>
</p>

# Flucti

Gestor de tasques minimalista, net i ordenat. La pantalla d'inici mostra l'hora amb segons, una salutació i la data, i el fons canvia amb el cel real del lloc on ets: l'hora, l'època de l'any i el temps atmosfèric. En lliscar cap avall apareixen les teves llistes de tasques. En entrar o recarregar sempre es comença a la pantalla de l'hora.

Funciona **només al teu navegador**: no hi ha servidor ni comptes, i les tasques es guarden en aquest dispositiu.

## Què fa

- **Cel dinàmic.** El color de fons segueix la posició real del sol (hora blava, hora daurada, dia i nit) segons la teva ubicació, i canvia amb el temps: sol, núvols, pluja, neu, tempesta amb llamps i boira.
- **Llistes.** Es creen amb el botó **Nou**, que obre un menú amb dos tipus (vegeu *Llistes dependents*). Cada llista és un requadre amb les seves tasques a dins, a tota l'amplada de la pantalla amb marges sempre iguals. En pantalles grans hi ha dues columnes que es reparteixen **per alçada**, sense canviar l'ordre: si la primera llista és tan llarga com tres de buides, va sola a l'esquerra i les altres a la dreta. En les petites hi ha una sola columna. **Es poden moure** arrossegant la nansa (⋮⋮) del seu títol (o amb les fletxes del teclat sobre la nansa): les columnes es tornen a igualar soles. **Un clic a la nansa fixa la llista** (el símbol canvia a una xinxeta): les fixades conserven la columna i la fila quan les altres es reparteixen soles, no s'arrosseguen i es deixen anar amb un altre clic. **En prémer el títol** la llista s'obre a pantalla completa (fletxa o Esc per tornar). Per defecte n'hi ha una que es diu "Actual"; es creen amb el requadre de "Nova llista". Es poden ocultar, canviar de nom i eliminar; les amagades surten com a **xips** a dalt de tot i en prémer-ne un s'obre aquella llista. A les opcions de cada llista hi ha quatre apartats: **Paràmetres**, **Aspecte**, **Ordre** i **Ressaltat**, a més de decidir si es mostren les tasques completades.
- **Llistes dependents.** No tenen tasques pròpies ni se'ls n'afegeixen: mostren les d'altres llistes independents. A les seves opcions hi ha un apartat **Origen** on marques de quines llistes surten les tasques i els **requisits** que han de complir (les mateixes condicions que el ressaltat). No se'ls afegeixen paràmetres: tenen tots els diferents que hi hagi a les llistes d'origen (els que coincideixen en tipus i nom compten com un), i amb ells configures els requisits, l'aspecte, l'ordre i el ressaltat; en ordenar per **llista d'origen** hi ha tres opcions: com el menú, a l'inrevés o **personalitzat** (s'arrosseguen les llistes d'origen fins a deixar-les en l'ordre que vulguis). Completar o editar una tasca des d'una dependent actua sobre la tasca real, a la seva llista.
- **Horaris.** Un tercer tipus de bloc al menú **Nou** (al costat de les llistes independents i dependents). És un calendari per dies i hores, semblant al de Google Calendar: es veuen **1 dia al menú i 7 (una setmana, des del dilluns) ampliat**, o els que triïs a les seves opcions (cada vista té el seu ajust), i es navega amb les fletxes (el rang de dates torna a avui). Es mou, s'oculta, es canvia de nom i s'elimina com una llista. Un **període** es crea prement un buit de l'horari (o el botó **+**) i porta per defecte **títol**, **període** (data i hora d'inici i final, o *tot el dia*; si mous l'inici, el final es mou igual) i **color**. Els seus paràmetres s'editen, es treuen (menys el període) i s'amplien com els de les llistes, i l'apartat *Aspecte* decideix com es veu cadascun dins del període.
  - **Veure i moure.** Una línia marca l'hora actual. Cada període fa exactament el que dura (comença i acaba just a la línia de la seva hora) i, si és tan baix que no hi cap ni una línia de text, es treu el text (el nom surt en passar el ratolí). L'alçada del bloc es canvia arrossegant la seva aresta inferior; el zoom de les hores, amb **Majús + roda**. A pantalla completa les fletxes es queden fixes a dalt encara que baixis per l'horari. Les fletxes simples mouen el que es veu **un dia** (també en veure una setmana, d'un en un) i les dobles **un mes**, i tots dos salts es poden canviar a les opcions de l'horari (N dies, setmanes o mesos), i en prémer les dates s'obre un calendari (amb fletxes de mes i d'any) per anar a qualsevol dia; el botó **Ara** torna a avui i baixa fins a la línia de l'hora actual.
  - **Arrossegar i editar.** Els períodes amb hora s'**arrosseguen** per canviar-los l'hora (de 5 en 5 minuts) o el dia; en pantalles tàctils, amb una pulsació llarga. En editar un període que es repeteix (des de la seva finestra o arrossegant-lo) es pregunta si el canvi és **només per a aquell dia**, **per a aquell i els següents** o **per a tots**.
  - **Temporitzadors.** En afegir un període, un selector de dalt permet triar entre **Període** i **Temporitzador**: es programa per a un dia (i hora, o tot el dia), amb una durada en hores, minuts i segons i un títol. Si el programes per a avui, vol dir que avui hi has de dedicar aquest temps en total: es pot **iniciar, aturar i continuar** quan vulguis (des de la seva pantalla completa, des de l'horari o des del menú lateral de l'hora). La casella **sense pausa** impedeix aturar-lo. Un botó de xinxeta a cada temporitzador el **manté a la vista fora de Flucti**, en una finestra flotant de la mida justa del xip que queda per sobre de tot i amb la qual s'atura o continua (el marc de la finestra el posa el navegador); a *Ajustos → General* es tria en quin lloc de la pantalla es col·loca (a dalt o a baix, esquerra, centre o dreta). Només funciona en navegadors basats en Chromium (Chrome, Edge…), en ordinador. Els que estan en marxa surten al menú lateral de l'hora, amb el seu nom, el temps que queda i el botó d'aturar o continuar; un punt del color del temporitzador parpelleja a poc a poc a la seva esquerra mentre està en marxa. Un temporitzador es pot **repetir** (cada repetició porta el seu propi temps: en iniciar-la passa a ser un temporitzador propi) però no porta tasques. L'hora sempre queda al centre vertical de la pantalla. En acabar un temporitzador **sona una alarma** (per defecte, «pip pip pip»): a les opcions de cada horari se'n tria una altra (o cap), es prova i es poden **carregar alarmes pròpies** (fitxers d'àudio de fins a 1 MB) o **crear-les amb l'editor de piulets** (diversos piulets amb el to, la durada, el volum i la pausa que vulguis, repetits les vegades que vulguis); les alarmes carregades són les mateixes per a tots els horaris, es desen només en aquest navegador i no entren a la còpia de seguretat.
  - **Menú d'"ara".** A la pantalla de l'hora hi ha una barra fina a la vora dreta (es ressalta en acostar el cursor, a l'alçada que sigui): en prémer-la surt un panell d'un terç de la pantalla i l'hora ocupa la resta. La seva **amplada es canvia arrossegant-ne la vora** (es recorda), i amb ell obert es pot baixar a les llistes com sempre (el menú es tanca sol en fer-ho); es tanca amb la mateixa barra o amb Esc. Mostra d'un cop d'ull els **temporitzadors actius** (xips amb el seu botó d'aturar o continuar) i els **períodes actius**, també els de tot el dia (requadres amb la franja del seu color, el seu horari i el que falta perquè acabin). Prémer qualsevol obre la seva finestra d'edició. El panell fa servir els colors del tema (es llegeix igual amb fons clars i foscos) i cada període porta una franja del seu color. A l'horari mateix, cada temporitzador té a la dreta del seu temps un botó d'**aturar o continuar**. I a les opcions de l'horari es tria si es veuen **els períodes que ja han passat** i **els temporitzadors acabats o passats** (un temporitzador en marxa mai s'oculta).
  - **Períodes.** Es poden **repetir** (cada N dies, setmanes, mesos o anys, o certs dies de la setmana) i, com les tasques recurrents, tenir un **final**: per sempre (per defecte), fins a una data o un nombre de vegades. Els períodes **de tot el dia** amb tasques surten plegats (mostren quantes en tenen) i es despleguen amb la seva fletxa. Prémer un període l'obre a pantalla completa, amb les seves tasques amb l'aspecte de la seva llista; des d'allà s'edita.
  - **Eliminar.** Eliminar una tasca o un període obre una finestra al centre de la pantalla per confirmar. En un període recurrent es tria entre eliminar **només el d'aquell dia**, **aquell dia i els següents** o **tots**.
  - **Tasques i llistes en un període.** El botó **Afegir a un horari** és a les opcions de cada tasca (i a les de cada llista): obre un menú amb els horaris (i *Nou horari*); en triar-ne un s'obre i es prem el període on va (en un buit lliure es crea un període nou amb ella a dins). Si el període **es repeteix**, es pregunta si s'afegeix **només al període d'aquell dia** (aquella repetició passa a ser un període propi, com en eliminar només un dia) o **a tots els períodes**. A un període se li poden assignar **llistes** (també des de la mateixa llista): les seves tasques surten soles, amb l'ordre de cada llista. Sense llistes assignades, les tasques soltes s'ordenen alfabèticament o a l'inrevés. **Les tasques recurrents només surten els dies que els toca** (si et dutxes dilluns, dimecres i dissabte, només apareixen en els períodes d'aquells dies, no en els altres); en els dies futurs només es veuen, i una repetició ja feta es veu com a completada. Les tasques es completen des del període i es completen també a la seva llista. A les opcions d'un horari, la pestanya **Tasques** decideix quins paràmetres es veuen a les tasques dels seus períodes, com (títol, descripció, dada, etiqueta, etiqueta de color o ocult) i en quin ordre, igual que l'aspecte d'una llista; mentre no es canviï, el període mostra només el nom i, a pantalla completa, cada tasca conserva l'aspecte de la seva llista. A la vista a pantalla completa d'un període, el botó de l'ull mostra o oculta les tasques completades (per defecte, ocultes).
- **Tasques.** Escriu el títol al requadre de la llista i prem **+** per desar-la, o obre els seus **paràmetres** (botó del costat) per completar més dades. Si falta un paràmetre obligatori no es desa i s'avisa de quin és.
  - Els camps de **text llarg** (com la descripció) admeten negreta, cursiva, ratllat i llistes, i recorden l'alçada on els vas deixar.
  - *Úniques*: descripció, data de venciment (hora opcional), data de planificació (opcional) i energia (alta, mitjana o baixa).
  - *Recurrents*: el mateix, més cada quant es repeteix (cada N dies, setmanes, mesos o anys) o en quins dies de la setmana. En completar-les passen a la seva data següent. Es tria **fins quan es repeteixen**: per sempre (per defecte), fins a una data (només es poden triar dies en què la tasca es repeteix) o un nombre de vegades; en fer l'última, la tasca queda completada (i es pot recuperar desmarcant-la).
  - A la finestra d'una tasca hi ha un botó per **eliminar-la** (demana confirmació en una finestra).
  - El **ressaltat** el decideix cada llista (apartat *Ressaltat*): condicions sobre els seus paràmetres (la data és anterior a avui, és avui, és posterior a avui, és fa o d'aquí a N dies —o d'allà cap enrere o cap endavant—, és buida…, l'energia és alta, conté un text…), que es compleixin totes o alguna, amb el color que triïs i, si vols, parpelleig. Per defecte es ressalten les que vencen demà.
  - En completar una tasca es **marca, no s'esborra**: es pot mostrar o ocultar des de les opcions de la llista i recuperar desmarcant-la.
- **Ordre per llista.** Per defecte: primer les que vencen abans i, a igual data, les que més energia suposen. Es pot canviar a les opcions de cada llista.
- **Paràmetres per llista.** Cada llista té els seus i canviar-los no afecta les altres. A *Ajustos → Paràmetres per defecte* es trien els que reben les llistes **noves** (al principi, els de sempre). En els paràmetres es tria en quins tipus de tasca apareix cadascun i si és obligatori, es poden afegir els propis (text, text llarg, número, data, llista desplegable o sí/no; els d'altres llistes s'ofereixen a sota amb un **+**), editar el nom i les opcions dels propis i treure qualsevol excepte el títol. **Totes les llistes desplegables, també l'energia, s'editen amb un editor d'opcions**: una fila per opció amb el seu color, el seu nom i botons per pujar-la o treure-la (Retorn en un nom obre una altra opció a sota). El color de cada opció es veu com un punt al costat del text, en el contorn de l'etiqueta, en el farciment de l'etiqueta de color i en les barres de l'energia; la primera opció és la "més gran" en ordenar. Les dades que ja tenien les tasques no es perden en treure un paràmetre: es poden restaurar.
- **Aspecte dels paràmetres.** A l'apartat *Aspecte* de cada llista es tria com es veu cada paràmetre: **títol**, **descripció**, **dada** (text petit, com ara), **etiqueta** (paraula amb contorn), **etiqueta de color** (emplenada del color que triïs) o **ocult**, i es canvia l'ordre en què apareixen. Les dades i etiquetes seguides s'ajunten en una mateixa fila.
- **Ajustos.** Quatre apartats: *General*, *Paràmetres per defecte*, *Llistes* i *Quant a*. A *General* es tria el **color de fons de l'aplicació** (seguir el sol, seguir el cel —sol i temps, com fins ara—, blanc o negre) i on es veu la finestra flotant dels temporitzadors.
- **Còpia de seguretat.** A *Ajustos* hi ha dos botons: **Exportar** descarrega un fitxer `.json` amb totes les tasques, llistes, paràmetres, aspecte i l'idioma; **Importar** el carrega en un altre navegador o dispositiu (demana confirmació, desa abans una còpia del que hi havia a `flucti:data:v1:before-import` i es pot desfer amb `Ctrl+Z`). Es fa servir JSON i no CSV perquè conserva tota l'estructura. A *Ajustos → General* també es pot activar una **còpia automàtica**: tries un fitxer una vegada i Flucti el torna a escriure cada cert temps (cada N minuts, hores o dies, com vulguis; sempre el mateix fitxer). Només en navegadors basats en Chromium, i el navegador pot demanar permís de nou en obrir Flucti.
- **Novetats.** En entrar després d'una actualització apareix una finestra amb el que hi ha de nou: la versió, el seu nom, la data i la descripció (les del `changelog.js`; si t'has saltat diverses versions, surten totes).
- **Quatre idiomes:** espanyol, català, anglès i alemany. Tots els textos són a `languages.js` i es poden editar a mà.

## Fitxers

| Fitxer | Què és |
|---|---|
| `index.html` | Estructura de la pàgina i finestres |
| `style.css` | Estils i paletes del cel |
| `script.js` | Rellotge, cel, temps atmosfèric i desplaçament entre pantalles |
| `tasks.js` | Tasques, llistes, horaris, paràmetres (per llista), aspecte, ordre i recurrències |
| `ui.js` | Components propis: desplegables (amb color per opció), calendari, rellotge per triar l'hora, editor de text amb format i lliscador |
| `i18n.js` | Lògica d'idiomes i utilitats comunes |
| `languages.js` | Idiomes i traduccions (l'únic fitxer que cal tocar per canviar textos) |
| `changelog.js` | Registre de versions de Flucti; l'última és la versió que es veu a la pantalla de tasques |

## Utilitzar-lo

No cal instal·lar res: n'hi ha prou de servir la carpeta amb qualsevol servidor estàtic (per exemple l'extensió Live Server de VS Code, o `python3 -m http.server`) i obrir `index.html`. També funciona a **GitHub Pages**.

Si obres `index.html` directament com a fitxer, el navegador pot bloquejar la ubicació; en aquest cas l'app fa servir Igualada com a lloc per defecte.

## Les teves dades

Tot es guarda a `localStorage`, en aquest navegador i dispositiu. Si esborres les dades del lloc, es perden les tasques, i no se sincronicen entre dispositius.

**Les actualitzacions no esborren tasques.** Quan canvia el format de les dades, l'app desa abans una còpia exacta del que hi havia (`flucti:data:v1:backup-v2`, `…:corrupt` si les dades no es podien llegir) i migra sense descartar cap tasca. En passar a paràmetres per llista, cada llista existent conserva els paràmetres que tenia i es veu igual que abans.

## Provar el cel des de la consola

```js
testSky({ weather: "storm", time: "21:30", place: "tokyo" })
testSky("help")   // mostra totes les opcions
testSky()         // torna a l'estat real
```

Durant 60 segons (o els que indiquis a `duration`) la pàgina fa cas del que demanis. Les dates de les tasques (per exemple, què venç "demà") segueixen també aquesta hora de prova.

## Crèdits

- Dades del temps: [Open-Meteo](https://open-meteo.com/) (llicència [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). El seu ús gratuït és només per a projectes no comercials.
- Tipografia: [Manrope](https://fonts.google.com/specimen/Manrope) (SIL Open Font License), servida per Google Fonts.

## Llicència

Per definir.

---

<a id="en"></a>

<p align="center">
  <a href="#es">Español</a> &nbsp;·&nbsp;
  <a href="#ca">Català</a> &nbsp;·&nbsp;
  <a href="#en"><strong>English</strong></a> &nbsp;·&nbsp;
  <a href="#de">Deutsch</a>
</p>

# Flucti

Minimalist, clean, and tidy task manager. The home screen shows the time with seconds, a greeting, and the date, and the background changes with the real sky where you are: time of day, season, and weather. Swiping down reveals your task lists. Opening or reloading always starts on the clock screen.

It runs **only in your browser**: there is no server or accounts, and tasks are stored on this device.

## What it does

- **Dynamic sky.** The background color follows the real position of the sun (blue hour, golden hour, day, and night) based on your location, and changes with the weather: sun, clouds, rain, snow, thunderstorm with lightning, and fog.
- **Lists.** Created with the **New** button, which opens a menu with two types (see *Dependent lists*). Each list is a box containing its tasks, full screen width with consistent margins. On large screens there are two columns distributed **by height**, without changing order: if the first list is as tall as three empty ones, it goes alone on the left and the others on the right. On small screens there is a single column. **They can be moved** by dragging the handle (⋮⋮) on their title (or with the keyboard arrows on the handle): columns rebalance automatically. **One click on the handle pins the list** (the icon changes to a pin): pinned lists keep their column and row when others rebalance, cannot be dragged, and unpin with another click. **Clicking the title** opens the list full screen (arrow or Esc to go back). By default there is one named "Current"; new ones are created from the "New list" box. They can be hidden, renamed, and deleted; hidden ones show up as **chips** at the very top, and clicking one opens that list. Each list's options have four sections: **Parameters**, **Appearance**, **Order**, and **Highlight**, plus a toggle for whether completed tasks are shown.
- **Dependent lists.** They have no tasks of their own and none are added to them: they display tasks from other independent lists. Their options include a **Source** section where you check which lists supply tasks and the **requirements** they must meet (the same conditions as highlighting). No parameters are added to them: they inherit every distinct parameter present in the source lists (matching type and name count as one), and you use them to configure requirements, appearance, order, and highlighting; when sorting by **source list** there are three options: menu order, reversed, or **custom** (drag source lists into the order you want). Completing or editing a task from a dependent list acts on the real task in its own list.
- **Schedules.** A third block type in the **New** menu (alongside independent and dependent lists). It is a day-and-hour calendar similar to Google Calendar: it shows **1 day in the menu and 7 (one week, starting Monday) expanded**, or whatever you choose in its options (each view has its own setting), and you navigate with arrows (the date range returns to today). It moves, hides, renames, and deletes like a list. A **period** is created by clicking an empty slot in the schedule (or the **+** button) and defaults to **title**, **period** (start and end date/time, or *all day*; moving the start moves the end by the same amount), and **color**. Its parameters are edited, removed (except the period), and expanded like list parameters, and *Appearance* decides how each one looks inside the period.
  - **Viewing and moving.** A line marks the current time. Each period is sized to its exact duration (starting and ending right on its hour line), and if it is too short to fit even one line of text, the text is hidden (its name shows on hover). Block height is changed by dragging its bottom edge; hour zoom, with **Shift + scroll**. In full screen, arrows stay pinned at the top even as you scroll the schedule. Single arrows move the view **one day** (even in week view, one by one) and double arrows **one month**, and both jumps can be changed in schedule options (N days, weeks, or months); clicking the dates opens a calendar (with month and year arrows) to jump to any day; the **Now** button returns to today and scrolls to the current-time line.
  - **Dragging and editing.** Periods with a time are **dragged** to change their time (in 5-minute steps) or their day; on touch screens, with a long press. When you edit a repeating period (from its dialog or by dragging it), it asks whether the change applies **only to that day**, **to that day and the following ones**, or **to all of them**.
  - **Timers.** When adding a period, a selector at the top lets you choose between **Period** and **Timer**: it is scheduled for a day (and time, or all day), with a duration in hours, minutes, and seconds and a title. If you schedule it for today, it means you must spend that much time on it today in total: you can **start, pause, and resume** it whenever you like (from its full-screen view, from the schedule, or from the clock screen's side menu). The **no pause** checkbox prevents pausing it. A pin button on each timer **keeps it in view outside Flucti**, in a floating window sized to just the chip that stays on top of everything and lets you pause or resume it (the window frame is provided by the browser); in *Settings → General* you choose where on the screen it goes (top or bottom, left, center or right). It only works in Chromium-based browsers (Chrome, Edge…) on a computer. Running timers appear in the side menu of the clock screen, with their name, the time left, and a pause/resume button; a dot in the timer's color blinks slowly to its left while it runs. A timer can **repeat** (each repetition has its own time: starting it turns it into its own timer) but carries no tasks. The time always stays at the vertical center of the screen. When a timer ends, **an alarm sounds** ("beep beep beep" by default): in each schedule's options you pick another one (or none), test it, and can **load your own alarms** (audio files up to 1 MB) or **build them with the beep editor** (several beeps with the tone, length, volume, and pause you want, repeated as many times as you like); loaded alarms are shared by all schedules, stored only in this browser, and not part of the backup.
  - **"Now" menu.** On the clock screen there is a thin bar on the right edge (it highlights when you move the cursor near it, at any height): clicking it slides out a panel one third of the screen wide and the time takes the rest. Its **width changes by dragging its edge** (it is remembered), and with it open you can still go down to the lists as usual (the menu closes by itself when you do); close it with the same bar or Esc. It shows at a glance the **active timers** (chips with their pause/resume button) and the **active periods**, including all-day ones (boxes with a stripe in their color, their hours, and how long until they end). Clicking any of them opens its edit dialog. The panel uses the theme colors (it reads the same on light and dark backgrounds) and each period carries a stripe in its color. In the schedule itself, each timer has a **pause/resume** button to the right of its time. And in the schedule's options you choose whether to show **periods that have already passed** and **finished or past timers** (a running timer is never hidden).
  - **Periods.** They can **repeat** (every N days, weeks, months, or years, or on specific days of the week) and, like recurring tasks, have an **end**: forever (default), until a date, or a number of times. **All-day** periods with tasks start collapsed (showing how many they have) and expand with their arrow. Clicking a period opens it full screen, with its tasks using their list's appearance; you edit it from there.
  - **Deleting.** Deleting a task or period opens a centered confirmation dialog. For a recurring period you choose between deleting **only that day's**, **that day and following**, or **all**.
  - **Tasks and lists in a period.** The **Add to a schedule** button is in each task's options (and each list's): it opens a menu with your schedules (and *New schedule*); picking one opens it and you click the period it belongs in (in an empty slot, a new period is created with it inside). If the period **repeats**, it asks whether to add it **only to that day's period** (that occurrence becomes its own period, just like deleting a single day) or **to all periods**. **Lists** can be assigned to a period (also from the list itself): their tasks appear automatically, in each list's order. Without assigned lists, standalone tasks sort alphabetically or in reverse. **Recurring tasks only appear on the days they are due** (if you shower Monday, Wednesday, and Saturday, they only show in those days' periods, not others); on future days they are only visible, and an already-done occurrence looks completed. Tasks are completed from the period and also completed in their list. In a schedule's options, the **Tasks** tab decides which parameters appear on tasks inside its periods, how (title, description, data, tag, color tag, or hidden), and in what order, just like a list's appearance; until changed, the period shows only the name, and in full screen each task keeps its list's appearance. In a period's full-screen view, the eye button shows or hides completed tasks (hidden by default).
- **Tasks.** Type the title in the list's box and press **+** to save it, or open its **parameters** (next button) to fill in more fields. If a required parameter is missing, it does not save and tells you which one it is.
  - **Long-text** fields (like description) support bold, italic, strikethrough, and lists, and remember the height you left them at.
  - *One-off*: description, due date (optional time), planning date (optional), and energy (high, medium, or low).
  - *Recurring*: same, plus how often it repeats (every N days, weeks, months, or years) or on which days of the week. Completing them advances to their next date. You choose **until when they repeat**: forever (default), until a date (only days on which the task repeats can be picked), or a number of times; after the last one, the task is completed (and can be restored by unchecking it).
  - A task's dialog has a button to **delete it** (asks for confirmation in a dialog).
  - **Highlighting** is decided by each list (*Highlight* section): conditions on its parameters (date is before today, is today, is after today, is N days ago or from now —or backwards/forwards from there—, is empty…, energy is high, contains text…), all or any matching, with your chosen color and, optionally, blinking. By default, tasks due tomorrow are highlighted.
  - Completing a task **checks it off, not deletes it**: you can show or hide it from the list's options and restore it by unchecking.
- **Order per list.** Default: earliest due date first, and for equal dates, highest energy. Can be changed in each list's options.
- **Parameters per list.** Each list has its own, and changing them does not affect others. Under *Settings → Default parameters* you choose what **new** lists get (initially, the usual ones). In parameters you choose which task types each one appears in and whether it is required; you can add your own (text, long text, number, date, dropdown, or yes/no; those from other lists are offered below with a **+**), edit the name and options of your own, and remove any except the title. **All dropdowns, including energy, are edited with an options editor**: one row per option with its color, name, and buttons to move up or remove (Enter in a name opens another option below). Each option's color appears as a dot next to the text, in the tag outline, in the color-tag fill, and in energy bars; the first option is the "highest" when sorting. Data tasks already had is not lost when removing a parameter: it can be restored.
- **Parameter appearance.** In each list's *Appearance* section you choose how each parameter is shown: **title**, **description**, **data** (small text, as before), **tag** (outlined word), **color tag** (filled with your chosen color), or **hidden**, and change their display order. Consecutive data items and tags merge into a single row.
- **Settings.** Four sections: *General*, *Default parameters*, *Lists*, and *About*. In *General* you choose the **app background color** (follow the sun, follow the sky —sun and weather, as before—, white, or black) and where the timers' floating window goes.
- **Backup.** In *Settings* there are two buttons: **Export** downloads a `.json` file with all tasks, lists, parameters, appearance, and language; **Import** loads it into another browser or device (asks for confirmation, first saves a copy of what was in `flucti:data:v1:before-import`, and can be undone with `Ctrl+Z`). JSON is used instead of CSV because it preserves the full structure. In *Settings → General* you can also turn on an **automatic backup**: you choose a file once and Flucti rewrites it every so often (every N minutes, hours, or days, as you like; always the same file). Only in Chromium-based browsers, and the browser may ask for permission again when you open Flucti.
- **What's new.** When you open Flucti after an update, a window shows what is new: the version, its name, the date, and the description (from `changelog.js`; if you skipped several versions, all of them are shown).
- **Four languages:** Spanish, Catalan, English, and German. All texts live in `languages.js` and can be edited by hand.

## Files

| File | What it is |
|---|---|
| `index.html` | Page structure and dialogs |
| `style.css` | Styles and sky palettes |
| `script.js` | Clock, sky, weather, and screen transitions |
| `tasks.js` | Tasks, lists, schedules, parameters (per list), appearance, order, and recurrences |
| `ui.js` | Custom components: dropdowns (with color per option), calendar, time picker, formatted text editor, and slider |
| `i18n.js` | Language logic and shared utilities |
| `languages.js` | Languages and translations (the only file you need to touch to change texts) |
| `changelog.js` | Flucti version log; the latest is the version shown on the tasks screen |

## Using it

No installation needed: just serve the folder with any static server (for example VS Code's Live Server extension, or `python3 -m http.server`) and open `index.html`. It also works on **GitHub Pages**.

If you open `index.html` directly as a file, the browser may block location access; in that case the app uses Igualada as the default place.

## Your data

Everything is stored in `localStorage`, in this browser and device. Clearing site data loses your tasks, and they do not sync across devices.

**Updates do not delete tasks.** When the data format changes, the app first saves an exact copy of what was there (`flucti:data:v1:backup-v2`, `…:corrupt` if data could not be read) and migrates without discarding any task. When moving to per-list parameters, each existing list keeps its parameters and looks the same as before.

## Testing the sky from the console

```js
testSky({ weather: "storm", time: "21:30", place: "tokyo" })
testSky("help")   // shows all options
testSky()         // returns to real state
```

For 60 seconds (or whatever you pass in `duration`), the page follows what you request. Task dates (for example, what is due "tomorrow") also follow that test time.

## Credits

- Weather data: [Open-Meteo](https://open-meteo.com/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) license). Free use is for non-commercial projects only.
- Typography: [Manrope](https://fonts.google.com/specimen/Manrope) (SIL Open Font License), served by Google Fonts.

## License

TBD.

---

<a id="de"></a>

<p align="center">
  <a href="#es">Español</a> &nbsp;·&nbsp;
  <a href="#ca">Català</a> &nbsp;·&nbsp;
  <a href="#en">English</a> &nbsp;·&nbsp;
  <a href="#de"><strong>Deutsch</strong></a>
</p>

# Flucti

Minimalistischer, sauberer und aufgeräumter Aufgabenmanager. Der Startbildschirm zeigt die Uhrzeit mit Sekunden, eine Begrüßung und das Datum, und der Hintergrund ändert sich mit dem echten Himmel an deinem Standort: Tageszeit, Jahreszeit und Wetter. Beim Wischen nach unten erscheinen deine Aufgabenlisten. Beim Öffnen oder Neu Laden startet die App immer auf dem Uhr-Bildschirm.

Sie läuft **nur in deinem Browser**: Es gibt weder Server noch Konten, und Aufgaben werden auf diesem Gerät gespeichert.

## Was sie tut

- **Dynamischer Himmel.** Die Hintergrundfarbe folgt der echten Sonnenposition (blaue Stunde, goldene Stunde, Tag und Nacht) anhand deines Standorts und ändert sich mit dem Wetter: Sonne, Wolken, Regen, Schnee, Gewitter mit Blitzen und Nebel.
- **Listen.** Sie werden über den Button **Neu** erstellt, der ein Menü mit zwei Typen öffnet (siehe *Abhängige Listen*). Jede Liste ist ein Kasten mit ihren Aufgaben darin, über die volle Bildschirmbreite mit stets gleichen Rändern. Auf großen Bildschirmen gibt es zwei Spalten, die **nach Höhe** verteilt werden, ohne die Reihenfolge zu ändern: Ist die erste Liste so lang wie drei leere, steht sie allein links und die anderen rechts. Auf kleinen Bildschirmen gibt es eine Spalte. **Sie lassen sich verschieben**, indem man den Griff (⋮⋮) am Titel zieht (oder mit den Pfeiltasten auf dem Griff): Die Spalten gleichen sich automatisch wieder aus. **Ein Klick auf den Griff fixiert die Liste** (das Symbol wird zu einer Pinnnadel): Fixierte Listen behalten Spalte und Zeile, wenn sich die anderen neu verteilen, lassen sich nicht ziehen und werden mit einem weiteren Klick gelöst. **Ein Klick auf den Titel** öffnet die Liste im Vollbild (Pfeil oder Esc zum Zurückkehren). Standardmäßig gibt es eine namens „Aktuell“; neue entstehen über das Feld „Neue Liste“. Sie lassen sich ausblenden, umbenennen und löschen; ausgeblendete erscheinen ganz oben als **Chips**, und ein Klick darauf öffnet die Liste. In den Optionen jeder Liste gibt es vier Bereiche: **Parameter**, **Darstellung**, **Reihenfolge** und **Hervorhebung**, plus die Wahl, ob erledigte Aufgaben angezeigt werden.
- **Abhängige Listen.** Sie haben keine eigenen Aufgaben und bekommen keine hinzugefügt: Sie zeigen Aufgaben aus anderen, unabhängigen Listen. In ihren Optionen gibt es den Bereich **Quelle**, in dem du markierst, aus welchen Listen die Aufgaben stammen und welche **Anforderungen** sie erfüllen müssen (dieselben Bedingungen wie bei der Hervorhebung). Es werden ihnen keine Parameter hinzugefügt: Sie enthalten alle unterschiedlichen Parameter aus den Quelllisten (gleicher Typ und Name zählen als einer), und damit konfigurierst du Anforderungen, Darstellung, Reihenfolge und Hervorhebung; beim Sortieren nach **Quellliste** gibt es drei Optionen: wie im Menü, umgekehrt oder **benutzerdefiniert** (Quelllisten bis zur gewünschten Reihenfolge ziehen). Das Erledigen oder Bearbeiten einer Aufgabe aus einer abhängigen Liste wirkt auf die echte Aufgabe in ihrer Liste.
- **Zeitpläne.** Ein dritter Blocktyp im **Neu**-Menü (neben unabhängigen und abhängigen Listen). Ein Kalender nach Tagen und Stunden, ähnlich wie Google Calendar: Er zeigt **1 Tag im Menü und 7 (eine Woche, ab Montag) erweitert** – oder was du in den Optionen wählst (jede Ansicht hat ihre eigene Einstellung) – und man navigiert mit Pfeilen (der Datumsbereich kehrt zu heute zurück). Er lässt sich wie eine Liste verschieben, ausblenden, umbenennen und löschen. Ein **Zeitraum** entsteht durch Klick auf eine freie Stelle im Zeitplan (oder den **+**-Button) und hat standardmäßig **Titel**, **Zeitraum** (Start- und Enddatum/-uhrzeit oder *ganztägig*; verschiebst du den Start, wandert das Ende mit) und **Farbe**. Seine Parameter werden wie bei Listen bearbeitet, entfernt (außer dem Zeitraum) und erweitert, und *Darstellung* legt fest, wie jeder im Zeitraum aussieht.
  - **Anzeigen und verschieben.** Eine Linie markiert die aktuelle Uhrzeit. Jeder Zeitraum ist exakt so lang wie seine Dauer (beginnt und endet genau auf der Stundenlinie); ist er so niedrig, dass nicht einmal eine Textzeile passt, wird der Text ausgeblendet (der Name erscheint beim Darüberfahren). Die Blockhöhe ändert sich durch Ziehen am unteren Rand, der Stunden-Zoom mit **Umschalt + Mausrad**. Im Vollbild bleiben die Pfeile oben fixiert, auch wenn du durch den Zeitplan scrollst. Einfache Pfeile verschieben die Ansicht **um einen Tag** (auch in der Wochenansicht einzeln), doppelte **um einen Monat**; beide Sprünge lassen sich in den Zeitplan-Optionen ändern (N Tage, Wochen oder Monate). Ein Klick auf das Datum öffnet einen Kalender (mit Monats- und Jahrespfeilen) für jeden beliebigen Tag; der Button **Jetzt** kehrt zu heute zurück und scrollt zur Linie der aktuellen Uhrzeit.
  - **Ziehen und bearbeiten.** Zeiträume mit Uhrzeit werden **gezogen**, um ihre Uhrzeit (in 5-Minuten-Schritten) oder ihren Tag zu ändern; auf Touchscreens mit langem Drücken. Beim Bearbeiten eines sich wiederholenden Zeitraums (über sein Fenster oder durch Ziehen) wird gefragt, ob die Änderung **nur für diesen Tag**, **für diesen und die folgenden** oder **für alle** gilt.
  - **Timer.** Beim Hinzufügen eines Zeitraums lässt sich oben zwischen **Zeitraum** und **Timer** wählen: Er wird für einen Tag (und eine Uhrzeit oder ganztägig) geplant, mit einer Dauer in Stunden, Minuten und Sekunden und einem Titel. Planst du ihn für heute, heißt das, dass du heute insgesamt so viel Zeit dafür aufwenden musst: Du kannst ihn jederzeit **starten, anhalten und fortsetzen** (im Vollbild, im Zeitplan oder im Seitenmenü des Uhr-Bildschirms). Das Kästchen **ohne Pause** verhindert das Anhalten. Ein Pin-Button an jedem Timer **hält ihn außerhalb von Flucti im Blick**, in einem schwebenden Fenster genau in der Größe des Chips, das über allem bleibt und mit dem man ihn anhält oder fortsetzt (den Fensterrahmen liefert der Browser); unter *Einstellungen → Allgemein* wählst du, wo auf dem Bildschirm es erscheint (oben oder unten, links, Mitte oder rechts). Das funktioniert nur in Chromium-basierten Browsern (Chrome, Edge …) auf dem Computer. Laufende Timer erscheinen im Seitenmenü des Uhr-Bildschirms, mit Namen, verbleibender Zeit und einem Button zum Anhalten oder Fortsetzen; ein Punkt in der Farbe des Timers blinkt links davon langsam, solange er läuft. Ein Timer kann sich **wiederholen** (jede Wiederholung hat ihre eigene Zeit: Beim Starten wird sie zu einem eigenen Timer), enthält aber keine Aufgaben. Die Uhrzeit bleibt immer in der vertikalen Mitte des Bildschirms. Wenn ein Timer endet, **ertönt ein Alarm** (standardmäßig „piep piep piep“): In den Optionen jedes Zeitplans wählst du einen anderen (oder keinen), testest ihn und kannst **eigene Alarme laden** (Audiodateien bis 1 MB) oder **mit dem Piepton-Editor erstellen** (mehrere Pieptöne mit Ton, Länge, Lautstärke und Pause nach Wahl, beliebig oft wiederholt); geladene Alarme gelten für alle Zeitpläne, werden nur in diesem Browser gespeichert und sind nicht Teil der Sicherung.
  - **„Jetzt“-Menü.** Auf dem Uhr-Bildschirm gibt es am rechten Rand eine dünne Leiste (sie wird hervorgehoben, wenn man den Cursor nähert, in jeder Höhe): Ein Klick öffnet ein Panel mit einem Drittel der Bildschirmbreite, und die Uhrzeit nimmt den Rest ein. Seine **Breite ändert sich durch Ziehen am Rand** (sie wird gemerkt), und bei geöffnetem Menü kommt man wie gewohnt zu den Listen (das Menü schließt sich dabei von selbst); geschlossen wird es mit derselben Leiste oder Esc. Es zeigt auf einen Blick die **aktiven Timer** (Chips mit Anhalten-/Fortsetzen-Button) und die **aktiven Zeiträume**, auch ganztägige (Kästen mit Streifen in ihrer Farbe, ihren Zeiten und der Restzeit bis zum Ende). Ein Klick auf eines öffnet sein Bearbeitungsfenster. Das Panel nutzt die Farben des Themas (es ist auf hellem wie dunklem Hintergrund gleich gut lesbar), und jeder Zeitraum hat einen Streifen in seiner Farbe. Im Zeitplan selbst hat jeder Timer rechts neben seiner Zeit einen Button zum **Anhalten oder Fortsetzen**. Und in den Zeitplan-Optionen wählst du, ob **bereits vergangene Zeiträume** und **beendete oder vergangene Timer** angezeigt werden (ein laufender Timer wird nie ausgeblendet).
  - **Zeiträume.** Sie können sich **wiederholen** (alle N Tage, Wochen, Monate oder Jahre oder an bestimmten Wochentagen) und wie wiederkehrende Aufgaben ein **Ende** haben: unbegrenzt (Standard), bis zu einem Datum oder eine Anzahl Male. **Ganztägige** Zeiträume mit Aufgaben starten eingeklappt (zeigen, wie viele es sind) und klappen mit ihrem Pfeil auf. Ein Klick auf einen Zeitraum öffnet ihn im Vollbild, mit Aufgaben in der Darstellung ihrer Liste; dort wird er bearbeitet.
  - **Löschen.** Das Löschen einer Aufgabe oder eines Zeitraums öffnet einen Bestätigungsdialog in der Bildschirmmitte. Bei einem wiederkehrenden Zeitraum wählst du zwischen **nur diesem Tag**, **diesem und den folgenden** oder **allen**.
  - **Aufgaben und Listen in einem Zeitraum.** Der Button **Zu einem Zeitplan hinzufügen** liegt in den Optionen jeder Aufgabe (und jeder Liste): Er öffnet ein Menü mit den Zeitplänen (und *Neuer Zeitplan*); nach der Auswahl öffnet er sich und du klickst den Zeitraum an, in den sie soll (in einer freien Lücke entsteht ein neuer Zeitraum damit). **Wiederholt** sich der Zeitraum, wird gefragt, ob sie **nur zum Zeitraum dieses Tages** (diese Wiederholung wird ein eigener Zeitraum, wie beim Löschen nur eines Tages) oder **zu allen Zeiträumen** hinzugefügt werden soll. Einem Zeitraum lassen sich **Listen** zuweisen (auch aus der Liste selbst): Deren Aufgaben erscheinen automatisch in der Reihenfolge der jeweiligen Liste. Ohne zugewiesene Listen werden einzelne Aufgaben alphabetisch oder umgekehrt sortiert. **Wiederkehrende Aufgaben erscheinen nur an den Tagen, an denen sie fällig sind** (wenn du montags, mittwochs und samstags duschst, tauchen sie nur in den Zeiträumen dieser Tage auf); an zukünftigen Tagen sind sie nur sichtbar, und eine bereits erledigte Wiederholung erscheint als erledigt. Aufgaben werden im Zeitraum erledigt und auch in ihrer Liste als erledigt markiert. In den Optionen eines Zeitplans legt der Reiter **Aufgaben** fest, welche Parameter bei Aufgaben in seinen Zeiträumen sichtbar sind, wie (Titel, Beschreibung, Wert, Tag, Farbtag oder ausgeblendet) und in welcher Reihenfolge – wie bei der Darstellung einer Liste; solange nichts geändert wird, zeigt der Zeitraum nur den Namen, und im Vollbild behält jede Aufgabe die Darstellung ihrer Liste. In der Vollbildansicht eines Zeitraums blendet das Augensymbol erledigte Aufgaben ein oder aus (standardmäßig ausgeblendet).
- **Aufgaben.** Titel im Feld der Liste eingeben und **+** drücken zum Speichern, oder die **Parameter** (Button daneben) öffnen, um mehr Daten auszufüllen. Fehlt ein Pflichtparameter, wird nicht gespeichert und angezeigt, welcher es ist.
  - **Langtextfelder** (wie die Beschreibung) unterstützen Fett, Kursiv, Durchgestrichen und Listen und merken sich ihre eingestellte Höhe.
  - *Einmalig*: Beschreibung, Fälligkeitsdatum (optional mit Uhrzeit), Planungsdatum (optional) und Energie (hoch, mittel oder niedrig).
  - *Wiederkehrend*: dasselbe plus Wiederholungsintervall (alle N Tage, Wochen, Monate oder Jahre) oder Wochentage. Beim Erledigen rücken sie auf das nächste Datum vor. Du wählst, **wie lange sie sich wiederholen**: unbegrenzt (Standard), bis zu einem Datum (nur Tage wählbar, an denen sich die Aufgabe wiederholt) oder eine Anzahl Male; nach der letzten ist die Aufgabe erledigt (und durch Abwählen wiederherstellbar).
  - Im Fenster einer Aufgabe gibt es einen Button zum **Löschen** (mit Bestätigungsdialog).
  - Die **Hervorhebung** legt jede Liste fest (*Hervorhebung*): Bedingungen zu Parametern (Datum vor heute, heute, nach heute, vor oder in N Tagen —oder von dort rückwärts/vorwärts—, leer…, Energie hoch, enthält Text…), alle oder eine erfüllt, mit gewählter Farbe und optional Blinken. Standardmäßig werden Aufgaben hervorgehoben, die morgen fällig sind.
  - Beim Erledigen wird eine Aufgabe **abgehakt, nicht gelöscht**: Sie lässt sich in den Listenoptionen ein-/ausblenden und durch Abwählen wiederherstellen.
- **Reihenfolge pro Liste.** Standard: frühestes Fälligkeitsdatum zuerst, bei gleichem Datum höchste Energie. In den Optionen jeder Liste änderbar.
- **Parameter pro Liste.** Jede Liste hat eigene; Änderungen wirken sich nicht auf andere aus. Unter *Einstellungen → Standardparameter* wählst du, was **neue** Listen erhalten (anfangs die üblichen). Bei den Parametern legst du fest, in welchen Aufgabentypen sie erscheinen und ob sie Pflicht sind; du kannst eigene hinzufügen (Text, Langtext, Zahl, Datum, Auswahlliste oder Ja/Nein; die anderer Listen werden unten mit **+** angeboten), Namen und Optionen eigener bearbeiten und alle außer dem Titel entfernen. **Alle Auswahllisten, auch Energie, werden mit einem Optionseditor bearbeitet**: eine Zeile pro Option mit Farbe, Name und Buttons zum Hochschieben oder Entfernen (Eingabe im Namen öffnet darunter eine weitere Option). Die Farbe jeder Option erscheint als Punkt neben dem Text, im Tag-Rahmen, in der Farbtag-Füllung und in Energieleisten; die erste Option ist beim Sortieren die „höchste“. Bereits vorhandene Aufgabendaten gehen beim Entfernen eines Parameters nicht verloren und können wiederhergestellt werden.
- **Darstellung der Parameter.** Im Bereich *Darstellung* jeder Liste wählst du, wie jeder Parameter angezeigt wird: **Titel**, **Beschreibung**, **Wert** (Kleintext wie bisher), **Tag** (Wort mit Rahmen), **Farbtag** (gefüllt mit gewählter Farbe) oder **ausgeblendet**, und änderst die Reihenfolge. Aufeinanderfolgende Werte und Tags fügen sich in derselben Zeile zusammen.
- **Einstellungen.** Vier Bereiche: *Allgemein*, *Standardparameter*, *Listen* und *Über*. Unter *Allgemein* wählst du die **Hintergrundfarbe der App** (der Sonne folgen, dem Himmel folgen —Sonne und Wetter, wie bisher—, Weiß oder Schwarz) und wo das schwebende Timer-Fenster erscheint.
- **Sicherung.** In *Einstellungen* gibt es zwei Buttons: **Exportieren** lädt eine `.json`-Datei mit allen Aufgaben, Listen, Parametern, Darstellung und der Sprache herunter; **Importieren** lädt sie in einen anderen Browser oder ein anderes Gerät (fragt nach Bestätigung, sichert vorher den Stand aus `flucti:data:v1:before-import` und lässt sich mit `Strg+Z` rückgängig machen). JSON statt CSV, weil die gesamte Struktur erhalten bleibt. Unter *Einstellungen → Allgemein* lässt sich außerdem eine **automatische Sicherung** aktivieren: Du wählst einmal eine Datei, und Flucti schreibt sie in beliebigen Abständen neu (alle N Minuten, Stunden oder Tage; immer dieselbe Datei). Nur in Chromium-basierten Browsern, und beim Öffnen von Flucti fragt der Browser eventuell erneut nach der Berechtigung.
- **Neuigkeiten.** Öffnest du Flucti nach einem Update, zeigt ein Fenster das Neue: Version, Name, Datum und Beschreibung (aus `changelog.js`; wurden mehrere Versionen übersprungen, erscheinen alle).
- **Vier Sprachen:** Spanisch, Katalanisch, Englisch und Deutsch. Alle Texte stehen in `languages.js` und können von Hand bearbeitet werden.

## Dateien

| Datei | Beschreibung |
|---|---|
| `index.html` | Seitenstruktur und Dialoge |
| `style.css` | Stile und Himmelspaletten |
| `script.js` | Uhr, Himmel, Wetter und Wechsel zwischen Bildschirmen |
| `tasks.js` | Aufgaben, Listen, Zeitpläne, Parameter (pro Liste), Darstellung, Reihenfolge und Wiederholungen |
| `ui.js` | Eigene Komponenten: Auswahllisten (mit Farbe pro Option), Kalender, Zeitauswahl, formatierter Texteditor und Schieberegler |
| `i18n.js` | Sprachlogik und gemeinsame Hilfsfunktionen |
| `languages.js` | Sprachen und Übersetzungen (einzige Datei, die für Textänderungen angefasst werden muss) |
| `changelog.js` | Versionsverlauf von Flucti; die letzte ist die auf dem Aufgabenbildschirm sichtbare Version |

## Nutzung

Keine Installation nötig: Den Ordner einfach über einen beliebigen statischen Server bereitstellen (z. B. VS-Code-Erweiterung Live Server oder `python3 -m http.server`) und `index.html` öffnen. Funktioniert auch auf **GitHub Pages**.

Öffnest du `index.html` direkt als Datei, blockiert der Browser unter Umständen den Standort; dann nutzt die App Igualada als Standardort.

## Deine Daten

Alles wird in `localStorage` auf diesem Browser und Gerät gespeichert. Werden Website-Daten gelöscht, gehen die Aufgaben verloren; es gibt keine Synchronisation zwischen Geräten.

**Updates löschen keine Aufgaben.** Ändert sich das Datenformat, speichert die App vorher eine exakte Kopie (`flucti:data:v1:backup-v2`, `…:corrupt`, falls Daten nicht lesbar waren) und migriert, ohne Aufgaben zu verwerfen. Beim Wechsel zu Parametern pro Liste behalten bestehende Listen ihre Parameter und sehen wie zuvor aus.

## Himmel über die Konsole testen

```js
testSky({ weather: "storm", time: "21:30", place: "tokyo" })
testSky("help")   // zeigt alle Optionen
testSky()         // kehrt zum echten Zustand zurück
```

Für 60 Sekunden (oder die in `duration` angegebene Dauer) folgt die Seite deinen Vorgaben. Auch Aufgabendaten (z. B. was „morgen“ fällig ist) folgen dieser Testzeit.

## Credits

- Wetterdaten: [Open-Meteo](https://open-meteo.com/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Kostenlose Nutzung nur für nicht-kommerzielle Projekte.
- Schriftart: [Manrope](https://fonts.google.com/specimen/Manrope) (SIL Open Font License), bereitgestellt von Google Fonts.

## Lizenz

Noch festzulegen.