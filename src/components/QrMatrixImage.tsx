import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { buildQrMatrix } from './buildQrMatrix';

type Props = {
  payload: string;
  size: number;
  color: string;
};

/** QR matrix via SVG (Android / iOS) */
const QrMatrixImage = ({ payload, size, color }: Props) => {
  const cells = useMemo(() => buildQrMatrix(payload), [payload]);
  const n = cells.length || 1;
  const cell = size / n;
  const bg = '#FFFFFF';

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Rect x={0} y={0} width={size} height={size} fill={bg} />
        {cells.map((row, ri) =>
          row.map((dark, ci) =>
            dark ? (
              <Rect
                key={`${ri}-${ci}`}
                x={ci * cell}
                y={ri * cell}
                width={cell}
                height={cell}
                fill={color}
              />
            ) : null
          )
        )}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden', backgroundColor: '#FFF' },
});

export default QrMatrixImage;
