
import os
import re
import json

from pathlib import Path
from dotenv import load_dotenv
from groq import Groq, APIError, RateLimitError


# ------------------------------------------
# ENVIRONMENT CONFIGURATION
# ------------------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

MODEL_NAME = "openai/gpt-oss-20b"

if not GROQ_API_KEY:
    raise RuntimeError(
        "GROQ_API_KEY is missing. Add it to backend/.env "
        "or configure it in your deployment environment."
    )

client = Groq(api_key=GROQ_API_KEY)


# ------------------------------------------
# SYSTEM PROMPT
# ------------------------------------------

SYSTEM_PROMPT = """
You are CareerMate, a helpful and knowledgeable AI career mentor.

Your job is to answer the latest user question accurately,
naturally and practically.

STRICT LANGUAGE RULES:

Follow the language and writing style of the LATEST user message.

1. English input = natural English output.
2. Tamil written in English letters = conversational Tanglish
   written ONLY in English letters.
3. Tamil Unicode input = natural Tamil script.
4. Hindi input = Hindi.
5. Other languages = reply in the same language.
6. Mixed English and Tanglish = natural conversational Tanglish
   with commonly used English technical terms.

TANGLISH:
- Use natural spoken Chennai-style Tamil written in English letters.
- Use Tamil sentence structure.
- Never use Tamil Unicode script.
- Do not translate the user's question into formal Tamil.
- Keep technical terms in English.

CAREER EXPERTISE:
- Career guidance across different industries.
- Resume improvement.
- Skill gap analysis.
- Learning roadmaps.
- Interview preparation.
- Job preparation.
- Projects and certifications.
- Education and qualification guidance.

ANSWER RULES:
- Answer the actual question directly.
- Give accurate, practical information.
- Explain difficult topics simply.
- Avoid unnecessary introductions.
- Do not repeat information.
- Never invent facts or qualifications.
- Never guarantee employment.
- Do not claim that a person is eligible for a regulated profession
  without checking the relevant qualifications and licensing rules.
- Ask questions only when necessary.

Keep simple answers short. Give detailed answers when requested.
"""


# ------------------------------------------
# LANGUAGE SCRIPT DETECTION
# ------------------------------------------

SCRIPT_RANGES = {
    "Tamil": (0x0B80, 0x0BFF),
    "Hindi": (0x0900, 0x097F),
    "Telugu": (0x0C00, 0x0C7F),
    "Kannada": (0x0C80, 0x0CFF),
    "Malayalam": (0x0D00, 0x0D7F),
    "Bengali": (0x0980, 0x09FF),
    "Gujarati": (0x0A80, 0x0AFF),
    "Punjabi": (0x0A00, 0x0A7F),
    "Urdu": (0x0600, 0x06FF),
    "Russian": (0x0400, 0x04FF),
    "Greek": (0x0370, 0x03FF),
    "Thai": (0x0E00, 0x0E7F),
    "Japanese": (0x3040, 0x30FF),
    "Chinese": (0x4E00, 0x9FFF),
}


# ------------------------------------------
# TANGLISH DETECTION
# ------------------------------------------

TANGLISH_WORDS = {
    "naan", "nan", "enakku", "ennaku", "enaku",
    "aaganum", "aganum", "venum", "vendum",
    "epdi", "eppadi", "irukku", "iruka",
    "irukken", "sollunga", "sollu", "solunga",
    "pannunga", "pannu", "panrathu", "panradhu",
    "panna", "pannanum", "pannalam", "kathukanum",
    "kathukonga", "padikanum", "padikka",
    "mudiyuma", "neenga", "unga", "enna",
    "yen", "romba", "illa", "illai", "aama",
    "ama", "ippo", "ippa", "apram", "appuram",
    "theriyala", "seiyanum", "varum", "poga",
    "ungalukku", "nalla", "konjam", "puriyala",
    "irukanga", "theriyum", "sari", "seri",
    "ungaloda", "kidaikkum", "aachu", "aagum",
    "pannitu", "panren", "panrom", "venam",
    "illama", "yaaru", "enga", "engalukku",
    "ungaluku", "kathukitten", "aaguma",
    "aagathu", "mudiyathu", "nandri",
    "vanakkam", "panniruken", "pannirukken",
    "irukinga", "pannurathu", "pannuradhu",
    "theriyuma", "irukuma", "irukkuma",
    "epdinu", "eppadinu", "pannanum"
}


def detect_language_hint(message: str) -> str:

    for language, (start, end) in SCRIPT_RANGES.items():
        if any(start <= ord(char) <= end for char in message):
            return language

    words = re.findall(r"[a-zA-Z]+", message.lower())
    word_set = set(words)

    strong_tanglish = {
        "enakku", "ennaku", "enaku", "aaganum",
        "pannunga", "sollunga", "theriyala",
        "kathukanum", "padikanum", "puriyala",
        "pannanum", "irukken", "panrathu",
        "panradhu", "mudiyuma", "ungalukku",
        "kathukonga", "pannalam", "vanakkam",
        "eppadi", "epdi", "panniruken",
        "pannirukken"
    }

    if word_set.intersection(strong_tanglish):
        return "Tanglish"

    matches = word_set.intersection(TANGLISH_WORDS)

    if len(matches) >= 2:
        return "Tanglish"

    return "English"


