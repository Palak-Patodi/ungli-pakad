import Svg, { Circle, Path } from 'react-native-svg';

import { Brand } from '@/constants/brand';

type LogoMarkProps = {
  size?: number;
  /** Use on indigo or dark surfaces — inverts arm stroke to cream. */
  onDark?: boolean;
};

export function LogoMark({ size = 56, onDark = false }: LogoMarkProps) {
  const armStroke = onDark ? Brand.cream : Brand.indigo;

  return (
    <Svg width={size} height={size} viewBox="0 0 400 400" accessibilityLabel="Ungli Pakad">
      <Circle
        cx={200}
        cy={110}
        r={64}
        fill="none"
        stroke={Brand.saffron}
        strokeWidth={6}
        opacity={0.55}
      />
      <Circle cx={200} cy={110} r={40} fill={Brand.saffron} />
      <Path
        d="M110 175V240A90 90 0 0 0 290 240V175"
        fill="none"
        stroke={armStroke}
        strokeWidth={44}
        strokeLinecap="round"
      />
    </Svg>
  );
}