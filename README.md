# Las Charadas

Juego de charadas en español construido con Expo SDK 58. La primera versión está enfocada en iPhone, funciona sin cuentas ni servidor y adapta las tarjetas a la región elegida.

## Qué incluye

- Primera pantalla que pregunta «¿Cómo le dices a esto?» para elegir el país, con la región del iPhone ya marcada.
- Práctica de los dos movimientos la primera vez que se toca «Jugar» en un mazo, y desde Ajustes cuando se quiera.
- Perú, México, Argentina, Colombia, Chile, Venezuela, España y español general.
- Reparto sin repetición: primero salen las tarjetas que nadie ha visto y, cuando se acaban, las más antiguas.
- Se puede jugar sin nombres y ponerlos después: al guardar una ronda con un nombre empieza el grupo.
- Turnos sugeridos (sigue quien ha jugado menos rondas) que se pueden cambiar a mano.
- Marcador por partida y partidas anteriores, que se pueden seguir o borrar.
- Una partida sin actividad durante seis horas se cierra sola.
- Ruleta para elegir el mazo.
- Cuatro mazos locales con variantes como `canchita`, `palomitas`, `pochoclo`, `crispetas` o `cabritas`.
- Mazos de solo mímica (`silent: true` en `decks.ts`) con aspecto e instrucciones propias.
- Rondas de 30, 60 o 90 segundos, que se eligen justo antes de empezar.
- Juego horizontal con calibración y gestos para correcto/pasar.
- Bandas arriba y abajo que recuerdan cada movimiento en la práctica, la preparación y la cuenta atrás. Durante la ronda se puede tocar el cuarto izquierdo de la pantalla para pasar o el derecho para marcar un acierto.
- Respuesta visual, sonora y háptica.
- Resumen de resultados e historial local de las últimas 20 rondas.
- Preferencias y contenido disponibles completamente offline.

## Ejecutar en iOS

Requiere Node.js, pnpm, Xcode y un simulador de iPhone o un iPhone con Expo Go.

```bash
pnpm install
pnpm ios
```

Para abrirlo en un iPhone físico con Expo Go, inicia Metro y escanea el QR:

```bash
pnpm start
```

Los comandos predeterminados inician Expo en modo offline. Esto evita la consulta remota de metadatos que no es necesaria para desarrollar localmente y que puede mostrar un HTTP 500 `UnexpectedServerData`. `pnpm ios:online` queda disponible para instalar la versión correcta de Expo Go en un simulador nuevo.

El simulador sirve para revisar la interfaz y los botones. Los gestos y la vibración deben probarse en un iPhone físico.

## Comprobaciones

```bash
pnpm typecheck
pnpm doctor
pnpm exec expo export --platform ios --output-dir dist
```

## Estructura

- `App.tsx`: estado de navegación y ciclo principal.
- `src/screens`: primera pantalla, inicio, ruleta, juego (práctica, preparación, cuenta atrás y ronda), resultados, marcador, final y ajustes.
- `src/data/decks.ts`: mazos, variantes regionales y reparto de tarjetas.
- `src/lib/game.ts`: reglas de la partida como funciones puras: turnos, rondas sin nombre, cierre por inactividad, marcador y partidas anteriores.
- `src/lib/tilt.ts`: umbrales de inclinación y detección de la práctica.
- `src/lib/wheel.ts`: giro y geometría de la ruleta.
- `src/lib/storage.ts`: preferencias, historial, tarjetas vistas y partidas en AsyncStorage.
- `assets/sounds`: sonidos cortos incluidos en la app.
- `specs/plan.html`: documento de producto original.

No hay backend. Si el contenido necesita actualizarse con frecuencia, el siguiente paso previsto es un manifiesto estático versionado que mantenga una copia local utilizable sin conexión.
