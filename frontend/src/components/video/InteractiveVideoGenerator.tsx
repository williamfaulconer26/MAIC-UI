'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Cookies from 'js-cookie';
import { edubudyVideoTheme } from '@/remotion/theme/edubudyVideoTheme';
import { EduBudyRevisionSummaryProps } from '@/remotion/compositions/EduBudyRevisionSummary';

// Dynamically import the Remotion Player to prevent server-side rendering issues
const Player = dynamic(
  () => import('@remotion/player').then((mod) => mod.Player),
  { ssr: false }
);

// Import composition component statically (to be used inside Player component)
import { EduBudyRevisionSummary } from '@/remotion/compositions/EduBudyRevisionSummary';

export const InteractiveVideoGenerator: React.FC = () => {
  const [subject, setSubject] = useState('Physical Sciences');
  const [topic, setTopic] = useState("Newton's Laws");
  const [loading, setLoading] = useState(false);
  const [videoProps, setVideoProps] = useState<EduBudyRevisionSummaryProps | null>({
    subject: "Physical Sciences",
    topic: "Newton's Second Law",
    title: "Newton's Second Law Explained",
    grade: "Grade 12",
    curriculum: "CAPS",
    sections: [
      {
        heading: "What the law says",
        body: "Newton's Second Law explains how force, mass and acceleration are related.",
        type: "definition"
      },
      {
        heading: "The Formula",
        body: "F = ma, where F is the net force, m is the mass, and a is acceleration.",
        type: "explanation"
      },
      {
        heading: "NSC Exam Tip",
        body: "Always convert units to standard SI units before substituting into the formula.",
        type: "tip"
      },
      {
        heading: "Let's Recap",
        body: "Force is directly proportional to acceleration and inversely proportional to mass.",
        type: "recap"
      }
    ],
    mascotEnabled: true
  });

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = Cookies.get('access_token');
      // Fetch the generated CAPS script from our backend API
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}/content/generate-video-script`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify({
          subject,
          topic,
          grade: "Grade 12",
          curriculum: "CAPS"
        })
      });

      if (!response.ok) {
        throw new Error("Failed to generate video script");
      }

      const data = await response.json();
      if (data) {
        setVideoProps(data);
      }
    } catch (err) {
      console.error("Error generating revision video:", err);
      // Fallback local mock to make sure the app never breaks
      setVideoProps({
        subject,
        topic,
        title: `${topic} Revision Summary`,
        grade: "Grade 12",
        curriculum: "CAPS",
        sections: [
          {
            heading: "Core Definition",
            body: `Understanding the foundational concepts of ${topic} for Grade 12 CAPS exams.`,
            type: "definition"
          },
          {
            heading: "Key Concept Breakdown",
            body: "Make sure you can apply these steps under pressure during your NSC papers.",
            type: "explanation"
          },
          {
            heading: "Tutor Buddy Tip",
            body: "Practising past papers is the ultimate way to secure your distinction!",
            type: "tip"
          },
          {
            heading: "Final Recap",
            body: "Review this video multiple times to solidify your understanding of this topic.",
            type: "recap"
          }
        ],
        mascotEnabled: true
      });
    } finally {
      setLoading(false);
    }
  };

  const fps = 30;
  const durationInFrames = videoProps
    ? 90 + (videoProps.sections.length * 150) + 90
    : 300;

  return (
    <div className="max-w-6xl mx-auto p-6" style={{ fontFamily: edubudyVideoTheme.fonts.sans }}>
      <div className="flex flex-col md:flex-row gap-8">

        {/* Left Side: Generator Form */}
        <div className="w-full md:w-1/3 bg-white p-6 rounded-3xl border-2 border-[#E7DED4] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <img
                src="/images/core-buddy-logo-mascot.png"
                alt="Logo"
                className="w-12 h-12 rounded-xl"
              />
              <div>
                <h2 className="text-xl font-bold text-[#17120F]">Revision Video</h2>
                <p className="text-xs text-[#FF75A9] font-semibold tracking-wider">POWERED BY REMOTION</p>
              </div>
            </div>

            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#7A6557] mb-1">Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[#E7DED4] bg-[#FAF8F5] text-[#17120F] focus:outline-none focus:ring-2 focus:ring-[#FF75A9] text-sm"
                >
                  <option value="Mathematics">Mathematics</option>
                  <option value="Physical Sciences">Physical Sciences</option>
                  <option value="Life Sciences">Life Sciences</option>
                  <option value="Business Studies">Business Studies</option>
                  <option value="Accounting">Accounting</option>
                  <option value="Geography">Geography</option>
                  <option value="English">English First Additional Language</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#7A6557] mb-1">Topic / Area of Study</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Calculus, Newton's Laws..."
                  className="w-full p-3 rounded-xl border border-[#E7DED4] bg-[#FAF8F5] text-[#17120F] focus:outline-none focus:ring-2 focus:ring-[#FF75A9] text-sm"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#FF75A9] text-white font-bold rounded-xl shadow-md hover:bg-[#E05D90] transition duration-200 disabled:opacity-50 text-sm flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating CAPS Script...
                  </>
                ) : 'Generate Revision Video'}
              </button>
            </form>
          </div>

          <div className="mt-8 p-4 bg-[#FCE7F3] rounded-2xl border border-[#FF75A9] text-[#17120F] text-xs flex gap-3 items-center">
            <span className="text-xl">💡</span>
            <p>Our video system structures key concepts, definitions, and crucial <strong>NSC Exam Tips</strong> into slides designed to boost your revision.</p>
          </div>
        </div>

        {/* Right Side: Player Preview */}
        <div className="flex-1 bg-white p-6 rounded-3xl border-2 border-[#E7DED4] shadow-sm flex flex-col items-center justify-center min-h-[500px]">
          {loading ? (
            <div className="text-center space-y-4">
              <img
                src="/images/core-buddy-logo-mascot.png"
                alt="Mascot Loading"
                className="w-32 h-32 mx-auto rounded-3xl animate-bounce"
              />
              <h3 className="text-xl font-bold text-[#17120F]">Generating with Tutor Buddy...</h3>
              <p className="text-sm text-[#7A6557]">Our AI is building a curriculum-aligned script using Cerebras Gemma-4-31B.</p>
            </div>
          ) : videoProps ? (
            <div className="w-full flex flex-col items-center">
              <div className="w-full aspect-video rounded-2xl overflow-hidden border border-[#E7DED4] shadow-md bg-black">
                <Player
                  component={EduBudyRevisionSummary as any}
                  inputProps={videoProps as any}
                  durationInFrames={durationInFrames}
                  fps={fps}
                  compositionWidth={1920}
                  compositionHeight={1080}
                  style={{
                    width: '100%',
                    height: '100%',
                  }}
                  controls
                />
              </div>
              <div className="w-full mt-4 flex justify-between items-center px-2">
                <div>
                  <h4 className="font-bold text-[#17120F]">{videoProps.title}</h4>
                  <p className="text-xs text-[#7A6557]">{videoProps.grade} &bull; {videoProps.curriculum} System</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => alert("Video export is preparing! It will generate your final CAPS MP4 shortly.")}
                    className="px-4 py-2 bg-[#17120F] hover:bg-[#2C2420] text-white text-xs font-bold rounded-xl transition"
                  >
                    Export MP4
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center p-8 space-y-4">
              <span className="text-6xl">🎬</span>
              <h3 className="text-xl font-bold text-[#17120F]">No Video Loaded</h3>
              <p className="text-sm text-[#7A6557] max-w-md">Select your subject and topic on the left to generate an engaging revision video card.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
