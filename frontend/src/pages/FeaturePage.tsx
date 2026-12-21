
import {
    FileText,
    Target,
    BookOpen,
    Mic,
    Briefcase,
    User,
    Sparkles,
} from 'lucide-react'

const pageInfo = {
    resume: {
        title: 'Resume Analyzer',
        description: 'Upload and analyze your resume to discover opportunities for improvement.',
        icon: FileText,
        features: ['Resume upload', 'Content analysis', 'ATS compatibility', 'Improvement suggestions'],
    },
    skills: {
        title: 'Skill Gap Analysis',
        description: 'Identify the skills you need to achieve your career goals.',
        icon: Target,
        features: ['Current skill assessment', 'Required skill comparison', 'Skill gap identification', 'Learning suggestions'],
    },
    roadmap: {
        title: 'Learning Roadmap',
        description: 'Follow a personalized learning path to reach your dream career.',
        icon: BookOpen,
        features: ['Personalized learning path', 'Skill milestones', 'Recommended resources', 'Progress tracking'],
    },
    interview: {
        title: 'Mock Interview',
        description: 'Practice interview questions and improve your confidence.',
        icon: Mic,
        features: ['AI interview questions', 'Practice sessions', 'Answer evaluation', 'Feedback and suggestions'],
    },
    jobs: {
        title: 'Job Recommendations',
        description: 'Explore career opportunities that match your skills and interests.',
        icon: Briefcase,
        features: ['Personalized job suggestions', 'Skill matching', 'Career opportunities', 'Job preparation tips'],
    },
    profile: {
        title: 'My Profile',
        description: 'Manage your personal information and career preferences.',
        icon: User,
        features: ['Personal information', 'Career interests', 'Skills and strengths', 'Career preferences'],
    },
}

type FeaturePageProps = {
    page: keyof typeof pageInfo
}

export default function FeaturePage({ page }: FeaturePageProps) {
    const info = pageInfo[page]
    const Icon = info.icon

    return (
        <div>
            <div className="mb-8">
                <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-blue-400">
                    CAREERMATE TOOLS
                </p>

                <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
                    {info.title}
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                    {info.description}
                </p>
            </div>

            <div className="panel mx-auto max-w-4xl p-6 md:p-8">
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-400">
                    <Icon size={28} />
                </div>

                <h3 className="mb-2 text-xl font-bold">
                    {info.title}
                </h3>

                <p className="mb-7 text-sm text-slate-400">
                    Your career journey starts here. These tools will help you take the next step.
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                    {info.features.map((feature) => (
                        <div
                            key={feature}
                            className="flex items-center gap-3 rounded-xl border border-slate-700/70 bg-slate-900/50 p-4"
                        >
                            <Sparkles size={17} className="shrink-0 text-blue-400" />
                            <span className="text-sm text-slate-300">{feature}</span>
                        </div>
                    ))}
                </div>

                <div className="mt-8 rounded-xl border border-blue-400/15 bg-blue-500/5 p-4">
                    <p className="text-sm text-blue-300">
                        Coming soon: This feature will be connected to the CareerMate backend and AI engine.
                    </p>
                </div>
            </div>
        </div>
    )
}
