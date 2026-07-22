import json
import logging
import re
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from src.core.database import get_db
from src.services.ai_processor import get_ai_processor
from src.api.auth import get_current_user
from src.models.user import User

logger = logging.getLogger(__name__)
router = APIRouter()

# ---------------------------------------------------------------------------
# Request and Response Schemas
# ---------------------------------------------------------------------------

class VideoScriptSection(BaseModel):
    heading: str = Field(..., description="Short heading of the revision slide/card")
    body: str = Field(..., description="Concise body text containing the study explanation")
    type: str = Field(..., description="Type of section: intro, definition, explanation, example, question, answer, tip, recap, outro")

class VideoScriptRequest(BaseModel):
    subject: str = Field(..., example="Physical Sciences")
    topic: str = Field(..., example="Newton's Second Law")
    grade: str = Field("Grade 12", example="Grade 12")
    curriculum: str = Field("CAPS", example="CAPS")
    exam: str = Field("NSC", example="NSC")
    videoType: str = Field("revision_summary", example="revision_summary")
    sourceText: Optional[str] = Field("", example="")
    difficulty: Optional[str] = Field("exam-ready", example="exam-ready")

class VideoScriptResponse(BaseModel):
    videoType: str
    subject: str
    topic: str
    grade: str
    curriculum: str
    exam: str
    title: str
    sections: List[VideoScriptSection]
    mascotEnabled: bool = True

# ---------------------------------------------------------------------------
# High-Quality Fallback Script Generator
# ---------------------------------------------------------------------------

def generate_caps_fallback(subject: str, topic: str, grade: str, curriculum: str, exam: str, video_type: str) -> dict:
    """Generates a robust, friendly, CAPS curriculum-aligned fallback script for Grade 12 learners."""
    logger.info(f"Generating high-quality CAPS fallback script for: {subject} - {topic}")

    # Customize based on subject
    subject_lower = subject.lower()

    if "physical" in subject_lower:
        sections = [
            {
                "heading": f"Welcome to {topic} Revision",
                "body": f"Let's revise {topic} together for your upcoming {exam} exam. Grab your formula sheet and let's get focused!",
                "type": "intro"
            },
            {
                "heading": "Core Definition",
                "body": f"Understanding the fundamental definitions of {topic} is vital, as the {curriculum} exams demand exact scientific terminology.",
                "type": "definition"
            },
            {
                "heading": "Worked Example & Formula",
                "body": "Always start by listing your known variables. Write down the matching formula, substitute the values carefully, and calculate.",
                "type": "example"
            },
            {
                "heading": "Tutor Buddy Exam Tip",
                "body": "Ensure all physical quantities are converted to standard SI units (e.g. mass in kg, distance in meters) before substituting!",
                "type": "tip"
            },
            {
                "heading": "Quick Summary Recap",
                "body": f"Review key principles of {topic}, practice at least 3 past NSC exam papers, and secure your distinction. You've got this!",
                "type": "recap"
            }
        ]
    elif "math" in subject_lower:
        sections = [
            {
                "heading": f"Mastering {topic}",
                "body": f"Welcome! {topic} is a key topic in the Grade 12 {curriculum} Mathematics Paper. Let's make it simple step-by-step.",
                "type": "intro"
            },
            {
                "heading": "Core Concept",
                "body": f"Identify the structure of the problem. {topic} relies on clear rules and theorems which must be stated clearly.",
                "type": "definition"
            },
            {
                "heading": "Step-by-Step Method",
                "body": "Always show your working clearly. Markers look for standard algebraic steps and correct theorem statements.",
                "type": "explanation"
            },
            {
                "heading": "Tutor Buddy Exam Tip",
                "body": "Don't skip intermediate steps in your calculations. Partial marks can save your Grade 12 results!",
                "type": "tip"
            },
            {
                "heading": "Final Math Recap",
                "body": f"Keep your mathematical concepts sharp. Consistent daily practice is the ultimate way to secure your CAPS distinction!",
                "type": "recap"
            }
        ]
    else: # general / life sciences / accounting etc
        sections = [
            {
                "heading": f"Let's Revise {topic}",
                "body": f"Welcome, buddy! Let's build absolute confidence in {topic} for your Grade 12 {curriculum} {exam} exams.",
                "type": "intro"
            },
            {
                "heading": "Key Terminology",
                "body": f"In {subject}, exact definitions score full marks. Pay close attention to standard keywords and exam guidelines.",
                "type": "definition"
            },
            {
                "heading": "Concept Breakdown",
                "body": "Break complex processes into sequential steps. Clear pathways make active recall much easier under exam conditions.",
                "type": "explanation"
            },
            {
                "heading": "Tutor Buddy Exam Tip",
                "body": "Read each question carefully. Highlight action words like 'Explain', 'Compare', or 'Evaluate' to format your answer correctly.",
                "type": "tip"
            },
            {
                "heading": "Encouraging Recap",
                "body": f"Revision is complete! Keep reviewing these summary slides and stay confident. You are ready for {exam}!",
                "type": "recap"
            }
        ]

    return {
        "videoType": video_type,
        "subject": subject,
        "topic": topic,
        "grade": grade,
        "curriculum": curriculum,
        "exam": exam,
        "title": f"{topic} Revision Summary",
        "sections": sections,
        "mascotEnabled": True
    }

# ---------------------------------------------------------------------------
# Validation Helpers
# ---------------------------------------------------------------------------

