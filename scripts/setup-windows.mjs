#!/usr/bin/env node
// Prepara una compu con Windows para compilar el APK (una sola vez por compu):
//   npm run setup:windows
//
//  1. Instala CMake 3.31.6 en el SDK de Android (trae Ninja 1.12, que soporta rutas largas).
//  2. Habilita las rutas largas de Windows (pide permiso de administrador; después hay que reiniciar).
// Ver https://docs.expo.dev/troubleshooting/windows-long-paths/
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';

const { WINDOWS_CMAKE_VERSION } = createRequire(import.meta.url)('../plugins/withFastAndroidBuild.js');
const ok = (text) => console.log(`✔ ${text}`);
const info = (text) => console.log(`\n▶ ${text}`);
const fail = (text) => {
  console.error(`\n✖ ${text}`);
  process.exit(1);
};

if (process.platform !== 'win32') {
  console.log('Este script es sólo para Windows: en Linux y macOS no hace falta preparar nada.');
  process.exit(0);
}

// SDK de Android
const sdk =
  process.env.ANDROID_HOME ||
  process.env.ANDROID_SDK_ROOT ||
  join(process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local'), 'Android', 'Sdk');
if (!existsSync(sdk)) fail(`No encuentro el SDK de Android en ${sdk}. Instalá Android Studio primero.`);
ok(`SDK de Android: ${sdk}`);

// 1. CMake
const cmakeDir = join(sdk, 'cmake', WINDOWS_CMAKE_VERSION);
if (existsSync(cmakeDir)) {
  ok(`CMake ${WINDOWS_CMAKE_VERSION} ya está instalado`);
} else {
  const sdkmanager = join(sdk, 'cmdline-tools', 'latest', 'bin', 'sdkmanager.bat');
  if (!existsSync(sdkmanager)) {
    fail(
      `No encuentro sdkmanager (${sdkmanager}).\n  Instalá CMake ${WINDOWS_CMAKE_VERSION} desde Android Studio: ` +
        'SDK Manager > SDK Tools > CMake (con "Show Package Details").',
    );
  }
  info(`Instalo CMake ${WINDOWS_CMAKE_VERSION} (puede tardar unos minutos)`);
  // Responde "y" a las licencias del SDK, si las pregunta.
  const result = spawnSync(`"${sdkmanager}"`, [`"cmake;${WINDOWS_CMAKE_VERSION}"`], {
    shell: true,
    input: 'y\n'.repeat(20),
    stdio: ['pipe', 'inherit', 'inherit'],
  });
  if (result.status !== 0 || !existsSync(cmakeDir)) fail(`No se pudo instalar CMake ${WINDOWS_CMAKE_VERSION}.`);
  ok(`CMake ${WINDOWS_CMAKE_VERSION} instalado`);
}

// 2. Rutas largas
const REG_KEY = 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\FileSystem';
const longPathsEnabled = () =>
  /LongPathsEnabled\s+REG_DWORD\s+0x1\b/.test(
    spawnSync('reg', ['query', REG_KEY, '/v', 'LongPathsEnabled'], { encoding: 'utf8' }).stdout ?? '',
  );
if (longPathsEnabled()) {
  ok('Las rutas largas de Windows ya están habilitadas');
} else {
  info('Habilito las rutas largas de Windows: Windows te va a pedir permiso de administrador');
  const command =
    'New-ItemProperty -Path "HKLM:\\SYSTEM\\CurrentControlSet\\Control\\FileSystem" ' +
    '-Name LongPathsEnabled -Value 1 -PropertyType DWORD -Force | Out-Null';
  // El comando va codificado (UTF-16LE en base64) para que no haya problemas de comillas.
  const encoded = Buffer.from(command, 'utf16le').toString('base64');
  spawnSync(
    'powershell',
    [
      '-NoProfile',
      '-Command',
      `Start-Process powershell -Verb RunAs -Wait -WindowStyle Hidden -ArgumentList '-NoProfile','-EncodedCommand','${encoded}'`,
    ],
    { stdio: 'inherit' },
  );
  if (!longPathsEnabled()) {
    fail(
      'No se habilitaron las rutas largas (¿se canceló el permiso de administrador?).\n' +
        '  Podés hacerlo a mano en PowerShell como administrador:\n' +
        `    ${command.replace(' | Out-Null', '')}`,
    );
  }
  ok('Rutas largas habilitadas');
  console.log('\n⚠ Reiniciá la compu antes de compilar: el cambio recién se aplica después de reiniciar.');
}

console.log('\nListo. Para compilar: npm run apk');
