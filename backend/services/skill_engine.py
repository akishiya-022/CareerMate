
import re
from typing import Any


# ============================================================
# CAREER SKILLS DATABASE
# Add all supported career roles and their required skills here.
# ============================================================

CAREER_SKILLS = {

    # SOFTWARE DEVELOPMENT
    "Frontend Developer": [
        "HTML", "CSS", "JavaScript", "TypeScript", "React",
        "Responsive Design", "Git", "API Integration", "Testing"
    ],
    "Backend Developer": [
        "Python", "Java", "Node.js", "SQL", "REST API",
        "Authentication", "Database Design", "Git", "Testing"
    ],
    "Full Stack Developer": [
        "HTML", "CSS", "JavaScript", "React", "Node.js",
        "Python", "SQL", "REST API", "Git", "Deployment"
    ],
    "Software Developer": [
        "Programming", "Data Structures", "Algorithms",
        "Object-Oriented Programming", "Git", "Testing",
        "Database Management", "API Development"
    ],
    "Software Engineer": [
        "Programming", "Data Structures", "Algorithms",
        "System Design", "Object-Oriented Programming",
        "Git", "Testing", "Database Management"
    ],
    "Mobile App Developer": [
        "Java", "Kotlin", "Swift", "Flutter", "React Native",
        "Mobile UI Design", "API Integration", "Git"
    ],
    "Android Developer": [
        "Kotlin", "Java", "Android SDK", "Jetpack Compose",
        "REST API", "SQLite", "Git", "Testing"
    ],
    "iOS Developer": [
        "Swift", "SwiftUI", "UIKit", "Xcode",
        "REST API", "Core Data", "Git", "Testing"
    ],
    "Web Developer": [
        "HTML", "CSS", "JavaScript", "Responsive Design",
        "React", "REST API", "Git", "Web Performance"
    ],
    "Python Developer": [
        "Python", "Object-Oriented Programming", "Django",
        "Flask", "FastAPI", "SQL", "Git", "Testing"
    ],
    "Java Developer": [
        "Java", "Spring Boot", "OOP", "SQL",
        "Hibernate", "REST API", "Git", "Testing"
    ],
    "C++ Developer": [
        "C++", "Data Structures", "Algorithms",
        "Memory Management", "OOP", "STL", "Git"
    ],
    "Software Architect": [
        "System Design", "Software Architecture",
        "Microservices", "Cloud Computing", "API Design",
        "Database Design", "Security", "Technical Leadership"
    ],
    "Embedded Systems Engineer": [
        "C", "C++", "Microcontrollers", "RTOS",
        "Embedded Linux", "Hardware Interfaces", "Debugging"
    ],

    # DATA AND ARTIFICIAL INTELLIGENCE
    "Data Analyst": [
        "Excel", "SQL", "Python", "Statistics",
        "Power BI", "Tableau", "Data Visualization",
        "Data Cleaning", "Communication"
    ],
    "Data Scientist": [
        "Python", "Statistics", "Machine Learning",
        "SQL", "Data Visualization", "Pandas",
        "NumPy", "Model Evaluation"
    ],
    "Data Engineer": [
        "Python", "SQL", "ETL", "Data Warehousing",
        "Apache Spark", "Airflow", "Cloud Computing",
        "Data Pipelines"
    ],
    "Business Analyst": [
        "Business Analysis", "Excel", "SQL",
        "Requirements Gathering", "Data Analysis",
        "Power BI", "Documentation", "Communication"
    ],
    "Business Intelligence Analyst": [
        "SQL", "Power BI", "Tableau", "Excel",
        "Data Modeling", "Data Warehousing",
        "Reporting", "Data Visualization"
    ],
    "Machine Learning Engineer": [
        "Python", "Machine Learning", "Deep Learning",
        "TensorFlow", "PyTorch", "Scikit-learn",
        "Model Deployment", "MLOps"
    ],
    "AI Engineer": [
        "Python", "Machine Learning", "Deep Learning",
        "Natural Language Processing", "LLMs",
        "Prompt Engineering", "Model Deployment", "MLOps"
    ],
    "AI Research Scientist": [
        "Python", "Linear Algebra", "Statistics",
        "Deep Learning", "Research Methods",
        "PyTorch", "Scientific Computing"
    ],
    "NLP Engineer": [
        "Python", "Natural Language Processing",
        "Transformers", "LLMs", "Deep Learning",
        "Text Processing", "PyTorch"
    ],
    "Big Data Engineer": [
        "Python", "SQL", "Apache Spark", "Hadoop",
        "Kafka", "Data Pipelines", "Cloud Computing"
    ],
    "Database Developer": [
        "SQL", "Database Design", "Stored Procedures",
        "Query Optimization", "PostgreSQL", "MySQL"
    ],

    # CYBERSECURITY AND IT
    "Cybersecurity Analyst": [
        "Network Security", "Threat Detection",
        "SIEM", "Incident Response", "Linux",
        "Vulnerability Assessment", "Risk Management"
    ],
    "Security Engineer": [
        "Network Security", "Linux", "Cloud Security",
        "Vulnerability Management", "Encryption",
        "Incident Response", "Security Monitoring"
    ],
    "Security Architect": [
        "Security Architecture", "Network Security",
        "Cloud Security", "Threat Modeling",
        "Risk Assessment", "Identity and Access Management",
        "Encryption", "Compliance", "Incident Response",
        "Security Frameworks"
    ],
    "Cloud Security Engineer": [
        "Cloud Security", "AWS", "Azure", "IAM",
        "Network Security", "Encryption",
        "Security Monitoring", "DevSecOps"
    ],
    "Penetration Tester": [
        "Ethical Hacking", "Network Security",
        "Linux", "Web Application Security",
        "Vulnerability Assessment", "Python",
        "Security Testing", "Reporting"
    ],
    "Network Administrator": [
        "Networking", "TCP/IP", "DNS", "DHCP",
        "Routing", "Switching", "Firewall Management",
        "Linux", "Troubleshooting"
    ],
    "Network Engineer": [
        "Networking", "TCP/IP", "Routing", "Switching",
        "Cisco", "Firewall Management", "Network Security"
    ],
    "Cloud Architect": [
        "AWS", "Azure", "Cloud Architecture",
        "Networking", "Security", "Infrastructure as Code",
        "Scalability", "Cost Optimization"
    ],
    "Site Reliability Engineer": [
        "Linux", "Python", "Docker", "Kubernetes",
        "Monitoring", "CI/CD", "Cloud Computing",
        "Incident Management"
    ],
    "DevOps Engineer": [
        "Linux", "Git", "Docker", "Kubernetes",
        "Jenkins", "CI/CD", "AWS", "Python",
        "Infrastructure as Code"
    ],
    "System Administrator": [
        "Linux", "Windows Server", "Networking",
        "System Monitoring", "Backup Management",
        "Shell Scripting", "Troubleshooting"
    ],
    "Database Administrator": [
        "SQL", "Database Administration",
        "Backup and Recovery", "Performance Tuning",
        "Database Security", "PostgreSQL", "MySQL"
    ],
    "IT Support Specialist": [
        "Troubleshooting", "Windows", "Linux",
        "Networking", "Hardware Support",
        "Software Support", "Customer Service"
    ],
    "IT Manager": [
        "IT Operations", "Project Management",
        "Cybersecurity", "Budget Management",
        "Team Leadership", "Vendor Management"
    ],

    # TESTING AND QUALITY
    "QA Engineer": [
        "Software Testing", "Test Cases",
        "Manual Testing", "Bug Tracking",
        "Regression Testing", "API Testing",
        "Agile", "Documentation"
    ],
    "Automation Test Engineer": [
        "Python", "Selenium", "Playwright",
        "Automation Testing", "API Testing",
        "Test Frameworks", "CI/CD", "Git"
    ],
    "Performance Test Engineer": [
        "Performance Testing", "JMeter",
        "Load Testing", "Stress Testing",
        "Monitoring", "Performance Analysis"
    ],

    # DESIGN AND CREATIVE
    "UI Designer": [
        "UI Design", "Figma", "Wireframing",
        "Prototyping", "Typography", "Color Theory",
        "Design Systems"
    ],
    "UX Designer": [
        "UX Research", "User Testing",
        "Wireframing", "Prototyping",
        "User Journey Mapping", "Figma",
        "Information Architecture"
    ],
    "Graphic Designer": [
        "Adobe Photoshop", "Illustrator",
        "Typography", "Color Theory",
        "Branding", "Layout Design"
    ],
    "3D Artist": [
        "Blender", "3D Modeling", "Texturing",
        "Lighting", "Rendering", "Animation"
    ],
    "Web Designer": [
        "HTML", "CSS", "Figma", "Responsive Design",
        "Typography", "Visual Design", "UX Principles"
    ],
    "Video Editor": [
        "Adobe Premiere Pro", "DaVinci Resolve",
        "Video Editing", "Color Grading",
        "Audio Editing", "Storytelling"
    ],
    "Content Writer": [
        "Writing", "Editing", "Research",
        "SEO Writing", "Grammar", "Storytelling"
    ],

    # BUSINESS AND MANAGEMENT
    "Project Manager": [
        "Project Planning", "Agile", "Scrum",
        "Risk Management", "Communication",
        "Budget Management", "Leadership"
    ],
    "Product Manager": [
        "Product Strategy", "Market Research",
        "Product Roadmapping", "Agile",
        "Data Analysis", "Communication",
        "Stakeholder Management"
    ],
    "Operations Manager": [
        "Operations Management", "Process Improvement",
        "Team Management", "Planning",
        "Budget Management", "Problem Solving"
    ],
    "Management Consultant": [
        "Business Strategy", "Data Analysis",
        "Problem Solving", "Research",
        "Presentation", "Communication"
    ],
    "Entrepreneur": [
        "Business Planning", "Market Research",
        "Financial Management", "Marketing",
        "Leadership", "Communication",
        "Problem Solving"
    ],
    "Human Resources Manager": [
        "Recruitment", "Employee Relations",
        "HR Management", "Performance Management",
        "Communication", "Conflict Resolution"
    ],

    # MARKETING AND SALES
    "Digital Marketing Specialist": [
        "SEO", "SEM", "Social Media Marketing",
        "Google Analytics", "Content Marketing",
        "Email Marketing", "Campaign Management"
    ],
    "Social Media Manager": [
        "Social Media Marketing", "Content Creation",
        "Analytics", "Community Management",
        "Copywriting", "Campaign Planning"
    ],
    "SEO Specialist": [
        "SEO", "Keyword Research",
        "Technical SEO", "Google Analytics",
        "Content Optimization", "Link Building"
    ],
    "Marketing Manager": [
        "Marketing Strategy", "Market Research",
        "Brand Management", "Digital Marketing",
        "Campaign Management", "Leadership"
    ],
    "Sales Executive": [
        "Sales", "Lead Generation",
        "Customer Relationship Management",
        "Negotiation", "Communication",
        "Presentation", "Product Knowledge"
    ],

    # FINANCE AND ACCOUNTING
    "Accountant": [
        "Accounting", "Bookkeeping",
        "Financial Reporting", "Excel",
        "Taxation", "Auditing", "Tally"
    ],
    "Financial Analyst": [
        "Financial Modeling", "Excel",
        "Financial Reporting", "Valuation",
        "Data Analysis", "Forecasting"
    ],
    "Tax Consultant": [
        "Taxation", "Tax Planning",
        "Accounting", "Compliance",
        "Financial Reporting", "Research"
    ],
    "Financial Advisor": [
        "Financial Planning", "Investment Analysis",
        "Risk Assessment", "Portfolio Management",
        "Communication", "Financial Products"
    ],
    "Auditor": [
        "Auditing", "Accounting",
        "Internal Controls", "Compliance",
        "Financial Reporting", "Risk Assessment"
    ],

    # HEALTHCARE
    "Medical Coder": [
        "Medical Terminology", "ICD Coding",
        "CPT Coding", "Healthcare Documentation",
        "Medical Records", "Attention to Detail"
    ],
    "Medical Transcriptionist": [
        "Medical Terminology", "Medical Transcription",
        "Grammar", "Listening Skills",
        "Healthcare Documentation", "Typing"
    ],
    "Healthcare Administrator": [
        "Healthcare Management", "Administration",
        "Communication", "Scheduling",
        "Healthcare Regulations", "Leadership"
    ],

    # EDUCATION
    "Teacher": [
        "Lesson Planning", "Classroom Management",
        "Communication", "Subject Knowledge",
        "Assessment", "Student Engagement"
    ],
    "Corporate Trainer": [
        "Training and Development", "Presentation",
        "Communication", "Instructional Design",
        "Leadership", "Assessment"
    ],

    # ENGINEERING AND TECHNICAL
    "Mechanical Engineer": [
        "CAD", "SolidWorks", "Thermodynamics",
        "Mechanical Design", "Manufacturing",
        "Problem Solving"
    ],
    "Civil Engineer": [
        "AutoCAD", "Structural Engineering",
        "Construction Management", "Surveying",
        "Project Planning", "Building Materials"
    ],
    "Electrical Engineer": [
        "Circuit Design", "Electrical Systems",
        "Power Systems", "MATLAB",
        "Troubleshooting", "Safety Standards"
    ],
    "Electronics Engineer": [
        "Circuit Design", "Digital Electronics",
        "Microcontrollers", "PCB Design",
        "Embedded Systems", "Testing"
    ],
    "Automotive Engineer": [
        "Automotive Design", "CAD",
        "Vehicle Dynamics", "Manufacturing",
        "Testing", "Mechanical Engineering"
    ],
    "Aircraft Maintenance Engineer": [
        "Aircraft Systems", "Maintenance",
        "Aviation Safety", "Inspection",
        "Troubleshooting", "Technical Documentation"
    ],
    "Welder": [
        "Welding", "MIG Welding", "TIG Welding",
        "Arc Welding", "Safety Procedures",
        "Blueprint Reading"
    ],
    "CNC Operator": [
        "CNC Machining", "G-code",
        "Blueprint Reading", "Machine Operation",
        "Precision Measurement", "Safety Procedures"
    ],
}


