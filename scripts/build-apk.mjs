#!/usr/bin/env node
// Compila el APK de MendoGo! en un solo paso y lo deja como MendoGo-<versión>.apk
// en la carpeta de arriba del proyecto (al lado de mobile/).
//
//   npm run apk                 compilación normal (reutiliza lo ya compilado: la más rápida)
//   npm run apk -- --clean      regenera android/ desde cero (después de cambiar permisos,
//                               nombre del paquete o agregar librerías nativas)
//   npm run apk -- --all-archs  APK universal (también celulares de 32 bits y emuladores; más lento)
//   npm run apk -- --here       compila en la carpeta del proyecto aunque esté en un pendrive
//   npm run apk -- --dev        versión de desarrollo (debug): toma el código en vivo de la PC por USB
//                               con `npm run dev:phone`; sólo hay que recompilarla si cambia algo nativo
//
// Si el proyecto está en otro disco (un pendrive), compila en una copia en el disco interno
// (%LOCALAPPDATA%\MendoGo-build): sólo copia lo que cambió, y el APK queda igual en el pendrive.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateFlyers } from './gen-flyers.mjs';
import { syncTree } from './sync-tree.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
const clean = args.has('--clean');
const allArchs = args.has('--all-archs');
const dev = args.has('--dev');
const isWindows = process.platform === 'win32';
const started = Date.now();

const step = (text) => console.log(`\n▶ ${text}`);
const fail = (text) => {
  console.error(`\n✖ ${text}`);
  process.exit(1);
};
const run = (command, commandArgs, cwd, env = process.env) => {
  const result = spawnSync(command, commandArgs, { cwd, env, stdio: 'inherit', shell: isWindows });
  if (result.status !== 0) fail(`Falló: ${command} ${commandArgs.join(' ')}`);
};

// 1. SDK de Android: ANDROID_HOME o la ubicación por defecto de Android Studio.
const defaultSdk = isWindows
  ? join(process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local'), 'Android', 'Sdk')
  : process.platform === 'darwin'
    ? join(homedir(), 'Library', 'Android', 'sdk')
    : join(homedir(), 'Android', 'Sdk');
const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || defaultSdk;
if (!existsSync(sdk)) {
  fail(`No encuentro el SDK de Android en ${sdk}.\n  Instalá Android Studio o definí ANDROID_HOME con la ruta del SDK.`);
}
const env = { ...process.env, ANDROID_HOME: sdk };

// 1b. Windows: el código C++ genera rutas de más de 260 caracteres. Hacen falta las rutas largas de
//     Windows habilitadas y CMake 3.31.6 en el SDK (ver plugins/withFastAndroidBuild.js).
if (isWindows) {
  const { WINDOWS_CMAKE_VERSION } = createRequire(import.meta.url)('../plugins/withFastAndroidBuild.js');
  const problems = [];
  const longPaths = spawnSync('reg', ['query', 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\FileSystem', '/v', 'LongPathsEnabled'], {
    encoding: 'utf8',
  });
  if (!/LongPathsEnabled\s+REG_DWORD\s+0x1\b/.test(longPaths.stdout ?? '')) {
    problems.push(
      'Las rutas largas de Windows están deshabilitadas. En PowerShell como administrador:\n' +
        '    New-ItemProperty -Path "HKLM:\\SYSTEM\\CurrentControlSet\\Control\\FileSystem" -Name "LongPathsEnabled" -Value 1 -PropertyType DWORD -Force\n' +
        '  y después reiniciá la compu.',
    );
  }
  if (!existsSync(join(sdk, 'cmake', WINDOWS_CMAKE_VERSION))) {
    problems.push(
      `Falta CMake ${WINDOWS_CMAKE_VERSION} en el SDK. Instalalo con:\n` +
        `    & "${join(sdk, 'cmdline-tools', 'latest', 'bin', 'sdkmanager.bat')}" "cmake;${WINDOWS_CMAKE_VERSION}"\n` +
        '  (o desde Android Studio: SDK Manager > SDK Tools > CMake, con "Show Package Details").',
    );
  }
  if (problems.length) {
    fail(`Antes de compilar en Windows (o corré npm run setup:windows, que lo hace solo):\n\n  ${problems.join('\n\n  ')}`);
  }
}

// 2. Compilar desde un pendrive es muchísimo más lento (miles de archivos chicos por USB) y además
//    cambia de letra según la compu. Si el proyecto está en otro disco que el de Windows, se compila
//    en una copia en el disco interno, actualizando sólo lo que cambió.
const systemDrive = (process.env.SystemDrive || 'C:').toUpperCase();
const onExternalDrive = isWindows && !root.toUpperCase().startsWith(systemDrive);
const useLocalCopy = !args.has('--here') && (onExternalDrive || args.has('--local'));
// Flyers de assets/flyers/ (antes de copiar, así la copia ya los tiene).
generateFlyers(root);

let projectDir = root;
if (useLocalCopy) {
  projectDir = join(process.env.LOCALAPPDATA ?? join(homedir(), '.cache'), 'MendoGo-build', 'mobile');
  step(`Actualizo la copia de trabajo en el disco interno (${projectDir})`);
  // android/ se genera en la copia (prebuild), y las carpetas de compilación son propias de la copia.
  const generated = /^(android|\.git|\.expo|dist|node_modules\/\.cache)(\/|$)|^node_modules\/.*\/android\/(build|\.cxx)(\/|$)|(^|\/)\.gradle(\/|$)/;
  const syncStarted = Date.now();
  const { copied, removed } = syncTree(root, projectDir, (rel) => generated.test(rel));
  console.log(`  ${copied} archivos copiados, ${removed} borrados (${((Date.now() - syncStarted) / 1000).toFixed(0)} s)`);
}
const androidDir = join(projectDir, 'android');

// 3. Si el proyecto cambió de lugar (p. ej. el pendrive pasó de E: a F:), los archivos intermedios
//    de C++ (.cxx) apuntan a la ruta vieja y la compilación falla: se borran sólo en ese caso.
const marker = join(androidDir, '.mendogo-build-path');
const movedFrom = existsSync(marker) ? readFileSync(marker, 'utf8').trim() : null;
const moved = movedFrom !== null && movedFrom !== projectDir;
if (clean || moved) {
  step(moved ? `El proyecto cambió de ubicación (${movedFrom} → ${projectDir}): limpio archivos intermedios de C++` : 'Limpio archivos intermedios de C++');
  const removeCxx = (dir, depth) => {
    if (depth < 0 || !existsSync(dir)) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const full = join(dir, entry.name);
      if (entry.name === '.cxx') rmSync(full, { recursive: true, force: true });
      else if (entry.name !== '.bin') removeCxx(full, depth - 1);
    }
  };
  removeCxx(join(projectDir, 'node_modules'), 4);
  rmSync(join(androidDir, 'app', '.cxx'), { recursive: true, force: true });
}

