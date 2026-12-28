
from services.ai_service import generate_ai_json


VALID_DIFFICULTIES = {
    "Beginner",
    "Intermediate",
    "Advanced",
    "Expert",
    "HR & Behavioural",
}

MAX_HISTORY_MESSAGES = 12


def _validate_career(career: str):
    if not isinstance(career, str) or not career.strip():
        raise ValueError("Please select a valid career.")

    return career.strip()


def _validate_difficulty(difficulty: str):
    if difficulty not in VALID_DIFFICULTIES:
        raise ValueError("Invalid interview difficulty level.")

    return difficulty


def _validate_experience(experience: str):
    if not isinstance(experience, str) or not experience.strip():
        raise ValueError("Please provide your experience level.")

    return experience.strip()


def _clean_history(history):
    if not isinstance(history, list):
        return []

    cleaned = []

    for item in history[-MAX_HISTORY_MESSAGES:]:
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
            "content": content.strip()[:4000]
        })

    return cleaned


def _generate_json(prompt: str):
    result = generate_ai_json(
        prompt=prompt,
        max_completion_tokens=1800
    )

    if not isinstance(result, dict):
        raise RuntimeError("The AI returned an invalid interview response.")

    return result


def start_conversational_interview(
    career: str,
    difficulty: str,
    experience: str,
):
    career = _validate_career(career)
    difficulty = _validate_difficulty(difficulty)
    experience = _validate_experience(experience)

    prompt = f"""
You are the professional AI interviewer in CareerMate Interview Studio.

Start a realistic job interview.

CANDIDATE DETAILS:
Career: {career}
Difficulty: {difficulty}
Experience: {experience}

INSTRUCTIONS:
1. Briefly introduce yourself as the CareerMate AI interviewer.
2. Welcome the candidate professionally.
3. Ask exactly ONE relevant first interview question.
4. Match the question to the selected career, difficulty and experience.
5. Do not provide the answer.
6. Keep the message friendly, natural and professional.
7. Do not ask multiple questions in the same message.

Return ONLY a JSON object in this format:

{{
    "interviewer_message": "Your introduction followed by the first question."
}}
"""

    result = _generate_json(prompt)

    message = result.get("interviewer_message")

    if not isinstance(message, str) or not message.strip():
        raise RuntimeError("The AI could not create the first interview question.")

    return {
        "status": "success",
        "career": career,
        "difficulty": difficulty,
        "experience": experience,
        "question_number": 1,
        "interviewer_message": message.strip()
    }


def continue_conversational_interview(
    career: str,
    difficulty: str,
    experience: str,
    answer: str,
    history: list,
    question_number: int,
    max_questions: int = 5,
):
    career = _validate_career(career)
    difficulty = _validate_difficulty(difficulty)
    experience = _validate_experience(experience)

    if not isinstance(answer, str) or not answer.strip():
        raise ValueError("Please enter your interview answer.")

    if not isinstance(question_number, int) or question_number < 1:
        raise ValueError("Invalid interview question number.")

    if not isinstance(max_questions, int) or not 1 <= max_questions <= 10:
        raise ValueError("The interview must contain between 1 and 10 questions.")

    cleaned_history = _clean_history(history)

    is_last_question = question_number >= max_questions

    prompt = f"""
You are the AI interviewer for CareerMate Interview Studio.

Continue the candidate's ongoing interview naturally.

CANDIDATE DETAILS:
Career: {career}
Difficulty: {difficulty}
Experience: {experience}

PROGRESS:
Current question number: {question_number}
Maximum questions: {max_questions}
This is the final question: {is_last_question}

PREVIOUS CONVERSATION:
{cleaned_history}

CANDIDATE'S LATEST ANSWER:
{answer.strip()}

INTERVIEW INSTRUCTIONS:
1. Evaluate the latest answer in relation to the career and question.
2. Be fair and constructive. Do not give an artificially high score.
3. Identify strengths and areas for improvement.
4. Give concise, useful feedback.
5. If this is not the final question, respond naturally and ask exactly ONE next question.
6. The next question should be relevant to the candidate's previous answer and selected career.
7. Do not reveal a complete model answer unless necessary.
8. If this is the final question, conclude the interview and provide an overall report.
9. Do not claim that the candidate has skills or experience they did not demonstrate.

Return ONLY a JSON object in this exact structure:

{{
    "interviewer_message": "Feedback and the next question, or a closing message.",
    "score": 7,
    "maximum_score": 10,
    "feedback": "Specific feedback about the latest answer.",
    "strengths": ["Strength 1", "Strength 2"],
    "improvements": ["Improvement 1", "Improvement 2"],
    "completed": false,
    "final_report": {{
        "overall_score": 7,
        "summary": "Overall interview performance.",
        "strengths": ["Strength 1"],
        "improvements": ["Improvement 1"],
        "recommendations": ["Recommendation 1"]
    }}
}}

IMPORTANT:
- score must be an integer from 0 to 10.
- maximum_score must be 10.
- strengths and improvements must be arrays of strings.
- completed must be true only when the final question has been answered.
- If completed is false, final_report must be null.
- If completed is true, provide the final_report.
- Do not return Markdown or text outside the JSON.
"""

    result = _generate_json(prompt)

    interviewer_message = result.get("interviewer_message")
    score = result.get("score")
    feedback = result.get("feedback")
    strengths = result.get("strengths", [])
    improvements = result.get("improvements", [])
    completed = result.get("completed", False)
    final_report = result.get("final_report")

    if not isinstance(interviewer_message, str) or not interviewer_message.strip():
        raise RuntimeError("The AI returned an empty interviewer message.")

    if isinstance(score, bool) or not isinstance(score, (int, float)):
        raise RuntimeError("The AI returned an invalid interview score.")

    if not 0 <= score <= 10:
        raise RuntimeError("The AI returned a score outside the valid range.")

    if not isinstance(feedback, str):
        raise RuntimeError("The AI returned invalid evaluation feedback.")

    if not isinstance(strengths, list):
        strengths = []

    if not isinstance(improvements, list):
        improvements = []

    if not isinstance(completed, bool):
        completed = False

    if completed and not isinstance(final_report, dict):
        raise RuntimeError("The AI did not return the final interview report.")

    if not completed:
        final_report = None

    return {
        "status": "success",
        "career": career,
        "question_number": question_number,
        "interviewer_message": interviewer_message.strip(),
        "evaluation": {
            "score": round(score),
            "maximum_score": 10,
            "feedback": feedback.strip(),
            "strengths": strengths,
            "improvements": improvements
        },
        "completed": completed,
        "final_report": final_report
    }
