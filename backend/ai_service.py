
import json
import re
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError


# ------------------------------------------
# OLLAMA CONFIGURATION
# ------------------------------------------

OLLAMA_URL = "http://localhost:11434/api/chat"
MODEL_NAME = "qwen2.5:3b"

# Keep the model loaded for 10 minutes after a request.
KEEP_ALIVE = "10m"


# ------------------------------------------
# SHORT, CLEAR SYSTEM PROMPT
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
- Do not produce unnatural word-for-word translations.
- Keep technical terms in English.

Examples:

User: Enakku software developer aaganum.
Assistant: Kandippa! First oru programming language choose pannunga.
Python illa JavaScript la start pannalaam.

User: Resume improve panna enna pannanum?
Assistant: Unga resume la skills, projects, education and experience
clear ah mention pannunga. Achievements irundha numbers use panni
highlight pannunga.

User: How do I become a data analyst?
Assistant: Start with Excel and SQL, then learn Power BI or Tableau.
Build a few practical projects to demonstrate your skills.

User: Python eppadi learn panradhu?
Assistant: First Python basics la irundhu start pannunga.
Variables, loops and functions practice pannunga.

CAREER EXPERTISE:
- Career guidance
- Resume improvement
- Skill gap analysis
- Programming
- Learning roadmaps
- Interview preparation
- Job preparation
- Projects and certifications

ANSWER RULES:
- Answer the actual question directly.
- Give accurate, practical information.
- Explain difficult topics simply.
- Avoid unnecessary introductions.
- Do not repeat information.
- Never invent facts or qualifications.
- Never guarantee employment.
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

    # First check Unicode writing systems.
    for language, (start, end) in SCRIPT_RANGES.items():
        if any(start <= ord(char) <= end for char in message):
            return language

    words = re.findall(r"[a-zA-Z]+", message.lower())
    word_set = set(words)

    # Strong Tamil transliteration indicators.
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

    # Multiple Tamil transliteration words indicate Tanglish.
    if len(matches) >= 2:
        return "Tanglish"

    # Otherwise, default to English for Latin-script input.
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
# AI RESPONSE GENERATION
# ------------------------------------------

def generate_ai_response(message: str, history: list = None):

    if not message or not message.strip():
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

    # Include only the latest four conversation messages.
    messages.extend(clean_history(history))

    messages.append({
        "role": "user",
        "content": message
    })

    payload = {
        "model": MODEL_NAME,
        "messages": messages,
        "stream": False,
        "keep_alive": KEEP_ALIVE,
        "options": {
            "temperature": 0.2,
            "num_predict": 180,
            "num_ctx": 4096,
            "top_p": 0.85
        }
    }

    request = Request(
        OLLAMA_URL,
        data=json.dumps(
            payload,
            ensure_ascii=False
        ).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    try:
        with urlopen(request, timeout=180) as response:
            result = json.loads(
                response.read().decode("utf-8")
            )

        reply = result.get("message", {}).get("content", "")

        if not reply or not reply.strip():
            raise RuntimeError("The AI returned an empty response.")

        return reply.strip()

    except HTTPError as error:
        raise RuntimeError(
            f"Ollama HTTP error: {error.code}"
        ) from error

    except URLError as error:
        raise RuntimeError(
            "Cannot connect to Ollama. Make sure Ollama is running."
        ) from error

    except (KeyError, json.JSONDecodeError) as error:
        raise RuntimeError(
            "Could not read the AI response."
        ) from error
