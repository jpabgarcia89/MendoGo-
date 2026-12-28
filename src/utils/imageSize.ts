import { Image, type ImageLoadEvent, type ImageSourcePropType } from 'react-native';

export const DEFAULT_POSTER_ASPECT = 0.75; // afiche vertical típico (3:4)

/**
 * Proporción ancho/alto de una imagen local conocida al compilar:
 * - Android/iOS: require() devuelve un id → Image.resolveAssetSource da { width, height }.
 * - Web: require() devuelve { uri, width, height } directamente.
 * Para afiches por URL devuelve el valor por defecto (se corrige con onLoad / Image.getSize).
 */
export function knownAspect(source?: ImageSourcePropType, fallback = DEFAULT_POSTER_ASPECT): number {
  try {
    if (source == null || Array.isArray(source)) return fallback;
    const resolved = Image.resolveAssetSource?.(source as Parameters<typeof Image.resolveAssetSource>[0]);
    if (resolved?.width && resolved?.height) return resolved.width / resolved.height;
    if (typeof source === 'object' && 'width' in source && 'height' in source && source.width && source.height) {
      return source.width / source.height;
    }
  } catch {
    // sin datos de tamaño
  }
  return fallback;
}

/**
 * Proporción (ancho/alto) de una imagen a partir de su evento onLoad.
 * - Android/iOS: e.nativeEvent.source = { width, height }
 * - Web (react-native-web): e.nativeEvent es el evento DOM; el tamaño está en target.naturalWidth/Height
 */
export function aspectFromLoadEvent(e: ImageLoadEvent): number | null {
  const native = e?.nativeEvent as unknown as {
    source?: { width?: number; height?: number };
    target?: { naturalWidth?: number; naturalHeight?: number };
  };
  const width = native?.source?.width ?? native?.target?.naturalWidth;
  const height = native?.source?.height ?? native?.target?.naturalHeight;
  return width && height ? width / height : null;
}
