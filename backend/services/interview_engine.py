
from services.ai_service import generate_ai_json
from services.skill_engine import get_available_careers


# ============================================================
# CURATED INTERVIEW QUESTION BANK
# ============================================================

INTERVIEW_QUESTIONS = {
    "Software Developer": {
        "Beginner": [
            "Explain the four fundamental principles of object-oriented programming with practical examples.",
            "What is the difference between a list, tuple, set and dictionary in Python?",
            "Explain the difference between compiled and interpreted programming languages.",
            "What is the difference between an exception and an error?",
            "Explain how memory management works in a programming language you know."
        ],
        "Intermediate": [
            "How would you identify and resolve a memory leak in a software application?",
            "Explain the difference between multithreading and multiprocessing.",
            "How would you optimize an application that takes too long to respond?",
            "What are design patterns? Explain a design pattern you have used.",
            "How would you design a logging and error-handling system for a large application?"
        ],
        "Advanced": [
            "Design a scalable URL shortening service. Explain the architecture and database design.",
            "How would you investigate a production issue that cannot be reproduced locally?",
            "Explain time complexity and space complexity. Analyze the complexity of a sorting algorithm.",
            "How would you ensure thread safety when multiple users update shared data?",
            "Explain how caching works and discuss cache invalidation strategies."
        ],
        "Expert": [
            "Design a distributed application that can handle millions of requests. Explain its major components.",
            "How would you maintain consistency across multiple services in a distributed system?",
            "Describe how you would migrate a monolithic application to microservices.",
            "How would you design a fault-tolerant system that continues operating when one service fails?",
            "A critical production deployment has caused widespread failures. Explain your investigation, rollback and recovery strategy."
        ],
        "HR & Behavioural": [
            "Describe a technically challenging project and explain the decisions you made.",
            "Tell me about a time you disagreed with a technical decision made by your team.",
            "How do you respond when you cannot solve a programming problem?",
            "How would you explain a complex technical concept to a non-technical stakeholder?",
            "Describe a mistake you made in a project and what you learned from it."
        ]
    },

    "Data Analyst": {
        "Beginner": [
            "Explain the difference between descriptive, diagnostic, predictive and prescriptive analytics.",
            "What is the difference between primary data and secondary data?",
            "Explain mean, median, mode, variance and standard deviation.",
            "What is data normalization, and why is it important?",
            "Explain the difference between INNER JOIN, LEFT JOIN, RIGHT JOIN and FULL OUTER JOIN."
        ],
        "Intermediate": [
            "How would you identify and handle missing values in a dataset?",
            "Explain how you would investigate an unexpected decline in monthly revenue.",
            "How would you identify outliers, and when should they be removed?",
            "Explain the difference between correlation and causation with an example.",
            "How would you build a dashboard that helps management monitor business performance?"
        ],
        "Advanced": [
            "Write a SQL approach to identify the second-highest salary in each department.",
            "How would you analyze customer churn using historical transaction data?",
            "Explain A/B testing, statistical significance and confidence intervals.",
            "A company's revenue increased but its profit decreased. How would you investigate?",
            "How would you design a data pipeline that combines information from multiple sources?"
        ],
        "Expert": [
            "You receive millions of inconsistent transaction records. Explain your complete data-quality strategy.",
            "How would you distinguish a genuine business trend from seasonal variation?",
            "Design an executive analytics framework for measuring customer lifetime value.",
            "How would you communicate statistically uncertain findings to senior management?",
            "A dashboard shows conflicting figures across departments. How would you investigate and resolve the issue?"
        ],
        "HR & Behavioural": [
            "Describe a data analysis project where your findings influenced a decision.",
            "How would you handle a stakeholder who disagrees with your analysis?",
            "Tell me about a time you discovered an important insight others had missed.",
            "How do you prioritize multiple urgent data requests?",
            "How would you explain a complex statistical result to a business manager?"
        ]
    },

    "Frontend Developer": {
        "Beginner": [
            "Explain the browser rendering process from HTML parsing to page display.",
            "What is the difference between semantic HTML and non-semantic HTML?",
            "Explain CSS specificity, inheritance and the box model.",
            "What is the difference between let, const and var in JavaScript?",
            "Explain the DOM and how JavaScript interacts with it."
        ],
        "Intermediate": [
            "Explain React reconciliation and the virtual DOM.",
            "What causes unnecessary re-renders in React, and how would you prevent them?",
            "How would you manage complex state across multiple React components?",
            "Explain promises, async/await and error handling in JavaScript.",
            "How would you make a website accessible to users who rely on screen readers?"
        ],
        "Advanced": [
            "How would you optimize the loading performance of a large React application?",
            "Explain code splitting, lazy loading and dynamic imports.",
            "How would you prevent cross-site scripting attacks in a frontend application?",
            "Design a reusable component architecture for a large enterprise application.",
            "How would you diagnose a frontend memory leak?"
        ],
        "Expert": [
            "Design a frontend architecture that supports multiple independently deployed teams.",
            "How would you implement server-side rendering and explain its trade-offs?",
            "How would you handle offline functionality and synchronization in a web application?",
            "Explain how you would measure and improve Core Web Vitals for a production website.",
            "A React application becomes slow only when thousands of records are displayed. How would you investigate and fix it?"
        ],
        "HR & Behavioural": [
            "Describe a frontend project where you had to balance design accuracy and performance.",
            "How do you handle conflicting requirements from designers and backend developers?",
            "Tell me about a difficult UI bug you solved.",
            "How do you ensure consistency across a large component library?",
            "How do you respond to critical feedback on your implementation?"
        ]
    },

    "Backend Developer": {
        "Beginner": [
            "Explain the request-response lifecycle in a web application.",
            "What is a REST API, and what are its design principles?",
            "Explain the difference between authentication and authorization.",
            "What is the difference between SQL and NoSQL databases?",
            "Explain HTTP methods and common HTTP status codes."
        ],
        "Intermediate": [
            "How would you implement secure authentication using access and refresh tokens?",
            "Explain database indexing and how it affects query performance.",
            "How would you prevent duplicate transactions in a payment API?",
            "What is middleware, and how would you use it in FastAPI?",
            "Explain database transactions and the ACID properties."
        ],
        "Advanced": [
            "Design a rate-limiting mechanism for a public API.",
            "How would you investigate and resolve slow database queries?",
            "Explain message queues and their role in asynchronous processing.",
            "How would you secure an API against SQL injection and unauthorized access?",
            "Design a reliable notification service that handles high traffic."
        ],
        "Expert": [
            "Design a distributed backend architecture for an e-commerce platform.",
            "How would you maintain data consistency across independent microservices?",
            "Explain horizontal scaling, load balancing and database sharding.",
            "How would you design a system that handles sudden traffic spikes without losing requests?",
            "A production API has intermittent failures under heavy load. Explain your diagnostic and recovery strategy."
        ],
        "HR & Behavioural": [
            "Describe a backend project where you made an important architectural decision.",
            "Tell me about a production issue you resolved or would know how to resolve.",
            "How do you balance security, performance and development speed?",
            "How do you explain API limitations to frontend developers?",
            "Describe a situation where you had to learn a new backend technology quickly."
        ]
    },

    "UI/UX Designer": {
        "Beginner": [
            "Explain the difference between user interface design and user experience design.",
            "What are wireframes, mockups and prototypes?",
            "Explain visual hierarchy and its importance in interface design.",
            "What is a user persona, and how is it created?",
            "Explain the importance of typography, contrast and spacing."
        ],
        "Intermediate": [
            "How would you conduct usability testing for a new application?",
            "Explain how you would design an accessible interface for diverse users.",
            "How do you turn user research findings into design requirements?",
            "What is a design system, and how does it improve consistency?",
            "How would you redesign a confusing checkout experience?"
        ],
        "Advanced": [
            "How would you measure whether a redesign actually improves user experience?",
            "Explain how you would plan and conduct an effective A/B test for a new interface.",
            "How would you handle conflicting user needs in a single product?",
            "Design a user journey for a complex multi-step application.",
            "How would you identify and reduce friction in a product onboarding flow?"
        ],
        "Expert": [
            "Develop a design strategy for a product used by millions of users across different cultures.",
            "How would you establish a scalable design system across several product teams?",
            "Explain how you would combine quantitative analytics and qualitative research to make design decisions.",
            "How would you defend a user-centered design decision when business stakeholders disagree?",
            "A product has high traffic but poor user retention. Explain how you would investigate the experience."
        ],
        "HR & Behavioural": [
            "Describe a design decision you changed after receiving user feedback.",
            "How do you handle criticism from developers or product managers?",
            "Tell me about a project where you had limited time for user research.",
            "How do you prioritize usability improvements when resources are limited?",
            "Describe how you collaborate with developers to ensure design accuracy."
        ]
    },

    "Cybersecurity Analyst": {
        "Beginner": [
            "Explain the CIA triad and its importance in information security.",
            "What is the difference between encryption, hashing and encoding?",
            "Explain phishing, social engineering and common attack indicators.",
            "What is the difference between a vulnerability, threat and risk?",
            "What are firewalls, and how do they help protect networks?"
        ],
        "Intermediate": [
            "How would you investigate a suspicious login from an unknown location?",
            "Explain the purpose of SIEM tools in security monitoring.",
            "How would you identify a compromised user account?",
            "Explain the difference between IDS and IPS.",
            "What steps would you take after discovering an exposed database?"
        ],
        "Advanced": [
            "Describe a structured incident-response process for a suspected ransomware infection.",
            "How would you prioritize vulnerabilities discovered during a security assessment?",
            "Explain the principle of least privilege and how to implement it.",
            "How would you investigate unusual outbound network traffic?",
            "Explain threat modelling and how it supports secure system design."
        ],
        "Expert": [
            "Design a security monitoring strategy for a company with cloud and on-premises infrastructure.",
            "How would you coordinate incident response across technical, legal and management teams?",
            "How would you build a zero-trust security architecture?",
            "A critical vulnerability is discovered in a widely used production service. Explain your containment and remediation strategy.",
            "How would you assess whether an organization's security controls are effective?"
        ],
        "HR & Behavioural": [
            "Describe how you would communicate a serious security incident to management.",
            "How would you handle a colleague who repeatedly ignores security policies?",
            "Tell me about a time you had to investigate an ambiguous security alert.",
            "How do you balance security requirements with business usability?",
            "How would you keep your cybersecurity knowledge current?"
        ]
    }
}


