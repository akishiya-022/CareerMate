
import re
from typing import Any


# ============================================================
# COMPLETE CAREER SKILLS DATABASE
# ============================================================

CAREER_SKILLS = {

    # SOFTWARE DEVELOPMENT
    "Frontend Developer": [
        "HTML", "CSS", "JavaScript", "TypeScript", "React",
        "Responsive Design", "Git", "API Integration", "Testing"
    ],
    "Frontend UI Developer": [
        "HTML", "CSS", "JavaScript", "React", "TypeScript",
        "Responsive Design", "Figma", "UI Design", "Git"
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
    "JavaScript Developer": [
        "JavaScript", "TypeScript", "HTML", "CSS",
        "React", "Node.js", "REST API", "Git", "Testing"
    ],
    "Java Developer": [
        "Java", "Spring Boot", "OOP", "SQL",
        "Hibernate", "REST API", "Git", "Testing"
    ],
    "Python Developer": [
        "Python", "OOP", "Django", "Flask",
        "FastAPI", "SQL", "Git", "Testing"
    ],
    "C# Developer": [
        "C#", ".NET", "ASP.NET Core", "OOP",
        "SQL Server", "Entity Framework", "REST API", "Git"
    ],
    "PHP Developer": [
        "PHP", "Laravel", "MySQL", "HTML", "CSS",
        "JavaScript", "REST API", "Git", "Composer"
    ],
    "C++ Developer": [
        "C++", "Data Structures", "Algorithms",
        "Memory Management", "OOP", "STL", "Git"
    ],
    "Mobile App Developer": [
        "Java", "Kotlin", "Swift", "Flutter", "React Native",
        "Mobile UI Design", "API Integration", "Git"
    ],
    "Mobile Application Tester": [
        "Mobile Testing", "Android Testing", "iOS Testing",
        "Appium", "Manual Testing", "API Testing",
        "Bug Tracking", "Regression Testing"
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
    "Software Architect": [
        "System Design", "Software Architecture",
        "Microservices", "Cloud Computing", "API Design",
        "Database Design", "Security", "Technical Leadership"
    ],
    "Solutions Architect": [
        "Solution Architecture", "Cloud Computing",
        "System Design", "AWS", "Azure", "Networking",
        "Security", "Integration", "Technical Documentation"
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
    "IT Business Analyst": [
        "Business Analysis", "IT Systems",
        "Requirements Gathering", "SQL", "Documentation",
        "Process Modeling", "Stakeholder Management",
        "Communication"
    ],
    "Business Intelligence Analyst": [
        "SQL", "Power BI", "Tableau", "Excel",
        "Data Modeling", "Data Warehousing",
        "Reporting", "Data Visualization"
    ],
    "Business Intelligence Developer": [
        "SQL", "Power BI", "Tableau", "ETL",
        "Data Warehousing", "Data Modeling",
        "Reporting", "Database Development"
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
    "Deep Learning Engineer": [
        "Python", "Deep Learning", "Neural Networks",
        "TensorFlow", "PyTorch", "Computer Vision",
        "Natural Language Processing", "GPU Computing"
    ],
    "Computer Vision Engineer": [
        "Python", "Computer Vision", "OpenCV",
        "Deep Learning", "Image Processing",
        "PyTorch", "TensorFlow", "Neural Networks"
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

    # CLOUD AND DEVOPS
    "Cloud Engineer": [
        "Cloud Computing", "AWS", "Azure", "Google Cloud",
        "Linux", "Networking", "Cloud Security",
        "Infrastructure as Code", "Monitoring"
    ],
    "AWS Engineer": [
        "AWS", "EC2", "S3", "IAM", "Lambda",
        "VPC", "CloudFormation", "CloudWatch",
        "Networking", "Cloud Security"
    ],
    "Azure Engineer": [
        "Microsoft Azure", "Azure Virtual Machines",
        "Azure Networking", "Azure Storage",
        "Azure Active Directory", "Azure DevOps",
        "Cloud Security", "Monitoring"
    ],
    "Google Cloud Engineer": [
        "Google Cloud", "Compute Engine",
        "Google Kubernetes Engine", "Cloud Storage",
        "IAM", "VPC", "Cloud Monitoring",
        "Infrastructure as Code"
    ],
    "Cloud Architect": [
        "AWS", "Azure", "Cloud Architecture",
        "Networking", "Security", "Infrastructure as Code",
        "Scalability", "Cost Optimization"
    ],
    "Cloud Security Engineer": [
        "Cloud Security", "AWS", "Azure", "IAM",
        "Network Security", "Encryption",
        "Security Monitoring", "DevSecOps"
    ],
    "DevOps Engineer": [
        "Linux", "Git", "Docker", "Kubernetes",
        "Jenkins", "CI/CD", "AWS", "Python",
        "Infrastructure as Code"
    ],
    "Platform Engineer": [
        "Linux", "Kubernetes", "Docker",
        "Infrastructure as Code", "Terraform",
        "CI/CD", "Cloud Computing", "Monitoring"
    ],
    "Kubernetes Engineer": [
        "Kubernetes", "Docker", "Helm",
        "Container Orchestration", "Linux",
        "Networking", "Monitoring", "CI/CD"
    ],
    "Infrastructure Engineer": [
        "Linux", "Windows Server", "Networking",
        "Cloud Computing", "Virtualization",
        "Infrastructure as Code", "Monitoring",
        "System Administration"
    ],
    "Site Reliability Engineer": [
        "Linux", "Python", "Docker", "Kubernetes",
        "Monitoring", "CI/CD", "Cloud Computing",
        "Incident Management"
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
    "Information Security Analyst": [
        "Information Security", "Risk Assessment",
        "Security Monitoring", "SIEM",
        "Vulnerability Management", "Incident Response",
        "Security Policies", "Compliance"
    ],
    "SOC Analyst": [
        "SIEM", "Threat Detection", "Log Analysis",
        "Incident Response", "Network Security",
        "Security Monitoring", "Vulnerability Assessment",
        "Threat Intelligence"
    ],
    "Penetration Tester": [
        "Ethical Hacking", "Network Security",
        "Linux", "Web Application Security",
        "Vulnerability Assessment", "Python",
        "Security Testing", "Reporting"
    ],
    "Ethical Hacker": [
        "Ethical Hacking", "Penetration Testing",
        "Network Security", "Linux",
        "Web Application Security", "Vulnerability Assessment",
        "Python", "Security Reporting"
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
    "Technical Support Engineer": [
        "Troubleshooting", "Technical Support",
        "Networking", "Operating Systems",
        "Hardware Support", "Software Support",
        "Customer Service", "Problem Solving"
    ],
    "IT Consultant": [
        "IT Strategy", "IT Infrastructure",
        "Cloud Computing", "Cybersecurity",
        "Network Management", "System Analysis",
        "Project Management", "Problem Solving",
        "Business Analysis", "Communication"
    ],
    "IT Manager": [
        "IT Operations", "Project Management",
        "Cybersecurity", "Budget Management",
        "Team Leadership", "Vendor Management"
    ],
    "IT Project Manager": [
        "IT Project Management", "Project Planning",
        "Agile", "Scrum", "Risk Management",
        "Budget Management", "Stakeholder Management",
        "Communication"
    ],
    "Scrum Master": [
        "Scrum", "Agile", "Sprint Planning",
        "Facilitation", "Team Collaboration",
        "Conflict Resolution", "Jira", "Communication"
    ],

    # SOFTWARE TESTING AND QUALITY ASSURANCE
    "QA Engineer": [
        "Software Testing", "Test Cases",
        "Manual Testing", "Bug Tracking",
        "Regression Testing", "API Testing",
        "Agile", "Documentation"
    ],
    "Software Test Engineer": [
        "Software Testing", "Test Planning",
        "Test Case Design", "Bug Tracking",
        "Regression Testing", "API Testing",
        "Test Reporting", "Agile"
    ],
    "Manual Tester": [
        "Manual Testing", "Test Cases",
        "Test Scenarios", "Bug Reporting",
        "Regression Testing", "Exploratory Testing",
        "Test Documentation"
    ],
    "Automation Tester": [
        "Automation Testing", "Selenium",
        "Python", "Java", "Test Frameworks",
        "API Testing", "Git", "CI/CD"
    ],
    "Automation Test Engineer": [
        "Python", "Selenium", "Playwright",
        "Automation Testing", "API Testing",
        "Test Frameworks", "CI/CD", "Git"
    ],
    "Selenium Tester": [
        "Selenium", "Java", "Python",
        "Automation Testing", "TestNG",
        "JUnit", "XPath", "WebDriver"
    ],
    "Performance Tester": [
        "Performance Testing", "JMeter",
        "Load Testing", "Stress Testing",
        "Monitoring", "Performance Analysis"
    ],
    "Performance Test Engineer": [
        "Performance Testing", "JMeter",
        "Load Testing", "Stress Testing",
        "Monitoring", "Performance Analysis"
    ],
    "API Tester": [
        "API Testing", "Postman", "REST API",
        "JSON", "SQL", "Automation Testing",
        "Authentication Testing", "Bug Reporting"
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
    "UI/UX Designer": [
        "UI Design", "UX Design", "Figma",
        "Wireframing", "Prototyping", "UX Research",
        "User Testing", "Design Systems"
    ],
    "Product Designer": [
        "Product Design", "UI Design", "UX Design",
        "Figma", "Prototyping", "User Research",
        "Design Systems", "Usability Testing"
    ],
    "UX Researcher": [
        "UX Research", "User Interviews",
        "Usability Testing", "Research Methods",
        "Survey Design", "Data Analysis",
        "User Journey Mapping", "Research Reporting"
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

    # ENGINEERING AND EMERGING TECHNOLOGY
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
    "Blockchain Developer": [
        "Blockchain", "Solidity", "Smart Contracts",
        "Ethereum", "Web3", "JavaScript",
        "Cryptography", "Git"
    ],
    "Web3 Developer": [
        "Web3", "Blockchain", "Solidity",
        "Smart Contracts", "Ethereum",
        "JavaScript", "Cryptography", "DApps"
    ],
    "AR/VR Developer": [
        "Unity", "Unreal Engine", "C#",
        "3D Modeling", "AR Development",
        "VR Development", "3D Mathematics"
    ],
    "IoT Engineer": [
        "Internet of Things", "C", "C++",
        "Python", "Microcontrollers", "Sensors",
        "Embedded Systems", "Networking"
    ],
    "Robotics Engineer": [
        "Robotics", "Python", "C++",
        "ROS", "Control Systems", "Sensors",
        "Computer Vision", "Embedded Systems"
    ],
    "Game Developer": [
        "C#", "C++", "Unity", "Unreal Engine",
        "Game Design", "3D Mathematics",
        "Physics", "Debugging"
    ],
    "Quantum Computing Engineer": [
        "Quantum Computing", "Linear Algebra",
        "Quantum Mechanics", "Python",
        "Qiskit", "Quantum Algorithms",
        "Probability", "Scientific Computing"
    ],
}


# ============================================================
# CAREER ALIASES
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
    "ml engineer": "Machine Learning Engineer",
    "machine learning developer": "Machine Learning Engineer",
    "artificial intelligence engineer": "AI Engineer",
    "ai developer": "AI Engineer",
    "cyber security analyst": "Cybersecurity Analyst",
    "cyber security engineer": "Security Engineer",
    "security architect": "Security Architect",
    "information security architect": "Security Architect",
    "cloud security architect": "Security Architect",
    "ethical hacker": "Ethical Hacker",
    "penetration tester": "Penetration Tester",
    "network admin": "Network Administrator",
    "system admin": "System Administrator",
    "sysadmin": "System Administrator",
    "database admin": "Database Administrator",
    "dba": "Database Administrator",
    "dev ops engineer": "DevOps Engineer",
    "quality assurance engineer": "QA Engineer",
    "software tester": "Software Test Engineer",
    "manual test engineer": "Manual Tester",
    "automation testing engineer": "Automation Tester",
    "automation test engineer": "Automation Test Engineer",
    "selenium automation tester": "Selenium Tester",
    "ui ux designer": "UI/UX Designer",
    "ui and ux designer": "UI/UX Designer",
    "user experience designer": "UX Designer",
    "user interface designer": "UI Designer",
    "hr manager": "Human Resources Manager",
    "digital marketer": "Digital Marketing Specialist",
    "social media executive": "Social Media Manager",
    "seo analyst": "SEO Specialist",
    "accounts executive": "Accountant",
    "accounting": "Accountant",
    "finance analyst": "Financial Analyst",
    "financial consultant": "Financial Advisor",
    "medical coding specialist": "Medical Coder",
    "teacher educator": "Teacher",
    "it business analyst": "IT Business Analyst",
    "technology consultant": "IT Consultant",
    "information technology consultant": "IT Consultant",
    "technical support specialist": "Technical Support Engineer",
    "cloud solutions architect": "Solutions Architect",
    "aws cloud engineer": "AWS Engineer",
    "azure cloud engineer": "Azure Engineer",
    "gcp engineer": "Google Cloud Engineer",
    "google cloud platform engineer": "Google Cloud Engineer",
    "k8s engineer": "Kubernetes Engineer",
    "devops platform engineer": "Platform Engineer",
    "soc security analyst": "SOC Analyst",
    "security operations center analyst": "SOC Analyst",
    "information security specialist": "Information Security Analyst",
    "it project manager": "IT Project Manager",
    "agile scrum master": "Scrum Master",
    "product ux designer": "Product Designer",
    "user researcher": "UX Researcher",
    "augmented reality developer": "AR/VR Developer",
    "virtual reality developer": "AR/VR Developer",
    "internet of things engineer": "IoT Engineer",
    "game programmer": "Game Developer",
    "quantum software engineer": "Quantum Computing Engineer",
}


# ============================================================
# SKILL ALIASES
# ============================================================

SKILL_ALIASES = {
    "js": "JavaScript",
    "ts": "TypeScript",
    "reactjs": "React",
    "react.js": "React",
    "nodejs": "Node.js",
    "py": "Python",
    "postgres": "PostgreSQL",
    "powerbi": "Power BI",
    "ms excel": "Excel",
    "ml": "Machine Learning",
    "nlp": "Natural Language Processing",
    "aws cloud": "AWS",
    "amazon web services": "AWS",
    "microsoft azure": "Azure",
    "azure cloud": "Azure",
    "gcp": "Google Cloud",
    "google cloud platform": "Google Cloud",
    "k8s": "Kubernetes",
    "ui/ux": "UI/UX Design",
    "user experience": "UX Design",
    "user interface": "UI Design",
    "cyber security": "Cybersecurity",
    "communication skills": "Communication",
    "problem solving": "Problem Solving",
    "ms office": "Microsoft Office",
    "c sharp": "C#",
    "dotnet": ".NET",
    "asp.net": "ASP.NET Core",
    "restful api": "REST API",
    "artificial intelligence": "Artificial Intelligence",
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
    """Find the canonical career name."""

    normalized = normalize_text(career)

    if not normalized:
        return None

    # Match canonical names, ignoring case and extra spaces.
    for supported_career in CAREER_SKILLS:
        if normalize_text(supported_career) == normalized:
            return supported_career

    # Match alternative names.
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
    """Compare existing skills against career requirements."""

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
            "Current skills must be a list or comma-separated text."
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
        round(len(matched_skills) / total_required * 100, 2)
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
    """Return all career roles supported by this backend."""

    return sorted(CAREER_SKILLS.keys())
