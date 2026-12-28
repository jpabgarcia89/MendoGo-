// Ajustes de compilación de Android para que el APK salga más rápido.
// Es un config plugin: Expo lo aplica cada vez que genera la carpeta android/ (npx expo prebuild),
// así estos valores no se pierden aunque esa carpeta se regenere desde cero.
const { withGradleProperties } = require('expo/config-plugins');

const PROPERTIES = {
  // Sólo procesadores de 64 bits (prácticamente todos los celulares actuales). Compilar el código
  // nativo para los 4 tipos (incluidos emuladores x86) multiplicaba el tiempo y el peso del APK.
  // Para un APK universal: npm run apk -- --all-archs
  reactNativeArchitectures: 'arm64-v8a',
  // Reutiliza resultados de compilaciones anteriores (también después de un prebuild --clean).
  'org.gradle.caching': 'true',
  'org.gradle.parallel': 'true',
  // Más memoria para Gradle: con 2 GB pasaba mucho tiempo liberando memoria.
  'org.gradle.jvmargs': '-Xmx4096m -XX:MaxMetaspaceSize=1024m -Dfile.encoding=UTF-8',
};

// En Windows, el CMake 3.22.1 que trae el SDK usa Ninja 1.10, que no soporta rutas de más de 260
// caracteres, y el código C++ de la New Architecture genera rutas más largas ("Filename longer than
// 260 characters"). CMake 3.31.6 trae Ninja 1.12.1, que sí las soporta (con las rutas largas de Windows
// habilitadas). Sólo se pide en Windows: en Linux/macOS (y en la nube de Expo) no hace falta.
// https://docs.expo.dev/troubleshooting/windows-long-paths/
const WINDOWS_CMAKE_VERSION = '3.31.6';

module.exports = function withFastAndroidBuild(config) {
  const properties = { ...PROPERTIES };
  if (process.platform === 'win32') properties['android.cmakeVersion'] = WINDOWS_CMAKE_VERSION;
  return withGradleProperties(config, (cfg) => {
    for (const [key, value] of Object.entries(properties)) {
      const existing = cfg.modResults.find((item) => item.type === 'property' && item.key === key);
      if (existing) existing.value = value;
      else cfg.modResults.push({ type: 'property', key, value });
    }
    return cfg;
  });
};

module.exports.WINDOWS_CMAKE_VERSION = WINDOWS_CMAKE_VERSION;