# ============================================================
# COMMON CONFIGURATION
# ============================================================

VALID_DIFFICULTIES = [
    "Beginner",
    "Intermediate",
    "Advanced",
    "Expert",
    "HR & Behavioural"
]


# ============================================================
# GET INTERVIEW QUESTIONS
# ============================================================

def get_interview_questions(career: str, difficulty: str = "All"):
    """
    Return curated questions for supported question-bank careers.
    Generate questions with AI for other available careers.
    """

    available_careers = get_available_careers()

    if career not in available_careers:
        return None

    if difficulty != "All" and difficulty not in VALID_DIFFICULTIES:
        return None

    # Use existing curated questions first.
    if career in INTERVIEW_QUESTIONS:
        career_questions = INTERVIEW_QUESTIONS[career]

        if difficulty == "All":
            selected = career_questions
        else:
            selected = {
                difficulty: career_questions.get(difficulty, [])
            }

        result = []

        for level, questions in selected.items():
            for question in questions:
                result.append({
                    "difficulty": level,
                    "question": question
                })

        return result

    # Generate questions for other careers using AI.
    requested_levels = (
        VALID_DIFFICULTIES
        if difficulty == "All"
        else [difficulty]
    )

    prompt = f"""
You are an experienced professional interview question creator.

Create interview questions for CareerMate.

CAREER:
{career}

DIFFICULTY LEVELS:
{requested_levels}

Generate exactly 5 questions for each requested difficulty level.

Return ONLY valid JSON in this format:

{{
    "questions": [
        {{
            "difficulty": "Beginner",
            "question": "Write the interview question here."
        }}
    ]
}}

Requirements:
- Questions must be relevant to the selected career.
- Questions must match their difficulty levels.
- Include practical and conceptual questions.
- Avoid duplicate questions.
- HR & Behavioural questions should focus on communication,
  teamwork, problem solving and professional behaviour.
- Do not include answers.
"""

    try:
        result = generate_ai_json(
            prompt,
            max_completion_tokens=5000
        )

        if not isinstance(result, dict):
            raise ValueError("Invalid AI response format.")

        questions = result.get("questions", [])

        if not isinstance(questions, list):
            raise ValueError("AI did not return a question list.")

        validated_questions = []

        for item in questions:
            if not isinstance(item, dict):
                continue

            question_text = item.get("question")
            question_level = item.get("difficulty")

            if (
                isinstance(question_text, str)
                and question_text.strip()
                and question_level in requested_levels
            ):
                validated_questions.append({
                    "difficulty": question_level,
                    "question": question_text.strip()
                })

        if not validated_questions:
            raise ValueError("No valid interview questions were generated.")

        return validated_questions

    except Exception as error:
        raise RuntimeError(
            f"Failed to generate interview questions: {error}"
        ) from error


