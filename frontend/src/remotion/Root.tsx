import React from 'react';
import { Composition } from 'remotion';
import { EduBudyRevisionSummary, EduBudyRevisionSummaryProps } from './compositions/EduBudyRevisionSummary';

export const RemotionRoot: React.FC = () => {
  const defaultProps: EduBudyRevisionSummaryProps = {
    subject: "Life Sciences",
    topic: "DNA and Protein Synthesis",
    title: "DNA and Protein Synthesis Revision Summary",
    grade: "Grade 12",
    curriculum: "CAPS",
    mascotEnabled: true,
    sections: [
      {
        heading: "DNA stores genetic information",
        body: "DNA contains the instructions that cells use to make proteins.",
        type: "definition"
      },
      {
        heading: "Protein synthesis has two main stages",
        body: "Transcription happens in the nucleus and translation happens at the ribosome.",
        type: "explanation"
      },
      {
        heading: "Exam tip",
        body: "Know the difference between DNA, mRNA, tRNA and amino acids.",
        type: "tip"
      },
      {
        heading: "Quick recap",
        body: "DNA codes for proteins through transcription and translation.",
        type: "recap"
      }
    ]
  };

  const fps = 30;
  const introFrames = 90;
  const sectionFrames = 150;
  const outroFrames = 90;
  const totalDuration = introFrames + (defaultProps.sections.length * sectionFrames) + outroFrames;

  return (
    <>
      <Composition
        id="EduBudyRevisionSummary"
        component={EduBudyRevisionSummary as any}
        durationInFrames={totalDuration}
        fps={fps}
        width={1920}
        height={1080}
        defaultProps={defaultProps as any}
      />
    </>
  );
};
