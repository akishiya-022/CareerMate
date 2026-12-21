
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


def get_interview_questions(career: str, difficulty: str = "All"):
    career_questions = INTERVIEW_QUESTIONS.get(career)

    if not career_questions:
        return None

    if difficulty == "All":
        selected = career_questions
    elif difficulty in career_questions:
        selected = {difficulty: career_questions[difficulty]}
    else:
        return None

    result = []

    for level, questions in selected.items():
        for question in questions:
            result.append({
                "difficulty": level,
                "question": question
            })

    return result


def evaluate_answer(answer: str):
    if not answer or not answer.strip():
        return {
            "score": 0,
            "maximum_score": 10,
            "feedback": "Please provide an answer before submitting."
        }

    words = answer.strip().split()
    word_count = len(words)

    score = 0
    feedback = []

    if word_count >= 100:
        score += 2
    elif word_count >= 50:
        score += 1
    else:
        feedback.append("Develop your answer with more explanation.")

    keywords = [
        "because", "example", "experience", "project",
        "result", "solution", "problem", "approach",
        "analysis", "performance", "security",
        "database", "testing", "implementation"
    ]

    matched = [
        keyword for keyword in keywords
        if keyword in answer.lower()
    ]

    score += min(len(matched), 4)

    if matched:
        feedback.append("You included some relevant technical terminology.")
    else:
        feedback.append("Use relevant technical concepts to support your explanation.")

    if word_count >= 50:
        feedback.append("Your answer has a reasonable level of detail.")

    feedback.append(
        "Support your explanation with a practical example, "
        "explain your reasoning, and discuss trade-offs where relevant."
    )

    return {
        "score": min(score, 10),
        "maximum_score": 10,
        "word_count": word_count,
        "matched_keywords": matched,
        "feedback": " ".join(feedback)
    }
