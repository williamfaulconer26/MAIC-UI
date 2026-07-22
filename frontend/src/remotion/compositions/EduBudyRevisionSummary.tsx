import React from 'react';
import { Sequence, useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { edubudyVideoTheme } from '../theme/edubudyVideoTheme';
import { VideoFrame } from '../components/VideoFrame';
import { SectionCard } from '../components/SectionCard';
import { MascotBubble } from '../components/MascotBubble';

export interface Section {
  heading: string;
  body: string;
  type?: "definition" | "explanation" | "tip" | "question" | "answer" | "recap" | "outro" | string;
}

export interface EduBudyRevisionSummaryProps {
  subject: string;
  topic: string;
  title: string;
  grade?: string;
  curriculum?: string;
  exam?: string;
  sections: Section[];
  mascotEnabled?: boolean;
}

export const EduBudyRevisionSummary: React.FC<EduBudyRevisionSummaryProps> = ({
  subject,
  topic,
  title,
  grade = "Grade 12",
  curriculum = "CAPS",
  sections = [],
  mascotEnabled = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const INTRO_DURATION = 90; // 3 seconds
  const SECTION_DURATION = 150; // 5 seconds
  const OUTRO_DURATION = 90; // 3 seconds

  return (
    <VideoFrame
      subject={subject}
      topic={topic}
      grade={grade}
      curriculum={curriculum}
    >
      {/* 1. Intro Sequence */}
      <Sequence from={0} durationInFrames={INTRO_DURATION}>
        <IntroScene title={title} subject={subject} />
      </Sequence>

      {/* 2. Dynamic Sections Sequences */}
      {sections.map((section, index) => {
        const startFrame = INTRO_DURATION + (index * SECTION_DURATION);
        return (
          <Sequence
            key={index}
            from={startFrame}
            durationInFrames={SECTION_DURATION}
          >
            <SectionScene section={section} mascotEnabled={mascotEnabled} />
          </Sequence>
        );
      })}

      {/* 3. Outro Sequence */}
      <Sequence
        from={INTRO_DURATION + (sections.length * SECTION_DURATION)}
        durationInFrames={OUTRO_DURATION}
      >
        <OutroScene topic={topic} />
      </Sequence>
    </VideoFrame>
  );
};

// --- Scene Subcomponents ---

interface IntroSceneProps {
  title: string;
  subject: string;
}

const IntroScene: React.FC<IntroSceneProps> = ({ title, subject }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleScale = spring({
    frame,
    fps,
    config: { damping: 12 },
  });

  return (
    <div style={{
      textAlign: 'center',
      fontFamily: edubudyVideoTheme.fonts.sans,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '20px',
    }}>
      <h3 style={{
        fontSize: '28px',
        color: edubudyVideoTheme.colors.accentPink,
        textTransform: 'uppercase',
        letterSpacing: '2px',
        fontWeight: 800,
        margin: 0,
      }}>
        {subject} Revision Summary
      </h3>
      <h1 style={{
        fontSize: '56px',
        fontWeight: 900,
        color: edubudyVideoTheme.colors.text,
        transform: `scale(${titleScale})`,
        lineHeight: 1.2,
        maxWidth: '850px',
        margin: 0,
      }}>
        {title}
      </h1>
      <p style={{
        fontSize: '22px',
        color: edubudyVideoTheme.colors.mutedBrown,
        fontWeight: 500,
        margin: '10px 0 0 0',
      }}>
        Let's revise and master this topic!
      </p>
    </div>
  );
};

interface SectionSceneProps {
  section: Section;
  mascotEnabled: boolean;
}

const SectionScene: React.FC<SectionSceneProps> = ({ section, mascotEnabled }) => {
  const isTip = section.type === 'tip' || section.heading.toLowerCase().includes('tip');

  if (isTip && mascotEnabled) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '30px',
        width: '100%',
        alignItems: 'center',
      }}>
        <SectionCard
          heading={section.heading}
          body={section.body}
          type={section.type}
        />
        <MascotBubble message="Remember, the examiners love testing this point! Take extra care here." />
      </div>
    );
  }

  return (
    <SectionCard
      heading={section.heading}
      body={section.body}
      type={section.type}
    />
  );
};

interface OutroSceneProps {
  topic: string;
}

const OutroScene: React.FC<OutroSceneProps> = ({ topic }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame,
    fps,
    config: { damping: 10 },
  });

  return (
    <div style={{
      textAlign: 'center',
      fontFamily: edubudyVideoTheme.fonts.sans,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '32px',
      transform: `scale(${scale})`,
    }}>
      <img
        src="/images/core-buddy-logo-mascot.png"
        alt="Mascot Success"
        style={{
          width: '120px',
          height: '120px',
          borderRadius: '30px',
          boxShadow: '0 12px 30px rgba(255, 117, 169, 0.3)',
        }}
      />
      <div>
        <h2 style={{
          fontSize: '44px',
          fontWeight: 900,
          color: edubudyVideoTheme.colors.text,
          margin: '0 0 12px 0',
        }}>
          Topic Complete!
        </h2>
        <p style={{
          fontSize: '24px',
          color: edubudyVideoTheme.colors.mutedBrown,
          fontWeight: 500,
          margin: 0,
          maxWidth: '600px',
          lineHeight: 1.4,
        }}>
          You've successfully revised <strong>{topic}</strong>. Keep going, buddy! Success is yours.
        </p>
      </div>
    </div>
  );
};