// 4. Sincroniza android/ con app.json (versión, nombre, permisos, ajustes de compilación).
step(clean ? 'Regenero la carpeta android desde cero' : 'Sincronizo la carpeta android con app.json');
run('npx', ['expo', 'prebuild', '--platform', 'android', '--no-install', ...(clean ? ['--clean'] : [])], projectDir, env);
writeFileSync(marker, projectDir);

// 5. Compila.
step(dev ? 'Compilo el APK de desarrollo (debug, arm64)' : allArchs ? 'Compilo el APK universal (todos los procesadores)' : 'Compilo el APK (arm64)');
const gradleArgs = [dev ? 'assembleDebug' : 'assembleRelease'];
if (dev && !allArchs) gradleArgs.push('-PreactNativeArchitectures=arm64-v8a');
if (allArchs) gradleArgs.push('-PreactNativeArchitectures=armeabi-v7a,arm64-v8a,x86,x86_64');
// Con ".\": algunas terminales no buscan programas en la carpeta actual.
run(isWindows ? '.\\gradlew.bat' : './gradlew', gradleArgs, androidDir, env);

// 6. Copia el APK con el número de versión en el nombre, en la carpeta de arriba del proyecto original.
const variant = dev ? 'debug' : 'release';
const apk = join(androidDir, 'app', 'build', 'outputs', 'apk', variant, `app-${variant}.apk`);
if (!existsSync(apk)) fail(`Gradle terminó pero no encuentro el APK en ${apk}`);
const { version } = JSON.parse(readFileSync(join(projectDir, 'app.json'), 'utf8')).expo;
const target = join(root, '..', `MendoGo-${version}${dev ? '-dev' : ''}${allArchs ? '-universal' : ''}.apk`);
copyFileSync(apk, target);
const minutes = ((Date.now() - started) / 60000).toFixed(1);
const megabytes = (statSync(target).size / 1024 / 1024).toFixed(1);
console.log(`\n✔ Listo en ${minutes} min: ${target} (${megabytes} MB)`);
