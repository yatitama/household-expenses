import React from 'react';
import { View, StyleSheet } from 'react-native';

interface Props {
  progress: number; // 0-1
  color?: string;
  height?: number;
}

export default function ProgressBar({ progress, color = '#4ECDC4', height = 8 }: Props) {
  const clampedProgress = Math.max(0, Math.min(1, progress));
  return (
    <View style={[styles.track, { height }]}>
      <View style={[styles.fill, { width: `${clampedProgress * 100}%`, backgroundColor: color, height }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: '#E8E8E8',
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: 4,
  },
});