# ============================================================
# CAREER NAME ALIASES
# ============================================================

CAREER_ALIASES = {
    "web developer": "Web Developer",
    "web development": "Web Developer",
    "frontend engineer": "Frontend Developer",
    "front end developer": "Frontend Developer",
    "backend engineer": "Backend Developer",
    "back end developer": "Backend Developer",
    "fullstack developer": "Full Stack Developer",
    "full stack engineer": "Full Stack Developer",
    "software programmer": "Software Developer",
    "mobile developer": "Mobile App Developer",
    "app developer": "Mobile App Developer",
    "data analytics": "Data Analyst",
    "business intelligence developer": "Business Intelligence Analyst",
    "ml engineer": "Machine Learning Engineer",
    "machine learning developer": "Machine Learning Engineer",
    "artificial intelligence engineer": "AI Engineer",
    "ai developer": "AI Engineer",
    "cyber security analyst": "Cybersecurity Analyst",
    "cyber security engineer": "Security Engineer",
    "security architect": "Security Architect",
    "information security architect": "Security Architect",
    "cloud security architect": "Security Architect",
    "cloud security specialist": "Cloud Security Engineer",
    "ethical hacker": "Penetration Tester",
    "network admin": "Network Administrator",
    "networking administrator": "Network Administrator",
    "system admin": "System Administrator",
    "sysadmin": "System Administrator",
    "database admin": "Database Administrator",
    "dba": "Database Administrator",
    "site reliability engineer": "Site Reliability Engineer",
    "dev ops engineer": "DevOps Engineer",
    "quality assurance engineer": "QA Engineer",
    "software tester": "QA Engineer",
    "automation tester": "Automation Test Engineer",
    "ui ux designer": "UX Designer",
    "user experience designer": "UX Designer",
    "user interface designer": "UI Designer",
    "graphic artist": "Graphic Designer",
    "hr manager": "Human Resources Manager",
    "human resource manager": "Human Resources Manager",
    "digital marketer": "Digital Marketing Specialist",
    "social media executive": "Social Media Manager",
    "seo analyst": "SEO Specialist",
    "accounts executive": "Accountant",
    "accounting": "Accountant",
    "finance analyst": "Financial Analyst",
    "financial consultant": "Financial Advisor",
    "medical coding specialist": "Medical Coder",
    "teacher educator": "Teacher",
}


