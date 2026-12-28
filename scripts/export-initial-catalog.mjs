#!/usr/bin/env node
// Un solo uso: pasa los eventos, notas y traducciones de src/data/ a public/catalog.json.
// Después el archivo lo mantiene scripts/sync-inmendoza.mjs. Requiere Node 22.18 o posterior (lee TypeScript).
//
//   node scripts/export-initial-catalog.mjs            no pisa un catálogo existente
//   node scripts/export-initial-catalog.mjs --force    lo reemplaza
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const target = join(ROOT, 'public', 'catalog.json');
if (existsSync(target) && !process.argv.includes('--force')) {
  console.error(`✖ Ya existe ${target}. Para reemplazarlo: --force`);
  process.exit(1);
}

// Lo que Metro hace al compilar la app: importar sin extensión y convertir require('foto.jpg') en una imagen.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && context.parentURL?.endsWith('.ts')) {
      const base = fileURLToPath(new URL(specifier, context.parentURL));
      const file = [`${base}.ts`, join(base, 'index.ts')].find((path) => existsSync(path));
      if (file) return next(pathToFileURL(file).href, context);
    }
    return next(specifier, context);
  },
});
globalThis.require = (path) => path;

const load = (path) => import(pathToFileURL(join(ROOT, 'src', 'data', path)).href);
const { art, events } = await load('events.ts');
const { stories } = await load('stories.ts');
const packs = { en: (await load('translations/en.ts')).en, pt: (await load('translations/pt.ts')).pt, fr: (await load('translations/fr.ts')).fr };

const artKeys = new Map(Object.entries(art).map(([key, image]) => [image, key]));
const ids = new Set(events.map((event) => event.id));
const onlyKnown = (record) => Object.fromEntries(Object.entries(record).filter(([id]) => ids.has(id)));

const catalog = {
  version: 1,
  generatedAt: new Date().toISOString(),
  events: events.map(({ image, trendImage, ...event }) => {
    const artKey = artKeys.get(image);
    if (!artKey || trendImage !== image) throw new Error(`${event.id}: la imagen no corresponde a un único artKey.`);
    return { ...event, artKey };
  }),
  stories: onlyKnown(stories),
  translations: Object.fromEntries(
    Object.entries(packs).map(([lang, { places, events: texts, stories: notes }]) => {
      // El catálogo no lleva la lista de lugares repetidos: el barrio traducido va en cada evento.
      const translated = Object.entries(onlyKnown(texts)).map(([id, text]) => {
        const place = places[events.find((event) => event.id === id).neighborhood];
        return [id, text.neighborhood || !place ? text : { ...text, neighborhood: place }];
      });
      return [lang, { events: Object.fromEntries(translated), stories: onlyKnown(notes) }];
    }),
  ),
  sources: {},
};

mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, `${JSON.stringify(catalog, null, 1)}\n`);
console.log(`Catálogo inicial: ${catalog.events.length} eventos, ${Object.keys(catalog.stories).length} notas y 3 idiomas en public/catalog.json`);
