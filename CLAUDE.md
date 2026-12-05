# Polen System — guía para trabajar en este repositorio

Sistema interno de Polen (estudio creativo especializado en branding, Samborondón/Guayaquil).
En producción: https://www.polensystem.com (Vercel, proyecto `app`, conectado a GitHub `polensystem/app`).

## Con quién hablas
- Normalmente es **Sebas** (Sebastián Acosta, Director Creativo General y admin). A veces escribe **Kath** (Directora Comercial) desde la misma cuenta: si no está claro quién escribe, pregunta.
- **No son técnicos.** Explica todo simple, paso a paso, en español. Haz tú todo lo que puedas en vez de pasarles tareas técnicas.
- Respuestas honestas. Si algo no conviene o no se puede, dilo.

## Reglas de oro (no negociables)
1. **Antes de empezar:** `git pull` de `main`.
2. **Flujo:** editas → pruebas → commit → push directo a `main` → Vercel publica solo (~1 min). Después avisa: «Ya está publicado (vNNN), recarga».
3. **Claves nunca** en el chat ni en el código. Solo en variables de entorno de Vercel o secretos de Supabase. (La `SB_KEY` pública/anon del cliente ya está en el código y es correcta; no agregues ninguna otra).
4. **Pregunta antes** de borrar algo (datos, archivos, columnas, tablas) y antes de cambiar permisos, roles o cuentas.
5. **Nada se rompe.** Cada cambio debe dejar funcionando lo que ya existía.
6. Para UI nueva grande: primero una **vista previa/plan** y su visto bueno; luego construir. Cambios pequeños pedidos claramente se hacen directo.

## Arquitectura
- **Un solo archivo principal:** `index.html` (~49 000 líneas, ~20 bloques `<script>` inline, sin build). Módulos aparte cargados con `<script defer>`: `vibrin.js` (asistente de Carlitos), `polito-engine.js` (motor 2D de Polito), `polito-closet.js` (closet/tienda de Polito).
- **Versión:** `const APP_VERSION = NNN;` en `index.html`. **Súbela +1 en cada cambio** (el banner de «hay una versión nueva» depende de eso). Los módulos tienen su propia versión (`?v=` en el `<script>` y `version` dentro).
- **Supabase:** proyecto `abfgnaavzqvfhmyyfvpn` (una sola base, producción). Dos clientes en `index.html`: `sbAuth` (sesión real: login con correo y contraseña, todo lo que necesita usuario) y `sb` (sin sesión). Tablas nuevas → RLS siempre (patrón: ver con `polen_mi_miembro() is not null and deleted_at is null`, crear/editar con `polen_es_admin_o_pm()` o el rol que toque).
- **Edge functions de Supabase** (código desplegado en Supabase, no en este repo): `auth`, `directoria` (IA), `radar` (noticias de Educación), `cantera`, `cantera-web`, `vibrin`. Se llaman con `.../functions/v1/<nombre>`.
- **Roles:** `_tieneRol('admin'|'pm'|'asistente'|'comercial'|'revisor'|'general')`. Admins/socios: Sebas, Pachi, Kath. PM: Titi. Asistente administrativa: Susi. Asistente general: Carlitos.
- **Borrar = papelera** (`deleted_at`), nunca borrado real. Base de datos compartida y en vivo: **prefiere agregar columnas/tablas; nunca borres ni renombres sin acuerdo.** Usa `apply_migration` para cambios de esquema y revisa los tipos (ej. posiciones de imagen con decimales → `numeric`, no `int`).