# ============================================================
# SKILL ALIASES
# ============================================================

SKILL_ALIASES = {
    "js": "JavaScript",
    "javascript": "JavaScript",
    "ts": "TypeScript",
    "reactjs": "React",
    "react.js": "React",
    "nodejs": "Node.js",
    "node.js": "Node.js",
    "py": "Python",
    "postgres": "PostgreSQL",
    "postgresql": "PostgreSQL",
    "powerbi": "Power BI",
    "ms excel": "Excel",
    "machine learning": "Machine Learning",
    "ml": "Machine Learning",
    "ai": "Artificial Intelligence",
    "artificial intelligence": "Artificial Intelligence",
    "nlp": "Natural Language Processing",
    "natural language processing": "Natural Language Processing",
    "aws cloud": "AWS",
    "amazon web services": "AWS",
    "microsoft azure": "Azure",
    "k8s": "Kubernetes",
    "docker container": "Docker",
    "ui/ux": "UX Design",
    "user experience": "UX Design",
    "user interface": "UI Design",
    "cyber security": "Cybersecurity",
    "ethical hacking": "Ethical Hacking",
    "seo optimization": "SEO",
    "search engine optimization": "SEO",
    "communication skills": "Communication",
    "problem solving": "Problem Solving",
    "ms office": "Microsoft Office",
}


