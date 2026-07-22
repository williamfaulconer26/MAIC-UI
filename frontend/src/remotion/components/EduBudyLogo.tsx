import React from 'react';
import { edubudyVideoTheme } from '../theme/edubudyVideoTheme';

interface EduBudyLogoProps {
  style?: React.CSSProperties;
}

export const EduBudyLogo: React.FC<EduBudyLogoProps> = ({ style }) => {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      ...style,
    }}>
      <img
        src="/images/core-buddy-logo-mascot.png"
        alt="Mascot"
        style={{
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          border: `2px solid ${edubudyVideoTheme.colors.accentPink}`,
        }}
      />
      <div style={{
        display: 'flex',
        flexDirection: 'column',
      }}>
        <span style={{
          fontSize: '24px',
          fontWeight: 'bold',
          color: edubudyVideoTheme.colors.text,
          fontFamily: edubudyVideoTheme.fonts.sans,
          lineHeight: 1.1,
        }}>
          Orminco
        </span>
        <span style={{
          fontSize: '16px',
          color: edubudyVideoTheme.colors.accentPink,
          fontFamily: edubudyVideoTheme.fonts.sans,
          fontWeight: 600,
          letterSpacing: '1px',
        }}>
          EduBudy
        </span>
      </div>
    </div>
  );
};
