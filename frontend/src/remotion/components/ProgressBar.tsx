import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { edubudyVideoTheme } from '../theme/edubudyVideoTheme';

export const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = frame / durationInFrames;

  return (
    <div style={{
      position: 'absolute',
      bottom: 0,
      left: 0,
      width: '100%',
      height: '12px',
      backgroundColor: edubudyVideoTheme.colors.warmBorder,
      zIndex: 100,
    }}>
      <div style={{
        width: `${progress * 100}%`,
        height: '100%',
        backgroundColor: edubudyVideoTheme.colors.accentPink,
      }} />
    </div>
  );
};