# ============================================================
# NORMALIZATION FUNCTIONS
# ============================================================

def normalize_text(value: Any) -> str:
    """Normalize text for case-insensitive comparisons."""
    if not isinstance(value, str):
        return ""

    value = value.strip().lower()
    value = re.sub(r"\s+", " ", value)
    return value


def normalize_career(career: str) -> str | None:
    """Return the canonical career name if supported."""

    normalized = normalize_text(career)

    if not normalized:
        return None

    for supported_career in CAREER_SKILLS:
        if normalize_text(supported_career) == normalized:
            return supported_career

    alias = CAREER_ALIASES.get(normalized)

    if alias and alias in CAREER_SKILLS:
        return alias

    return None


def normalize_skill(skill: str) -> str:
    """Normalize common skill spelling variations."""

    normalized = normalize_text(skill)

    if not normalized:
        return ""

    return SKILL_ALIASES.get(normalized, skill.strip())


# ============================================================
# SKILL GAP ANALYSIS
# ============================================================

def analyze_skill_gap(
    career: str,
    current_skills: list[str]
) -> dict | None:
    """
    Compare a user's current skills with the skills required
    for the selected career.
    """

    canonical_career = normalize_career(career)

    if canonical_career is None:
        return None

    if current_skills is None:
        current_skills = []

    if isinstance(current_skills, str):
        current_skills = [
            item.strip()
            for item in re.split(r"[,;\n]", current_skills)
            if item.strip()
        ]

    if not isinstance(current_skills, (list, tuple, set)):
        raise ValueError(
            "Current skills must be provided as a list or comma-separated text."
        )

    required_skills = CAREER_SKILLS[canonical_career]

    normalized_current = {
        normalize_text(normalize_skill(skill))
        for skill in current_skills
        if isinstance(skill, str) and skill.strip()
    }

    matched_skills = []
    missing_skills = []

    for required_skill in required_skills:
        normalized_required = normalize_text(required_skill)

        if normalized_required in normalized_current:
            matched_skills.append(required_skill)
        else:
            missing_skills.append(required_skill)

    total_required = len(required_skills)

    match_percentage = (
        round((len(matched_skills) / total_required) * 100, 2)
        if total_required
        else 0
    )

    return {
        "career": canonical_career,
        "total_required_skills": total_required,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "match_percentage": match_percentage
    }


# ============================================================
# AVAILABLE CAREERS
# ============================================================

def get_available_careers() -> list[str]:
    """Return every career supported by this backend."""
    return sorted(CAREER_SKILLS.keys())
