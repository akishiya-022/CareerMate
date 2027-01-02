
import { useEffect, useState } from 'react'
import api from '../services/api'
import {
    BriefcaseBusiness,
    CheckCircle2,
    BookOpen,
    Target,
    Loader2,
    TrendingUp,
} from 'lucide-react'

type JobRecommendation = {
    title: string
    matched_skills: string[]
    missing_skills: string[]
    match_percentage: number
}

const CAREER_CATEGORIES: Record<string, string[]> = {
    'Software Development': [
        'Software Developer',
        'Frontend Developer',
        'Backend Developer',
        'Full Stack Developer',
        'Java Developer',
        'Python Developer',
        'JavaScript Developer',
        'C++ Developer',
        'C# Developer',
        'PHP Developer',
        'Mobile App Developer',
        'Android Developer',
        'iOS Developer',
    ],

    'Data and Artificial Intelligence': [
        'Data Analyst',
        'Data Scientist',
        'Data Engineer',
        'Machine Learning Engineer',
        'AI Engineer',
        'Deep Learning Engineer',
        'Business Intelligence Developer',
        'Business Analyst',
        'Big Data Engineer',
        'NLP Engineer',
        'Computer Vision Engineer',
    ],

    'Cloud and DevOps': [
        'Cloud Engineer',
        'Cloud Architect',
        'AWS Engineer',
        'Azure Engineer',
        'Google Cloud Engineer',
        'DevOps Engineer',
        'Site Reliability Engineer',
        'Platform Engineer',
        'Kubernetes Engineer',
        'Infrastructure Engineer',
    ],

    'Cybersecurity and Networking': [
        'Cybersecurity Analyst',
        'Security Engineer',
        'Penetration Tester',
        'Ethical Hacker',
        'Security Architect',
        'Network Engineer',
        'Network Administrator',
        'SOC Analyst',
        'Cloud Security Engineer',
        'Information Security Analyst',
    ],

    'Testing and Quality Assurance': [
        'QA Engineer',
        'Manual Tester',
        'Automation Tester',
        'Selenium Tester',
        'Software Test Engineer',
        'Performance Tester',
        'API Tester',
        'Mobile Application Tester',
    ],

    'UI/UX and Creative Technology': [
        'UI/UX Designer',
        'UI Designer',
        'UX Designer',
        'Product Designer',
        'Web Designer',
        'Graphic Designer',
        'UX Researcher',
        'Frontend UI Developer',
    ],

    'IT Business and Management': [
        'IT Project Manager',
        'Product Manager',
        'Scrum Master',
        'IT Business Analyst',
        'IT Consultant',
        'Technical Support Engineer',
        'System Administrator',
        'Database Administrator',
        'Solutions Architect',
    ],

    'Emerging Technologies': [
        'Blockchain Developer',
        'Web3 Developer',
        'AR/VR Developer',
        'IoT Engineer',
        'Robotics Engineer',
        'Embedded Systems Engineer',
        'Game Developer',
        'Quantum Computing Engineer',
    ],
}

const LOCAL_CAREERS = Object.values(CAREER_CATEGORIES).flat()

