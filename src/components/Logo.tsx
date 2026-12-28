import Svg, { Circle, Defs, Mask, Path, Polyline, Rect } from 'react-native-svg';

/**
 * Isotipo de MendoGo!: la M formada por dos picos de la cordillera (de igual altura), con la línea de
 * nieve en zigzag recortada en el pico izquierdo y el punto del "!" bajo la pata derecha. Mismo
 * diseño que assets/brand/logo-cumbre.svg (de ahí salen el ícono de la app y el PNG del splash nativo).
 * La nieve es un recorte real: se ve el fondo a través, así funciona sobre claro y oscuro.
 */
const BODY =
  'M53.1 376.4 L181.8 130.6 L259.3 265.9 L336.9 130.6 L424.3 295.6 L369.9 325.3 L336.9 263.6 L292.3 345.1 L234.6 345.1 L185.1 256.0 L124.0 376.4 Z';
const SNOW_LINE = '122.3,192.6 161.9,219.7 183.4,203.2 204.2,218.4 224.7,204.5 237.8,195.3';

export function LogoMark({ size = 96, color = '#0E1525' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 512 512">
      <Defs>
        <Mask id="mendogoSnow" maskUnits="userSpaceOnUse" x={0} y={0} width={512} height={512}>
          <Rect width={512} height={512} fill="#fff" />
          <Polyline points={SNOW_LINE} fill="none" stroke="#000" strokeWidth={11.2} strokeLinejoin="miter" />
        </Mask>
      </Defs>
      <Path d={BODY} fill={color} mask="url(#mendogoSnow)" />
      <Circle cx={428.6} cy={352.7} r={29.7} fill={color} />
    </Svg>
  );
}
