#!/usr/bin/env node
// Arma src/data/flyers.ts a partir de las imágenes de assets/flyers/.
// El archivo tiene que llamarse como el id del evento (ej. abel-pintos-arena-maipu.jpg).
// Se ejecuta solo antes de `npm start`, `npm run web`, `npm run android` y `npm run apk`;
// a mano: `npm run flyers`.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

export function generateFlyers(root = resolve(dirname(fileURLToPath(import.meta.url)), '..')) {
  const folder = join(root, 'assets', 'flyers');
  const ids = new Set(
    [...readFileSync(join(root, 'src', 'data', 'events.ts'), 'utf8').matchAll(/^\s*id: '([^']+)',/gm)].map((m) => m[1]),
  );
  // También los del catálogo que genera scripts/sync-inmendoza.mjs.
  const catalog = join(root, 'public', 'catalog.json');
  if (existsSync(catalog)) for (const event of JSON.parse(readFileSync(catalog, 'utf8')).events) ids.add(event.id);
  const files = existsSync(folder)
    ? readdirSync(folder).filter((name) => EXTENSIONS.has(extname(name).toLowerCase())).sort()
    : [];

  const used = [];
  const unknown = [];
  for (const file of files) {
    const id = file.slice(0, -extname(file).length);
    if (ids.has(id) && !used.some((entry) => entry.id === id)) used.push({ id, file });
    else unknown.push(file);
  }

  const lines = [
    '// Archivo generado por scripts/gen-flyers.mjs a partir de assets/flyers/. No editar a mano.',
    "import type { ImageSourcePropType } from 'react-native';",
    '',
    'export const flyers: Record<string, ImageSourcePropType> = {',
    ...used.map(({ id, file }) => `  '${id}': require('../../assets/flyers/${file}'),`),
    '};',
    '',
  ];
  const target = join(root, 'src', 'data', 'flyers.ts');
  const content = lines.join('\n');
  if (!existsSync(target) || readFileSync(target, 'utf8') !== content) writeFileSync(target, content);

  if (used.length) console.log(`Flyers: ${used.map((entry) => entry.id).join(', ')}`);
  if (unknown.length) {
    console.warn(`⚠ Estos archivos de assets/flyers no coinciden con ningún evento y no se usan: ${unknown.join(', ')}`);
    console.warn('  El nombre tiene que ser el id del evento (ver assets/flyers/LEEME.txt).');
  }
  return { used, unknown };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) generateFlyers();