export default function Jobs() {
    const [careers, setCareers] = useState<string[]>(LOCAL_CAREERS)
    const [career, setCareer] = useState('')
    const [skillsInput, setSkillsInput] = useState('')
    const [recommendations, setRecommendations] =
        useState<JobRecommendation[]>([])

    const [loading, setLoading] = useState(false)
    const [careersLoading, setCareersLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let active = true

        api.get('/careers')
            .then((response) => {
                if (!active) return

                const backendCareers = Array.isArray(response.data?.careers)
                    ? response.data.careers.filter(
                        (item: unknown): item is string =>
                            typeof item === 'string'
                    )
                    : []

                setCareers(
                    Array.from(new Set([
                        ...LOCAL_CAREERS,
                        ...backendCareers,
                    ]))
                )
            })
            .catch((err) => {
                console.error('Career loading error:', err)

                if (active) {
                    setCareers(LOCAL_CAREERS)
                }
            })
            .finally(() => {
                if (active) setCareersLoading(false)
            })

        return () => {
            active = false
        }
    }, [])

    async function handleRecommendations() {
        if (!career) {
            setError('Please select a career.')
            return
        }

        const currentSkills = skillsInput
            .split(',')
            .map((skill) => skill.trim())
            .filter(Boolean)

        setLoading(true)
        setError('')
        setRecommendations([])

        try {
            const response = await api.post('/jobs/recommend', {
                career,
                skills: currentSkills,
            })

            setRecommendations(
                Array.isArray(response.data) ? response.data : []
            )
        } catch (err: any) {
            console.error('Job recommendation error:', err)

            setError(
                err.response?.data?.detail ||
                'Unable to generate job recommendations. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-8">

            <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-blue-400">
                    YOUR NEXT OPPORTUNITY
                </p>

                <h1 className="text-3xl font-bold tracking-tight">
                    Job Recommendations
                </h1>

                <p className="mt-2 text-sm text-slate-400">
                    Discover career opportunities that match your existing skills.
                </p>
            </div>

            <div className="panel max-w-3xl p-6 md:p-8">

                <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                        <BriefcaseBusiness size={24} />
                    </div>

                    <div>
                        <h2 className="font-bold">Find Your Career Match</h2>
                        <p className="text-xs text-slate-400">
                            Tell us your career goal and current skills.
                        </p>
                    </div>
                </div>

                <label className="mb-2 block text-sm font-semibold">
                    Choose your target career
                </label>

                <select
                    value={career}
                    onChange={(e) => {
                        setCareer(e.target.value)
                        setRecommendations([])
                        setError('')
                    }}
                    disabled={careersLoading}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-white outline-none focus:border-blue-500"
                >
                    <option value="">
                        {careersLoading
                            ? 'Loading careers...'
                            : 'Select a career'}
                    </option>

                    {Object.entries(CAREER_CATEGORIES).map(
                        ([category, roles]) => (
                            <optgroup key={category} label={category}>
                                {roles.map((role) => (
                                    <option key={role} value={role}>
                                        {role}
                                    </option>
                                ))}
                            </optgroup>
                        )
                    )}

                    {careers
                        .filter((item) => !LOCAL_CAREERS.includes(item))
                        .map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                </select>

                <div className="mb-3 mt-7">
                    <label className="block text-sm font-semibold">
                        Your current skills
                    </label>

                    <p className="mt-1 text-xs text-slate-400">
                        Enter the skills you already know, separated by commas.
                    </p>
                </div>

                <textarea
                    value={skillsInput}
                    onChange={(e) => {
                        setSkillsInput(e.target.value)
                        setRecommendations([])
                        setError('')
                    }}
                    rows={4}
                    placeholder="Example: Python, SQL, Excel, Power BI"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-white outline-none focus:border-blue-500"
                />

                <button
                    onClick={handleRecommendations}
                    disabled={loading || careersLoading}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold hover:bg-blue-500 disabled:opacity-50"
                >
                    {loading ? (
                        <>
                            <Loader2 size={17} className="animate-spin" />
                            Finding Matches...
                        </>
                    ) : (
                        <>
                            <Target size={17} />
                            Find Suitable Jobs
                        </>
                    )}
                </button>

                {error && (
                    <p className="mt-4 text-sm text-red-400">
                        {error}
                    </p>
                )}

            </div>

            {recommendations.length > 0 && (
                <div className="max-w-3xl space-y-6">

                    <h2 className="text-xl font-bold">
                        Your Career Match
                    </h2>

                    {recommendations.map((job, index) => (
                        <div
                            key={`${job.title}-${index}`}
                            className="panel space-y-6 p-6"
                        >

                            <div className="flex items-center gap-3">
                                <BriefcaseBusiness
                                    size={25}
                                    className="text-blue-400"
                                />

                                <div>
                                    <p className="text-xs text-slate-400">
                                        RECOMMENDED CAREER ROLE
                                    </p>

                                    <h3 className="text-xl font-bold">
                                        {job.title}
                                    </h3>
                                </div>
                            </div>

                            <div>
                                <div className="flex items-end justify-between">
                                    <span className="text-sm text-slate-400">
                                        Your skill match
                                    </span>

                                    <span className="text-3xl font-black text-blue-400">
                                        {job.match_percentage}%
                                    </span>
                                </div>

                                <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-800">
                                    <div
                                        className="h-full rounded-full bg-blue-500 transition-all duration-700"
                                        style={{
                                            width: `${job.match_percentage}%`,
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-5 md:grid-cols-2">

                                <div>
                                    <div className="mb-3 flex items-center gap-2">
                                        <CheckCircle2
                                            className="text-emerald-400"
                                            size={20}
                                        />

                                        <h4 className="font-bold">
                                            Your Skills
                                        </h4>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {job.matched_skills.length > 0 ? (
                                            job.matched_skills.map((skill) => (
                                                <span
                                                    key={skill}
                                                    className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300"
                                                >
                                                    {skill}
                                                </span>
                                            ))
                                        ) : (
                                            <p className="text-sm text-slate-400">
                                                No matching skills yet.
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <div className="mb-3 flex items-center gap-2">
                                        <BookOpen
                                            className="text-yellow-400"
                                            size={20}
                                        />

                                        <h4 className="font-bold">
                                            Skills to Develop
                                        </h4>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {job.missing_skills.length > 0 ? (
                                            job.missing_skills.map((skill) => (
                                                <span
                                                    key={skill}
                                                    className="rounded-full border border-yellow-500/30 bg-yellow-500/10 px-3 py-2 text-xs text-yellow-300"
                                                >
                                                    {skill}
                                                </span>
                                            ))
                                        ) : (
                                            <p className="text-sm text-emerald-400">
                                                You have all the listed required skills!
                                            </p>
                                        )}
                                    </div>
                                </div>

                            </div>

                            <div className="flex items-start gap-2 border-t border-slate-700 pt-4">
                                <TrendingUp
                                    size={17}
                                    className="mt-1 shrink-0 text-blue-400"
                                />

                                <p className="text-xs leading-6 text-slate-400">
                                    This percentage measures skill coverage against
                                    CareerMate's database. It does not measure professional
                                    proficiency or guarantee job readiness.
                                </p>
                            </div>

                        </div>
                    ))}

                </div>
            )}

        </div>
    )
}