# ============================================================
# GENERATE MULTIPLE-CHOICE QUESTIONS
# ============================================================

def generate_multiple_choice_questions(
    career: str,
    difficulty: str = "Beginner",
    count: int = 5
):
    """
    Generate AI-powered multiple-choice interview questions.
    """

    available_careers = get_available_careers()

    if career not in available_careers:
        return None

    if difficulty not in VALID_DIFFICULTIES:
        return None

    count = max(1, min(count, 10))

    prompt = f"""
You are a professional interview question creator.

Create {count} multiple-choice practice questions.

CAREER:
{career}

DIFFICULTY:
{difficulty}

Return ONLY valid JSON in this format:

{{
    "questions": [
        {{
            "difficulty": "{difficulty}",
            "question": "Question text",
            "options": {{
                "A": "First option",
                "B": "Second option",
                "C": "Third option",
                "D": "Fourth option"
            }},
            "correct_answer": "A",
            "explanation": "Explain why the answer is correct."
        }}
    ]
}}

Requirements:
- Generate exactly {count} questions.
- Each question must have exactly four options.
- Only one option must be correct.
- correct_answer must be A, B, C or D.
- Incorrect options must be realistic but clearly incorrect.
- Questions must match the selected career and difficulty.
- Avoid duplicate questions.
- Explanations should be short and educational.
"""

    try:
        result = generate_ai_json(
            prompt,
            max_completion_tokens=3500
        )

        if not isinstance(result, dict):
            raise ValueError("Invalid AI response format.")

        questions = result.get("questions", [])

        if not isinstance(questions, list):
            raise ValueError("AI did not return a question list.")

        validated_questions = []

        for item in questions:
            if not isinstance(item, dict):
                continue

            question_text = item.get("question")
            options = item.get("options")
            correct_answer = item.get("correct_answer")
            explanation = item.get("explanation", "")

            if not isinstance(question_text, str) or not question_text.strip():
                continue

            if not isinstance(options, dict):
                continue

            if set(options.keys()) != {"A", "B", "C", "D"}:
                continue

            if not all(
                isinstance(value, str) and value.strip()
                for value in options.values()
            ):
                continue

            if correct_answer not in {"A", "B", "C", "D"}:
                continue

            validated_questions.append({
                "difficulty": difficulty,
                "question": question_text.strip(),
                "options": options,
                "correct_answer": correct_answer,
                "explanation": (
                    explanation.strip()
                    if isinstance(explanation, str)
                    else ""
                )
            })

        if not validated_questions:
            raise ValueError("No valid multiple-choice questions were generated.")

        return validated_questions

    except Exception as error:
        raise RuntimeError(
            f"Failed to generate multiple-choice questions: {error}"
        ) from error


