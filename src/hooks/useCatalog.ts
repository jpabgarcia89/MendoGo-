import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { parseCatalog, type Catalog } from '../data/catalog';

/**
 * Dirección Raw de public/catalog.json en GitHub (el repositorio tiene que ser público):
 * la raíz del repositorio es la carpeta mobile/, por eso la ruta no la incluye.
 * Vacía: la app no descarga nada y usa lo guardado o src/data/.
 */
const REMOTE_CATALOG_URL = 'https://raw.githubusercontent.com/jpabgarcia89/MendoGo-/main/public/catalog.json';

const STORAGE_KEY = 'mendogo.catalog.v1';
const TIMEOUT_MS = 10_000;

// Mientras no haya dirección, la web usa el catalog.json que se publica junto con el sitio.
const CATALOG_URL = REMOTE_CATALOG_URL || (Platform.OS === 'web' ? '/catalog.json' : '');

async function readSaved() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? { raw, catalog: parseCatalog(raw) } : null;
  } catch (error) {
    console.warn('Unable to read the saved catalog.', error);
    return null;
  }
}

async function download(url: string, signal: AbortSignal) {
  const response = await fetch(url, { cache: 'no-cache', signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const raw = await response.text();
  return { raw, catalog: parseCatalog(raw) };
}

/**
 * Catálogo de eventos: primero el último guardado en el teléfono y, en cuanto llega, el remoto (que
 * queda guardado para la próxima). `catalog` es null mientras no haya ninguno de los dos: en ese caso
 * se usan los eventos de src/data/. `ready` avisa que ya se leyó lo guardado, sin esperar a la red.
 */
export function useCatalog(): { catalog: Catalog | null; ready: boolean } {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function load() {
      const saved = await readSaved();
      if (!active) return;
      if (saved) setCatalog(saved.catalog);
      setReady(true);
      if (!CATALOG_URL) return;

      timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      try {
        const remote = await download(CATALOG_URL, controller.signal);
        if (!active || remote.raw === saved?.raw) return;
        setCatalog(remote.catalog);
        await AsyncStorage.setItem(STORAGE_KEY, remote.raw);
      } catch (error) {
        // Sin internet o con el servidor caído se sigue con lo que ya había.
        if (active) console.warn('Unable to update the catalog.', error);
      } finally {
        clearTimeout(timer);
      }
    }

    void load();
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  return { catalog, ready };
}