def validate_and_sanitize_script(data: dict, fallback: dict) -> dict:
    """Validates the generated script and applies fallback defaults where necessary to guarantee absolute stability."""
    try:
        # Check required root fields
        validated = {}
        validated["videoType"] = str(data.get("videoType", fallback["videoType"]))
        validated["subject"] = str(data.get("subject", fallback["subject"]))
        validated["topic"] = str(data.get("topic", fallback["topic"]))
        validated["grade"] = str(data.get("grade", fallback["grade"]))
        validated["curriculum"] = str(data.get("curriculum", fallback["curriculum"]))
        validated["exam"] = str(data.get("exam", fallback["exam"]))
        validated["title"] = str(data.get("title", fallback["title"]))
        validated["mascotEnabled"] = bool(data.get("mascotEnabled", True))

        # Check sections
        sections_raw = data.get("sections")
        if not isinstance(sections_raw, list) or len(sections_raw) == 0:
            logger.warning("Invalid or empty sections in AI output, using fallback sections.")
            validated["sections"] = fallback["sections"]
            return validated

        allowed_types = {"intro", "definition", "explanation", "example", "question", "answer", "tip", "recap", "outro"}
        validated_sections = []

        for sec in sections_raw:
            if not isinstance(sec, dict):
                continue

            heading = str(sec.get("heading", "Key Point")).strip()
            body = str(sec.get("body", "")).strip()
            sec_type = str(sec.get("type", "explanation")).strip().lower()

            if not body:
                continue

            # Ensure valid type
            if sec_type not in allowed_types:
                sec_type = "explanation"

            # Enforce body length constraint (max 250 characters for visual fit)
            if len(body) > 250:
                body = body[:247] + "..."

            validated_sections.append({
                "heading": heading,
                "body": body,
                "type": sec_type
            })

        if not validated_sections:
            validated["sections"] = fallback["sections"]
        else:
            validated["sections"] = validated_sections

        return validated

    except Exception as e:
        logger.error(f"Error validating script: {e}")
        return fallback

# ---------------------------------------------------------------------------
# API Endpoint
# ---------------------------------------------------------------------------

@router.post("/generate-video-script", response_model=VideoScriptResponse)
async def generate_video_script(
    req: VideoScriptRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Generates a Grade 12 CAPS/NSC curriculum-aligned revision video script
    powered by the Cerebras cloud AI engine.
    """
    fallback_script = generate_caps_fallback(
        subject=req.subject,
        topic=req.topic,
        grade=req.grade,
        curriculum=req.curriculum,
        exam=req.exam,
        video_type=req.videoType
    )

    try:
        # Get AI Processor and Chinese/Cerebras Provider
        ai_processor = get_ai_processor()
        provider = ai_processor.provider

        # Construct System Prompt
        system_prompt = (
            "You are Tutor Buddy, an AI revision assistant for South African Grade 12 learners "
            "preparing for CAPS-aligned National Senior Certificate (NSC) exams.\n\n"
            "Your objective is to generate a high-quality, friendly, and curriculum-aligned revision video script. "
            "The output MUST be structured JSON ONLY. Do not wrap the JSON in markdown blocks (like ```json), "
            "do not provide any introductory or concluding conversational text outside of the JSON. Just return raw JSON.\n\n"
            "Allowed section types:\n"
            "- intro\n"
            "- definition\n"
            "- explanation\n"
            "- example\n"
            "- question\n"
            "- answer\n"
            "- tip\n"
            "- recap\n"
            "- outro\n\n"
            "Keep each section's body concise (under 200 characters), warm, and suitable for animated cards. "
            "Do not use long paragraphs or university-level explanations."
        )

        user_prompt = f"""Create a revision video script for:
Subject: {req.subject}
Topic: {req.topic}
Grade: {req.grade}
Curriculum: {req.curriculum}
Exam: {req.exam}

The JSON response MUST match this exact schema:
{{
  "videoType": "{req.videoType}",
  "subject": "{req.subject}",
  "topic": "{req.topic}",
  "grade": "{req.grade}",
  "curriculum": "{req.curriculum}",
  "exam": "{req.exam}",
  "title": "{req.topic} Revision Summary",
  "sections": [
    {{
      "heading": "...",
      "body": "...",
      "type": "intro"
    }},
    ...
  ],
  "mascotEnabled": true
}}"""

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]

        logger.info(f"Invoking Cerebras Cloud Gemma-4-31B model for video script: {req.subject} - {req.topic}")

        # Invoke Cerebras
        response = await provider._run_zhipu_call(
            model=provider.text_model,
            messages=messages,
            max_tokens=2048
        )

        if response and response.choices and response.choices[0].message:
            completion_text = response.choices[0].message.content.strip()

            # Clean up the markdown wrappers if the AI included them
            completion_text = re.sub(r"^```json\s*", "", completion_text, flags=re.IGNORECASE)
            completion_text = re.sub(r"\s*```$", "", completion_text, flags=re.IGNORECASE)
            completion_text = completion_text.strip()

            # Attempt JSON parse
            try:
                data = json.loads(completion_text)
                validated_data = validate_and_sanitize_script(data, fallback_script)
                return validated_data
            except json.JSONDecodeError as json_err:
                logger.warning(f"Failed to parse JSON from AI response: {json_err}. Using fallback.")
                return fallback_script
        else:
            logger.warning("Empty response from AI engine, using fallback.")
            return fallback_script

    except Exception as e:
        logger.error(f"Error in generate_video_script API: {e}. Using high-quality fallback.")
        return fallback_script
