
import { useEffect, useState } from 'react'
import api from '../services/api'
import { supabase } from '../services/supabase'
import { useAuth } from '../context/AuthContext'
import {
    Target,
    CheckCircle2,
    BookOpen,
    TrendingUp,
    Loader2,
} from 'lucide-react'

type SkillAnalysis = {
    career: string
    total_required_skills: number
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

export default function Skills() {
    const { user } = useAuth()

    const [careers, setCareers] = useState<string[]>(LOCAL_CAREERS)
    const [career, setCareer] = useState('')
    const [skillsInput, setSkillsInput] = useState('')
    const [analysis, setAnalysis] = useState<SkillAnalysis | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [careersLoading, setCareersLoading] = useState(true)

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

                // Keep all local roles and include any additional
                // careers returned by the backend.
                setCareers(
                    Array.from(new Set([
                        ...LOCAL_CAREERS,
                        ...backendCareers,
                    ]))
                )
            })
            .catch((err) => {
                console.error('Career loading error:', err)

                // Local career options remain available.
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

    async function handleAnalysis() {
        const currentSkills = skillsInput
            .split(',')
            .map((skill) => skill.trim())
            .filter(Boolean)

        if (!career) {
            setError('Please select a career.')
            return
        }

        if (currentSkills.length === 0) {
            setError('Please enter at least one skill.')
            return
        }

        if (!user) {
            setError('Please log in to analyse and save your skills.')
            return
        }

        setLoading(true)
        setError('')
        setAnalysis(null)

        try {
            const response = await api.post('/skill-gap', {
                career,
                current_skills: currentSkills,
            })

            const skillAnalysis = response.data as SkillAnalysis

            if (
                !skillAnalysis ||
                !Array.isArray(skillAnalysis.matched_skills) ||
                !Array.isArray(skillAnalysis.missing_skills)
            ) {
                throw new Error(
                    'The backend returned an invalid skill analysis.'
                )
            }

            setAnalysis(skillAnalysis)

            const { error: saveError } = await supabase
                .from('skill_gap_analyses')
                .insert({
                    user_id: user.id,
                    career,
                    current_skills: currentSkills,
                    analysis_data: skillAnalysis,
                })

            if (saveError) {
                console.error('Skill analysis save error:', saveError)
                setError(
                    `Analysis completed, but saving failed: ${saveError.message}`
                )
            } else {
                setError('')
            }
        } catch (err: any) {
            console.error('Skill gap analysis error:', err)

            setError(
                err.response?.data?.detail ||
                err.message ||
                'Unable to analyse your skills. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-8">
            <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-blue-400">
                    BUILD YOUR FUTURE
                </p>

                <h1 className="text-3xl font-bold tracking-tight">
                    Skill Gap Analysis
                </h1>

                <p className="mt-2 text-sm text-slate-400">
                    Discover your existing strengths and the skills
                    you need to develop for your dream career.
                </p>
            </div>

            <div className="panel max-w-3xl p-6 md:p-8">
                <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                        <Target size={24} />
                    </div>

                    <div>
                        <h2 className="font-bold">Your Career Goal</h2>
                        <p className="text-xs text-slate-400">
                            Select the role you want to pursue.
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
                        setAnalysis(null)
                        setError('')
                    }}
                    disabled={careersLoading}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm outline-none focus:border-blue-500"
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
                        Enter your skills separated by commas.
                    </p>
                </div>

                <textarea
                    value={skillsInput}
                    onChange={(e) => {
                        setSkillsInput(e.target.value)
                        setAnalysis(null)
                        setError('')
                    }}
                    rows={4}
                    placeholder="Example: Python, Excel, SQL, HTML, JavaScript"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm outline-none focus:border-blue-500"
                />

                <button
                    onClick={handleAnalysis}
                    disabled={loading || careersLoading}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold hover:bg-blue-500 disabled:opacity-50"
                >
                    {loading ? (
                        <>
                            <Loader2 size={17} className="animate-spin" />
                            Analysing...
                        </>
                    ) : (
                        <>
                            <Target size={17} />
                            Analyse My Skills
                        </>
                    )}
                </button>

                {error && (
                    <p className="mt-4 text-sm text-red-400">
                        {error}
                    </p>
                )}

                {!error && analysis && (
                    <p className="mt-4 text-sm text-emerald-400">
                        Your skill-gap analysis has been saved successfully!
                    </p>
                )}
            </div>

            {analysis && (
                <div className="max-w-3xl space-y-6">
                    <div className="panel p-6 md:p-8">
                        <div className="flex items-center gap-3">
                            <TrendingUp
                                className="text-blue-400"
                                size={25}
                            />

                            <div>
                                <p className="text-xs text-slate-400">
                                    YOUR SKILL MATCH
                                </p>

                                <h2 className="text-xl font-bold">
                                    {analysis.career}
                                </h2>
                            </div>
                        </div>

                        <div className="mt-7 flex items-end justify-between">
                            <span className="text-sm text-slate-400">
                                Overall match
                            </span>

                            <span className="text-4xl font-black text-blue-400">
                                {analysis.match_percentage}%
                            </span>
                        </div>

                        <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-800">
                            <div
                                className="h-full rounded-full bg-blue-500 transition-all duration-700"
                                style={{
                                    width: `${analysis.match_percentage}%`,
                                }}
                            />
                        </div>

                        <p className="mt-3 text-xs text-slate-500">
                            {analysis.matched_skills.length} of{' '}
                            {analysis.total_required_skills} required skills matched.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="panel p-6">
                            <div className="mb-4 flex items-center gap-2">
                                <CheckCircle2 className="text-emerald-400" />
                                <h3 className="font-bold">
                                    Skills You Have
                                </h3>
                            </div>

                            {analysis.matched_skills.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {analysis.matched_skills.map((skill) => (
                                        <span
                                            key={skill}
                                            className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300"
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-slate-400">
                                    No required skills matched yet.
                                </p>
                            )}
                        </div>

                        <div className="panel p-6">
                            <div className="mb-4 flex items-center gap-2">
                                <BookOpen className="text-yellow-400" />
                                <h3 className="font-bold">
                                    Skills to Develop
                                </h3>
                            </div>

                            {analysis.missing_skills.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {analysis.missing_skills.map((skill) => (
                                        <span
                                            key={skill}
                                            className="rounded-full border border-yellow-500/30 bg-yellow-500/10 px-3 py-2 text-xs text-yellow-300"
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-emerald-400">
                                    Great! You have all listed required skills.
                                </p>
                            )}
                        </div>
                    </div>

                    <p className="text-xs leading-6 text-slate-500">
                        This percentage measures skill coverage against
                        CareerMate's current role database. It is not a
                        measure of professional proficiency or job readiness.
                    </p>
                </div>
            )}
        </div>
    )
}
