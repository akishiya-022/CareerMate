
# ==========================================
# CareerMate - Skill Gap Analysis Engine
# ==========================================

# Career roles and their required skills

CAREER_SKILLS = {

    # SOFTWARE DEVELOPMENT
    "Software Developer": [
        "Python", "Java", "JavaScript", "C++",
        "Data Structures", "Algorithms", "OOP",
        "Git", "SQL", "Problem Solving"
    ],

    "Frontend Developer": [
        "HTML", "CSS", "JavaScript", "React",
        "TypeScript", "Tailwind CSS", "Git",
        "Responsive Design", "REST APIs", "Debugging"
    ],

    "Backend Developer": [
        "Python", "Java", "Node.js", "SQL",
        "REST APIs", "Databases", "Git",
        "Authentication", "Docker", "System Design"
    ],

    "Full Stack Developer": [
        "HTML", "CSS", "JavaScript", "React",
        "Node.js", "Python", "SQL",
        "REST APIs", "Git", "Deployment"
    ],

    "Mobile App Developer": [
        "Kotlin", "Swift", "Flutter", "Dart",
        "React Native", "Java", "APIs",
        "Mobile UI Design", "Firebase", "Git"
    ],

    "Game Developer": [
        "C++", "C#", "Unity", "Unreal Engine",
        "Game Physics", "3D Mathematics",
        "Blender", "Algorithms", "Git", "Problem Solving"
    ],

    # DATA AND ARTIFICIAL INTELLIGENCE
    "Data Analyst": [
        "Python", "SQL", "Excel", "Statistics",
        "Power BI", "Tableau", "Data Cleaning",
        "Data Visualization", "Pandas", "Critical Thinking"
    ],

    "Data Scientist": [
        "Python", "R", "Statistics", "Machine Learning",
        "Pandas", "NumPy", "Scikit-learn",
        "SQL", "Data Visualization", "Mathematics"
    ],

    "Machine Learning Engineer": [
        "Python", "Machine Learning", "Deep Learning",
        "TensorFlow", "PyTorch", "Scikit-learn",
        "Statistics", "Linear Algebra", "Model Deployment",
        "Data Processing"
    ],

    "AI Engineer": [
        "Python", "Machine Learning", "Deep Learning",
        "Neural Networks", "NLP", "LLMs",
        "Prompt Engineering", "TensorFlow",
        "PyTorch", "APIs"
    ],

    "Business Intelligence Analyst": [
        "SQL", "Power BI", "Tableau", "Excel",
        "Data Modeling", "DAX", "Statistics",
        "Data Warehousing", "Reporting", "Communication"
    ],

    "Data Engineer": [
        "Python", "SQL", "ETL", "Apache Spark",
        "Data Pipelines", "Airflow", "Cloud Computing",
        "Data Warehousing", "Databases", "Docker"
    ],

    # CYBERSECURITY AND NETWORKING
    "Cybersecurity Analyst": [
        "Networking", "Linux", "Python",
        "Ethical Hacking", "Firewalls",
        "Security Fundamentals", "SIEM",
        "Risk Assessment", "Incident Response",
        "Vulnerability Assessment"
    ],

    "Ethical Hacker": [
        "Linux", "Networking", "Python",
        "Penetration Testing", "Kali Linux",
        "Web Security", "OWASP", "Nmap",
        "Metasploit", "Security Testing"
    ],

    "Network Engineer": [
        "Networking", "TCP/IP", "Routing",
        "Switching", "Cisco", "Firewalls",
        "Network Security", "Linux",
        "Troubleshooting", "Cloud Networking"
    ],

    # CLOUD AND DEVOPS
    "Cloud Engineer": [
        "AWS", "Azure", "Google Cloud",
        "Linux", "Networking", "Docker",
        "Kubernetes", "Terraform", "Python",
        "Cloud Security"
    ],

    "DevOps Engineer": [
        "Linux", "Git", "Docker", "Kubernetes",
        "Jenkins", "CI/CD", "Python",
        "AWS", "Terraform", "Monitoring"
    ],

    # DESIGN AND CREATIVE
    "UI/UX Designer": [
        "Figma", "Wireframing", "Prototyping",
        "User Research", "Visual Design",
        "Interaction Design", "Typography",
        "Color Theory", "Usability Testing",
        "Design Systems"
    ],

    "Graphic Designer": [
        "Adobe Photoshop", "Adobe Illustrator",
        "Adobe InDesign", "Typography",
        "Color Theory", "Branding",
        "Visual Communication", "Layout Design",
        "Creativity", "Illustration"
    ],

    "Video Editor": [
        "Adobe Premiere Pro", "DaVinci Resolve",
        "After Effects", "Video Editing",
        "Color Grading", "Sound Editing",
        "Motion Graphics", "Storytelling",
        "Visual Effects", "Creativity"
    ],

    "Animation Designer": [
        "Blender", "Maya", "After Effects",
        "3D Modeling", "Animation",
        "Character Design", "Storyboarding",
        "Motion Graphics", "Texturing", "Lighting"
    ],

    # BUSINESS AND MANAGEMENT
    "Product Manager": [
        "Communication", "Leadership",
        "Product Strategy", "Market Research",
        "Agile", "Project Management",
        "Data Analysis", "Roadmapping",
        "Problem Solving", "Stakeholder Management"
    ],

    "Business Analyst": [
        "Excel", "SQL", "Data Analysis",
        "Business Strategy", "Requirements Gathering",
        "Documentation", "Power BI",
        "Communication", "Problem Solving",
        "Process Modeling"
    ],

    "Project Manager": [
        "Project Planning", "Leadership",
        "Communication", "Agile",
        "Scrum", "Risk Management",
        "Budgeting", "Scheduling",
        "Team Management", "Problem Solving"
    ],

    "Human Resources Manager": [
        "Recruitment", "Communication",
        "Employee Relations", "HR Management",
        "Performance Management", "Leadership",
        "Conflict Resolution", "Payroll",
        "Training", "Organization"
    ],

    # MARKETING
    "Digital Marketing Specialist": [
        "SEO", "SEM", "Social Media Marketing",
        "Content Marketing", "Google Analytics",
        "Email Marketing", "Google Ads",
        "Copywriting", "Marketing Strategy",
        "Data Analysis"
    ],

    "Content Writer": [
        "Writing", "Research", "SEO",
        "Copywriting", "Editing",
        "Storytelling", "Grammar",
        "Content Strategy", "Communication",
        "Creativity"
    ],

    # FINANCE
    "Financial Analyst": [
        "Excel", "Financial Modeling",
        "Accounting", "Financial Reporting",
        "Valuation", "SQL", "Statistics",
        "Budgeting", "Data Analysis",
        "Financial Planning"
    ],

    "Accountant": [
        "Accounting", "Bookkeeping",
        "Financial Reporting", "Taxation",
        "Excel", "Auditing",
        "Budgeting", "Financial Statements",
        "Attention to Detail", "Compliance"
    ],

    # ENGINEERING
    "Mechanical Engineer": [
        "AutoCAD", "SolidWorks", "CAD",
        "Thermodynamics", "Fluid Mechanics",
        "Engineering Mathematics", "Manufacturing",
        "Materials Science", "Problem Solving",
        "Technical Drawing"
    ],

    "Civil Engineer": [
        "AutoCAD", "Structural Analysis",
        "Construction Management", "Surveying",
        "Engineering Mathematics", "Revit",
        "Project Planning", "Building Materials",
        "Estimation", "Problem Solving"
    ]
}