## Separar el código poco a poco (regla nueva, dic 2026)
`index.html` ya es demasiado grande (~3,4 MB): todos descargan todo, cualquier cambio obliga a bajarlo entero y es fácil que dos sesiones choquen. Vamos a separarlo **de a poco, sin romper nada**:
- **Toda sección o función nueva nace en su propio archivo** `.js` (con su CSS dentro o en su propio `.css`), como ya hacen `vibrin.js`, `polito-engine.js` y `polito-closet.js`. En `index.html` solo queda el gancho mínimo (el `<script>`, el botón del menú y el contenedor donde se monta).
- Si el módulo solo se usa en una sección, **cárgalo cuando se abre esa sección** (`import()` o `<script>` insertado al vuelo), no al entrar al sistema.
- Cada archivo lleva versión en el `?v=` del `<script>` y un comentario arriba que diga qué hace y qué funciones globales de `index.html` usa.
- **Mudanzas de secciones existentes:** solo cuando Sebas lo pida, **una sección por vez**, empezando por las más independientes (Educación, Reportes, Match de domos, Ausencias). Mover sin cambiar lo que hace: misma pantalla, mismos datos, misma lógica. Probar esa sección y las que dependan de ella antes de publicar.
- Nunca mezcles una mudanza con un cambio de función en el mismo commit.

## Antes de cada push
1. Extrae cada `<script>` inline y pásalo por `node --check` (y `node --check` a cada `.js` cambiado). Cero errores.
2. Prueba en un navegador headless (Puppeteer) con datos simulados la pantalla que cambiaste, en escritorio (1440) y celular (390). Mira las capturas.
3. Revisa la consola: sin errores nuevos.
4. Commit con mensaje en español que empiece con la versión: `v654 Educación: …`.

## Estética (Polen)
- Universo **espacial**. **Nunca abejas ni flores** (ni metáforas de «florecer»). El equipo se llama «Tripulación».
- Tipografía **Aspekta** (pesos 250/400/650). Tinta `#1C1F23`. Modo claro. Vidrio claro («liquid glass»), botones píldora, esquinas grandes.
- **Sin emojis en la interfaz:** solo íconos vectoriales de línea; personas con su foto.
- Todos los menús desplegables usan el selector de vidrio propio (`window._psAbrirSelect`), no el `<select>` nativo.
- Vistas/pestañas: píldora estilo Polen Labs con bola negra que se desliza (`.pl-seg/.pl-ball`).
- Avisos de éxito y banner de actualización: degradado verde suave en olas con negros/grises/blancos (`.pl-ola`).
- Animaciones fluidas (cubic-bezier suaves), nunca secas. Respeta `prefers-reduced-motion`.
- Se usa sobre todo en **escritorio**; el celular debe funcionar bien pero es secundario.
- Contraste legible siempre (texto sobre color: blanco o `#1C1F23` según luminancia, AA).

## Lenguaje
- La IA de Polen se llama **Directoria**. Nunca escribas «la IA» en la interfaz.
- Observaciones informales, emocionales o chistosas las dice **Polito** («Polito cree que…»).
- Tono Polen/Polito: arriesgado, divertido, malcriado, chistoso. Polito es tierno por fuera y un pequeño demonio por dentro, pero es **aliado** del equipo, nunca alguien que los esclaviza.

## Reglas de negocio que ya costaron errores
- **Cobranzas** solo para quien tiene ese permiso. Ningún atajo (clic derecho, links, botones nuevos) puede saltarse el permiso.
- **Portal de cliente:** se abre sin login (es un link que se manda al cliente). Ese link debe funcionar **siempre**, aunque la marca cambie de nombre (el viejo redirige al nuevo; nunca «marca no encontrada»). No mostrar la fecha final de entrega en grande.
- **Los datos son lo más importante:** marcas archivadas conservan todo su historial.
- **Racha de Polito:** cómo se cuenta un día es **secreto para el equipo**. Nunca lo expliques en textos de la interfaz ni en mensajes al equipo. Los admins también juegan.
- Rafa está inactiva: no debe salir en estadísticas ni reportes.
- Reportes por persona: solo admin y PM; nadie ve su propia ficha.
- Sebas, Pachi, Kath y Titi pueden «ver como» a otra persona; Titi solo a usuarios regulares.

## Relación con Polen Labs
Polen Labs es el otro sistema (repo `polensystem/estudios`, https://polen-labs.vercel.app). Tiene su propio `CLAUDE.md`. Comparten la racha de Polito (System + Labs el mismo día = día dorado) a través de Supabase de Polen System.
