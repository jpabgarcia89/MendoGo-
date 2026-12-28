// Copia incremental de una carpeta a otra (espejo): copia sólo los archivos nuevos o modificados
// y borra del destino lo que ya no está en el origen. La usa build-apk.mjs para compilar desde el
// disco interno aunque el proyecto esté en un pendrive.
import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readlinkSync, rmSync, symlinkSync, utimesSync } from 'node:fs';
import { join } from 'node:path';

// Los sistemas de archivos FAT/exFAT (pendrives) guardan la hora con 2 segundos de precisión.
const MTIME_TOLERANCE_MS = 2000;

/**
 * @param {string} src carpeta de origen
 * @param {string} dst carpeta de destino
 * @param {(rel: string) => boolean} exclude rutas relativas (con "/") que no se copian ni se borran
 * @returns {{ copied: number, removed: number }}
 */
export function syncTree(src, dst, exclude) {
  const stats = { copied: 0, removed: 0 };
  const walk = (rel) => {
    const from = rel ? join(src, rel) : src;
    const to = rel ? join(dst, rel) : dst;
    mkdirSync(to, { recursive: true });
    const names = new Set();
    for (const entry of readdirSync(from, { withFileTypes: true })) {
      const childRel = rel ? `${rel}/${entry.name}` : entry.name;
      if (exclude(childRel)) continue;
      names.add(entry.name);
      const source = join(from, entry.name);
      const target = join(to, entry.name);
      const targetStat = lstatSync(target, { throwIfNoEntry: false });
      if (entry.isDirectory()) {
        if (targetStat && !targetStat.isDirectory()) rmSync(target, { recursive: true, force: true });
        walk(childRel);
      } else if (entry.isSymbolicLink()) {
        const link = readlinkSync(source);
        if (!targetStat || !targetStat.isSymbolicLink() || readlinkSync(target) !== link) {
          if (targetStat) rmSync(target, { recursive: true, force: true });
          symlinkSync(link, target);
          stats.copied += 1;
        }
      } else if (entry.isFile()) {
        const sourceStat = lstatSync(source);
        const changed =
          !targetStat ||
          !targetStat.isFile() ||
          targetStat.size !== sourceStat.size ||
          Math.abs(targetStat.mtimeMs - sourceStat.mtimeMs) > MTIME_TOLERANCE_MS;
        if (changed) {
          if (targetStat && !targetStat.isFile()) rmSync(target, { recursive: true, force: true });
          copyFileSync(source, target);
          utimesSync(target, sourceStat.atime, sourceStat.mtime);
          stats.copied += 1;
        }
      }
    }
    // Lo que quedó en el destino y ya no está en el origen se borra (salvo lo excluido).
    for (const entry of readdirSync(to, { withFileTypes: true })) {
      const childRel = rel ? `${rel}/${entry.name}` : entry.name;
      if (names.has(entry.name) || exclude(childRel)) continue;
      rmSync(join(to, entry.name), { recursive: true, force: true });
      stats.removed += 1;
    }
  };
  if (!existsSync(src)) throw new Error(`No existe ${src}`);
  walk('');
  return stats;
}
