#!/usr/bin/env node
// Sube la versión de la app antes de compilar un APK nuevo.
//
//   npm run version:bump            tanda de cambios: 1.1.0 → 1.2.0
//   npm run version:bump -- patch   arreglo chico:    1.1.0 → 1.1.1
//   npm run version:bump -- major   versión grande:   1.1.0 → 2.0.0
//
// Actualiza app.json (version y android.versionCode, que siempre suma 1) y package.json.
// La carpeta android/ toma los valores nuevos en el próximo `npm run apk`.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const kind = process.argv[2] ?? 'minor';
if (!['major', 'minor', 'patch'].includes(kind)) {
  console.error('Uso: npm run version:bump -- [major|minor|patch]');
  process.exit(1);
}

// Reescribe sólo el valor, respetando el formato y los fines de línea del archivo.
const replaceJsonValue = (text, pattern, value) => {
  if (!pattern.test(text)) throw new Error(`No encontré ${pattern}`);
  return text.replace(pattern, (_, before) => `${before}${value}`);
};

const appJsonPath = join(root, 'app.json');
const appJsonText = readFileSync(appJsonPath, 'utf8');
const { expo } = JSON.parse(appJsonText);
const [major, minor, patch] = expo.version.split('.').map(Number);
const version =
  kind === 'major' ? `${major + 1}.0.0` : kind === 'minor' ? `${major}.${minor + 1}.0` : `${major}.${minor}.${patch + 1}`;
const versionCode = (expo.android?.versionCode ?? 0) + 1;

let nextAppJson = replaceJsonValue(appJsonText, /("version"\s*:\s*)"[^"]*"/, `"${version}"`);
nextAppJson = replaceJsonValue(nextAppJson, /("versionCode"\s*:\s*)\d+/, String(versionCode));
writeFileSync(appJsonPath, nextAppJson);

const packageJsonPath = join(root, 'package.json');
writeFileSync(packageJsonPath, replaceJsonValue(readFileSync(packageJsonPath, 'utf8'), /("version"\s*:\s*)"[^"]*"/, `"${version}"`));

console.log(`Versión ${expo.version} (código ${versionCode - 1}) → ${version} (código ${versionCode})`);
console.log('Acordate de anotar los cambios en la tabla "Versiones" del README.');
