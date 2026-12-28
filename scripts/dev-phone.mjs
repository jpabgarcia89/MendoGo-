#!/usr/bin/env node
// Modo desarrollo en el celular: los cambios de código se ven al instante, sin compilar un APK.
//
//   npm run dev:phone
//
// Requisitos (una sola vez): tener instalada la versión de desarrollo, MendoGo-<versión>-dev.apk
// (`npm run apk -- --dev`), y el celular conectado por USB con "Depuración USB" activada.
// Recompilar esa versión sólo si cambia algo nativo: librerías nuevas, ícono, splash o permisos.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateFlyers } from './gen-flyers.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const isWindows = process.platform === 'win32';
const PORT = '8081';
const PACKAGE = 'com.mendogo.app';

const sdk =
  process.env.ANDROID_HOME ||
  process.env.ANDROID_SDK_ROOT ||
  (isWindows
    ? join(process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local'), 'Android', 'Sdk')
    : join(homedir(), process.platform === 'darwin' ? 'Library/Android/sdk' : 'Android/Sdk'));
const adb = join(sdk, 'platform-tools', isWindows ? 'adb.exe' : 'adb');
if (!existsSync(adb)) {
  console.error(`✖ No encuentro adb en ${adb}. Instalá Android Studio o definí ANDROID_HOME.`);
  process.exit(1);
}
const runAdb = (...args) => spawnSync(adb, args, { encoding: 'utf8' });

const devices = runAdb('devices').stdout.split(/\r?\n/).slice(1).filter((line) => /\tdevice$/.test(line));
if (devices.length === 0) {
  console.error('✖ No hay ningún celular conectado. Conectalo por USB, activá "Depuración USB" y aceptá el aviso en pantalla.');
  process.exit(1);
}

// El celular llega al servidor de la PC por el cable (no hace falta estar en la misma red Wi-Fi).
runAdb('reverse', `tcp:${PORT}`, `tcp:${PORT}`);
console.log(`▶ Celular conectado (${devices[0].split('\t')[0]}): puerto ${PORT} redirigido por USB.`);

generateFlyers(root);

const metro = spawn('npx', ['expo', 'start', '--port', PORT], { cwd: root, stdio: 'inherit', shell: isWindows });

// Abre la app cuando el servidor ya está escuchando.
const openApp = async () => {
  for (let i = 0; i < 120; i++) {
    try {
      const status = await (await fetch(`http://127.0.0.1:${PORT}/status`)).text();
      if (status.includes('running')) {
        runAdb('shell', 'am', 'force-stop', PACKAGE);
        runAdb('shell', 'monkey', '-p', PACKAGE, '-c', 'android.intent.category.LAUNCHER', '1');
        console.log('\n▶ App abierta en el celular. Guardá un archivo y el cambio aparece solo.\n  Para recargar a mano: sacudí el celular → Reload. Para salir: Ctrl+C.\n');
        return;
      }
    } catch {
      // todavía arrancando
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
};
void openApp();

metro.on('exit', (code) => process.exit(code ?? 0));
