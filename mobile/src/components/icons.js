import React from 'react';
import Svg, { Path } from 'react-native-svg';

export function Chevron({ dir = 'right', size = 18, color = '#917A5C' }) {
  const paths = {
    right: 'M9 6l6 6-6 6z',
    left: 'M15 6l-6 6 6 6z',
    down: 'M7 10l5 5 5-5z',
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d={paths[dir]} />
    </Svg>
  );
}

export function Pin({ size = 14, color = '#A75D1E' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
    </Svg>
  );
}