# ============================================================
# EVALUATE INTERVIEW ANSWER
# ============================================================

def evaluate_answer(career: str, question: str, answer: str):
    """
    Evaluate a candidate's written interview answer using AI.
    """

    if not isinstance(career, str) or not career.strip():
        raise ValueError("Career cannot be empty.")

    if not isinstance(question, str) or not question.strip():
        raise ValueError("Interview question cannot be empty.")

    if not isinstance(answer, str) or not answer.strip():
        return {
            "score": 0,
            "maximum_score": 10,
            "feedback": "Please provide an answer before submitting.",
            "strengths": [],
            "improvements": [],
            "sample_answer": ""
        }

    prompt = f"""
You are a professional interview evaluator at CareerMate.

Evaluate the candidate's interview answer fairly and constructively.

CAREER:
{career}

INTERVIEW QUESTION:
{question}

CANDIDATE ANSWER:
{answer[:6000]}

Evaluate these four areas:

1. Technical or subject knowledge.
2. Relevance to the actual question.
3. Clarity and structure.
4. Practical reasoning and supporting examples.

Return a JSON object with exactly these fields:

{{
    "score": 7,
    "maximum_score": 10,
    "feedback": "A concise overall evaluation.",
    "strengths": [
        "A specific strength demonstrated in the answer."
    ],
    "improvements": [
        "A specific area that needs improvement."
    ],
    "sample_answer": "A concise example of a stronger answer."
}}

RULES:

- Score honestly from 0 to 10.
- Evaluate according to the actual career and question.
- Do not reward length alone.
- Do not invent experience or achievements.
- Do not assume the candidate has professional experience.
- Accept appropriate answers from students and fresh graduates.
- Recognize transferable skills where relevant.
- Do not penalize a candidate for using simple language.
- Be constructive, specific and professional.
- The sample answer must not invent personal experience.
- Return valid JSON only.
"""

    result = generate_ai_json(
        prompt,
        max_completion_tokens=1200
    )

    if not isinstance(result, dict):
        raise ValueError("AI returned an invalid evaluation.")

    score = result.get("score", 0)

    if isinstance(score, bool) or not isinstance(score, (int, float)):
        score = 0

    score = max(0, min(10, round(score)))

    strengths = result.get("strengths", [])
    improvements = result.get("improvements", [])

    if not isinstance(strengths, list):
        strengths = []

    if not isinstance(improvements, list):
        improvements = []

    feedback = result.get("feedback", "")
    sample_answer = result.get("sample_answer", "")

    if not isinstance(feedback, str):
        feedback = ""

    if not isinstance(sample_answer, str):
        sample_answer = ""

    return {
        "score": score,
        "maximum_score": 10,
        "feedback": feedback,
        "strengths": strengths,
        "improvements": improvements,
        "sample_answer": sample_answer
    }
