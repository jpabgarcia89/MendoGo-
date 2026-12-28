import { useAppStore } from '../state/store';
import { currentLocale, t } from './index';

/** Traductor para componentes: se vuelve a dibujar cuando cambia el idioma. */
export function useT() {
  const { language } = useAppStore();
  return { t, language, locale: currentLocale() };
}
