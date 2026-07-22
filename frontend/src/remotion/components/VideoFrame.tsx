import React from 'react';
import { edubudyVideoTheme } from '../theme/edubudyVideoTheme';
import { EduBudyLogo } from './EduBudyLogo';
import { ProgressBar } from './ProgressBar';

interface VideoFrameProps {
  children: React.ReactNode;
  subject?: string;
  topic?: string;
  grade?: string;
  curriculum?: string;
}

export const VideoFrame: React.FC<VideoFrameProps> = ({
  children,
  subject = "Revision",
  topic = "Summary",
  grade = "Grade 12",
  curriculum = "CAPS",
}) => {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      backgroundColor: edubudyVideoTheme.colors.background,
      position: 'relative',
      padding: '60px',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      overflow: 'hidden',
    }}>
      {/* Header Area */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
      }}>
        <EduBudyLogo />
        <div style={{
          display: 'flex',
          gap: '12px',
        }}>
          <span style={{
            fontSize: '16px',
            fontWeight: 600,
            padding: '8px 16px',
            backgroundColor: edubudyVideoTheme.colors.card,
            border: `1.5px solid ${edubudyVideoTheme.colors.warmBorder}`,
            color: edubudyVideoTheme.colors.mutedBrown,
            borderRadius: '16px',
            fontFamily: edubudyVideoTheme.fonts.sans,
          }}>
            {grade}
          </span>
          <span style={{
            fontSize: '16px',
            fontWeight: 700,
            padding: '8px 16px',
            backgroundColor: edubudyVideoTheme.colors.softPink,
            border: `1.5px solid ${edubudyVideoTheme.colors.accentPink}`,
            color: edubudyVideoTheme.colors.accentPink,
            borderRadius: '16px',
            fontFamily: edubudyVideoTheme.fonts.sans,
          }}>
            {curriculum}
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
      }}>
        {children}
      </div>

      {/* Footer Area */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
      }}>
        <div style={{
          fontFamily: edubudyVideoTheme.fonts.sans,
          fontSize: '18px',
          color: edubudyVideoTheme.colors.mutedBrown,
          fontWeight: 500,
        }}>
          {subject} &bull; {topic}
        </div>
        <div style={{
          fontFamily: edubudyVideoTheme.fonts.sans,
          fontSize: '16px',
          color: edubudyVideoTheme.colors.accentPink,
          fontWeight: 700,
          letterSpacing: '1px',
          textTransform: 'uppercase',
        }}>
          NSC EXAM READY
        </div>
      </div>

      {/* Bottom Progress Bar */}
      <ProgressBar />
    </div>
  );
};
