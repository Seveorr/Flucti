# Flucti

Gestor de tareas minimalista, limpio y ordenado. La pantalla de inicio muestra la hora con segundos, un saludo y la fecha, y el fondo cambia con el cielo real del lugar donde estás: la hora, la época del año y el tiempo atmosférico. Al deslizar hacia abajo aparecen tus listas de tareas. Al entrar o recargar siempre se empieza en la pantalla de la hora.

Funciona **solo en tu navegador**: no hay servidor ni cuentas, y las tareas se guardan en este dispositivo.

## Qué hace

- **Cielo dinámico.** El color de fondo sigue la posición real del sol (hora azul, hora dorada, día y noche) según tu ubicación, y cambia con el tiempo: sol, nubes, lluvia, nieve, tormenta con rayos y niebla.
- **Listas.** Se crean con el botón **Nuevo**, que abre un menú con dos tipos (ver *Listas dependientes*). Cada lista es un recuadro con sus tareas dentro, a todo el ancho de la pantalla con márgenes siempre iguales. En pantallas grandes hay dos columnas que se reparten **por altura**, sin cambiar el orden: si la primera lista es tan larga como tres vacías, va sola a la izquierda y las otras a la derecha. En las pequeñas hay una sola columna. **Se pueden mover** arrastrando el asa (⋮⋮) de su título (o con las flechas del teclado sobre el asa): las columnas se vuelven a igualar solas. **Un clic en el asa fija la lista** (el símbolo cambia a una chincheta): las fijadas conservan su columna y su fila cuando las demás se reparten solas, no se arrastran y se sueltan con otro clic. **Pulsando el título** la lista se abre a pantalla completa (flecha o Esc para volver). Por defecto hay una llamada "Actual"; se crean con el recuadro de "Nueva lista". Se pueden ocultar, renombrar y eliminar. En las opciones de cada lista hay cuatro apartados: **Parámetros**, **Aspecto**, **Orden** y **Resaltado**, además de decidir si se muestran las tareas completadas.
- **Listas dependientes.** No tienen tareas propias ni se les añaden: muestran las de otras listas independientes. En sus opciones hay un apartado **Origen** donde marcas de qué listas salen las tareas y los **requisitos** que deben cumplir (las mismas condiciones que el resaltado). No se les añaden parámetros: tienen todos los distintos que haya en las listas de origen (los que coinciden en tipo y nombre cuentan como uno), y con ellos configuras los requisitos, el aspecto, el orden y el resaltado; al ordenar por **lista de origen** hay tres opciones: como el menú, al revés o **personalizado** (se arrastran las listas de origen hasta dejarlas en el orden que quieras). Completar o editar una tarea desde una dependiente actúa sobre la tarea real, en su lista.
- **Horarios.** Un tercer tipo de bloque en el menú **Nuevo** (junto a las listas independientes y dependientes). Es un calendario por días y horas, parecido al de Google Calendar: se ven **1 día en el menú y 7 (una semana, desde el lunes) ampliado**, o los que elijas en sus opciones (cada vista tiene su ajuste), y se navega con las flechas (el rango de fechas vuelve a hoy). Se mueve, oculta, renombra y elimina como una lista. Un **período** se crea pulsando un hueco del horario (o el botón **+**) y lleva por defecto **título**, **período** (fecha y hora de inicio y final, o *todo el día*; si mueves el inicio, el final se mueve igual) y **color**. Sus parámetros se editan, quitan (menos el período) y amplían como los de las listas, y el apartado *Aspecto* decide cómo se ve cada uno dentro del período.
  - **Ver y mover.** Una línea marca la hora actual. Cada período mide exactamente lo que dura (empieza y acaba justo en la línea de su hora) y, si es tan bajo que no cabe ni una línea de texto, se quita el texto (su nombre sale al pasar el ratón). El alto del bloque se cambia arrastrando su arista inferior; el zoom de las horas, con **Mayús + rueda**. A pantalla completa las flechas se quedan fijas arriba aunque bajes por el horario. Las flechas simples mueven lo que se ve **un día** (también al ver una semana, de uno en uno) y las dobles **un mes**, y ambos saltos se pueden cambiar en las opciones del horario (N días, semanas o meses), y pulsando las fechas se abre un calendario (con flechas de mes y de año) para ir a cualquier día; su botón **Ahora** vuelve a hoy y baja hasta la línea de la hora actual.
  - **Períodos.** Pueden **repetirse** (cada N días, semanas, meses o años, o ciertos días de la semana). Los períodos **de todo el día** con tareas salen plegados (enseñan cuántas tienen) y se despliegan con su flecha. Pulsar un período lo abre a pantalla completa, con sus tareas con el aspecto de su lista; desde ahí se edita.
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
- **Ajustes.** Tres apartados: *Parámetros por defecto*, *Listas* y *Acerca de*.
- **Copia de seguridad.** En *Ajustes* hay dos botones: **Exportar** descarga un archivo `.json` con todas las tareas, listas, parámetros, aspecto y el idioma; **Importar** lo carga en otro navegador o dispositivo (pide confirmación, guarda antes una copia de lo que había en `flucti:data:v1:before-import` y se puede deshacer con `Ctrl+Z`). Se usa JSON y no CSV porque conserva toda la estructura.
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