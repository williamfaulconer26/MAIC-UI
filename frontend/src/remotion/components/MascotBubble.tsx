import React from 'react';
import { useCurrentFrame, spring, useVideoConfig } from 'remotion';
import { edubudyVideoTheme } from '../theme/edubudyVideoTheme';

interface MascotBubbleProps {
  message: string;
}

export const MascotBubble: React.FC<MascotBubbleProps> = ({ message }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Gentle floating animation
  const bounce = Math.sin(frame * 0.1) * 8;

  // Spring animation for entrance scale
  const scale = spring({
    frame,
    fps,
    config: { damping: 12 },
  });

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '24px',
      transform: `scale(${scale}) translateY(${bounce}px)`,
      padding: '24px',
      backgroundColor: edubudyVideoTheme.colors.softPink,
      borderRadius: '24px',
      border: `2px solid ${edubudyVideoTheme.colors.accentPink}`,
      boxShadow: '0 8px 30px rgba(244, 114, 182, 0.15)',
      maxWidth: '85%',
      margin: '0 auto',
    }}>
      <img
        src="/images/core-buddy-logo-mascot.png"
        alt="Tutor Buddy Mascot"
        style={{
          width: '80px',
          height: '80px',
          borderRadius: '20px',
          flexShrink: 0,
        }}
      />
      <div style={{
        color: edubudyVideoTheme.colors.text,
        fontFamily: edubudyVideoTheme.fonts.sans,
        fontSize: '22px',
        lineHeight: 1.5,
        fontWeight: 500,
      }}>
        {message}
      </div>
    </div>
  );
};