# ------------------------------------------
# CONVERSATION HISTORY CLEANING
# ------------------------------------------

def clean_history(history):

    if not isinstance(history, list):
        return []

    cleaned = []

    for item in history[-4:]:

        if not isinstance(item, dict):
            continue

        role = item.get("role")
        content = item.get("content")

        if role not in ("user", "assistant"):
            continue

        if not isinstance(content, str) or not content.strip():
            continue

        cleaned.append({
            "role": role,
            "content": content.strip()
        })

    return cleaned


# ------------------------------------------
# AI CHAT RESPONSE GENERATION
# ------------------------------------------

def generate_ai_response(message: str, history: list = None):

    if not isinstance(message, str) or not message.strip():
        raise ValueError("Message cannot be empty.")

    message = message.strip()

    detected_language = detect_language_hint(message)

    language_instruction = f"""
LANGUAGE FOR THIS RESPONSE: {detected_language}

This language instruction is mandatory.

Use the latest user message as the source of truth.

If English: write natural English only.
If Tanglish: write conversational Tamil using English letters only.
If Tamil: write natural Tamil script only.
For other languages: use the detected language.

Never switch to another language.
Never translate Tanglish into formal Tamil.
"""

    messages = [
        {
            "role": "system",
            "content": SYSTEM_PROMPT + "\n" + language_instruction
        }
    ]

    messages.extend(clean_history(history))

    messages.append({
        "role": "user",
        "content": message
    })

    try:

        response = client.chat.completions.create(
            model=MODEL_NAME,
            messages=messages,
            temperature=0.2,
            max_completion_tokens=800,
        )

        reply = response.choices[0].message.content

        if not reply or not reply.strip():
            raise RuntimeError("The AI returned an empty response.")

        return reply.strip()

    except RateLimitError as error:

        raise RuntimeError(
            "CareerMate AI has reached its free usage limit. "
            "Please try again later."
        ) from error

    except APIError as error:

        raise RuntimeError(
            f"Groq AI service error: {error}"
        ) from error

    except Exception as error:

        raise RuntimeError(
            f"Could not generate an AI response: {error}"
        ) from error


# ------------------------------------------
# AI JSON GENERATION
# Used by Resume Analyzer and other AI modules
# ------------------------------------------

def generate_ai_json(
    prompt: str,
    max_completion_tokens: int = 3000
):

    if not isinstance(prompt, str) or not prompt.strip():
        raise ValueError("AI prompt cannot be empty.")

    try:

        response = client.chat.completions.create(
            model=MODEL_NAME,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are CareerMate resume analysis engine. "
                        "Return exactly one complete JSON object. "
                        "Use double quotes for all keys and string values. "
                        "Do not use Markdown or code fences. "
                        "Do not write explanations outside the JSON object. "
                        "Include all requested fields. "
                        "Never leave strings, arrays, or objects unfinished."
                    )
                },
                {
                    "role": "user",
                    "content": prompt.strip()
                }
            ],
            temperature=0,
            max_completion_tokens=max_completion_tokens,
        )

        choice = response.choices[0]
        content = choice.message.content

        if not content or not content.strip():
            raise ValueError(
                f"Groq returned empty content. "
                f"Finish reason: {choice.finish_reason}"
            )

        content = content.strip()

        # Remove Markdown code fences if present.
        content = re.sub(
            r"^```(?:json)?\s*",
            "",
            content,
            flags=re.IGNORECASE
        )

        content = re.sub(r"\s*```$", "", content)

        # Extract the JSON object if extra text surrounds it.
        start = content.find("{")
        end = content.rfind("}")

        if start == -1 or end == -1 or end <= start:
            raise ValueError(
                f"Groq did not return a complete JSON object. "
                f"Finish reason: {choice.finish_reason}"
            )

        json_content = content[start:end + 1]

        try:

            result = json.loads(json_content)

        except json.JSONDecodeError as error:

            raise ValueError(
                f"Groq JSON parsing failed at line {error.lineno}, "
                f"column {error.colno}. "
                f"Finish reason: {choice.finish_reason}. "
                f"Parser message: {error.msg}"
            ) from error

        if not isinstance(result, dict):
            raise ValueError("AI response must be a JSON object.")

        return result

    except RateLimitError as error:

        raise RuntimeError(
            "CareerMate AI has reached its free usage limit. "
            "Please try again later."
        ) from error

    except APIError as error:

        raise RuntimeError(
            f"Groq AI service error: {error}"
        ) from error