# Common alternative names for skills

SKILL_ALIASES = {
    "js": "javascript",
    "reactjs": "react",
    "nodejs": "node.js",
    "powerbi": "power bi",
    "ms excel": "excel",
    "ml": "machine learning",
    "ai": "artificial intelligence",
    "ui ux": "ui/ux",
    "c plus plus": "c++",
    "c sharp": "c#"
}


def normalize_skill(skill):
    """Convert skill names into a consistent format."""

    normalized = skill.strip().lower()

    return SKILL_ALIASES.get(normalized, normalized)


def analyze_skill_gap(career, current_skills):

    if career not in CAREER_SKILLS:
        return None

    required_skills = CAREER_SKILLS[career]

    current = {
        normalize_skill(skill)
        for skill in current_skills
        if skill.strip()
    }

    matched_skills = [
        skill for skill in required_skills
        if normalize_skill(skill) in current
    ]

    missing_skills = [
        skill for skill in required_skills
        if normalize_skill(skill) not in current
    ]

    total = len(required_skills)

    match_percentage = round(
        len(matched_skills) / total * 100
    )

    return {
        "career": career,
        "total_required_skills": total,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "match_percentage": match_percentage
    }


def get_available_careers():
    """Return all career roles supported by CareerMate."""

    return list(CAREER_SKILLS.keys())
