import React from 'react';
import { useCurrentFrame, spring, useVideoConfig } from 'remotion';
import { edubudyVideoTheme } from '../theme/edubudyVideoTheme';

interface SectionCardProps {
  heading: string;
  body: string;
  type?: "definition" | "explanation" | "tip" | "question" | "answer" | "recap" | string;
}

export const SectionCard: React.FC<SectionCardProps> = ({ heading, body, type }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance spring animation
  const scale = spring({
    frame,
    fps,
    config: { damping: 14, mass: 0.5 },
  });

  // Get accent colors based on type
  const isTip = type === 'tip' || heading.toLowerCase().includes('tip');
  const cardBg = isTip ? edubudyVideoTheme.colors.softPink : edubudyVideoTheme.colors.card;
  const borderColor = isTip ? edubudyVideoTheme.colors.accentPink : edubudyVideoTheme.colors.warmBorder;

  return (
    <div style={{
      transform: `scale(${scale})`,
      backgroundColor: cardBg,
      borderRadius: '24px',
      border: `2px solid ${borderColor}`,
      padding: '40px',
      boxShadow: '0 12px 40px rgba(23, 18, 15, 0.05)',
      width: '85%',
      maxWidth: '800px',
      margin: '0 auto',
      fontFamily: edubudyVideoTheme.fonts.sans,
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '20px',
      }}>
        {isTip && (
          <span style={{
            backgroundColor: edubudyVideoTheme.colors.accentPink,
            color: '#FFFFFF',
            fontSize: '14px',
            fontWeight: 'bold',
            padding: '6px 14px',
            borderRadius: '12px',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}>
            Exam Tip
          </span>
        )}
        <h2 style={{
          fontSize: '32px',
          fontWeight: 'bold',
          color: edubudyVideoTheme.colors.text,
          margin: 0,
        }}>
          {heading}
        </h2>
      </div>
      <p style={{
        fontSize: '24px',
        lineHeight: 1.6,
        color: edubudyVideoTheme.colors.text,
        margin: 0,
        whiteSpace: 'pre-line',
      }}>
        {body}
      </p>
    </div>
  );
};
