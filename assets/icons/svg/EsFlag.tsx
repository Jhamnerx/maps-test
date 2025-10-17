import * as React from 'react';
import Svg, { Path, SvgProps } from 'react-native-svg';
const EsFlag = (props: SvgProps) => (
  <Svg width={900} height={600} viewBox="0 0 900 600" {...props}>
    <Path fill="#D91023" d="M0 0h900v600H0z" />
    <Path fill="#fff" d="M300 0h300v600H300z" />
  </Svg>
);
export default EsFlag;
