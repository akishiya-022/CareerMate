
import { useState } from 'react'
import api from '../services/api'
import { supabase } from '../services/supabase'
import { useAuth } from '../context/AuthContext'

const questions = [
    'Which subjects or activities do you enjoy most?',
    'Do you prefer solving problems, creating things, or helping people?',
    'What kind of work environment interests you?',
    'What are your strongest skills?',
    'What is your long-term career goal?',
]

type Recommendation = {
    career: string
    match_percentage: number
    reason: string
    matched_skills: string[]
    missing_skills: string[]
    qualification_considerations: string[]
    recommended_actions: string[]
}

type CareerAnalysis = {
    assessment_summary: string
    candidate_strengths: string[]
    recommended_careers: Recommendation[]
    alternative_industries: string[]
    skill_development_priorities: string[]
    overall_guidance: string
}

function SectionTitle({
    eyebrow,
    title,
    description,
}: {
    eyebrow: string
    title: string
    description: string
}) {
    return (
        <div className="mb-8">
            <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-blue-500">
                {eyebrow}
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white md:text-3xl">
                {title}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {description}
            </p>
        </div>
    )
}

export default function Assessment() {
    const { user } = useAuth()

    const [answers, setAnswers] = useState<Record<number, string>>({})
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [saveMessage, setSaveMessage] = useState('')
    const [analysis, setAnalysis] = useState<CareerAnalysis | null>(null)

    const answeredCount = questions.filter(
        (_, index) => answers[index]?.trim()
    ).length

    async function handleSubmit() {
        if (answeredCount !== 5) {
            setError('Please answer all five questions.')
            return
        }

        if (!user) {
            setError('Please log in before submitting your assessment.')
            return
        }

        setLoading(true)
        setError('')
        setSaveMessage('')
        setAnalysis(null)


        const submittedAnswers = {
            interests: answers[0]?.trim() || '',
            preferred_work_style: answers[1]?.trim() || '',
            work_environment: answers[2]?.trim() || '',
            strongest_skills: answers[3]?.trim() || '',
            career_goal: answers[4]?.trim() || '',
        }


        try {
            // Step 1: Generate career analysis using FastAPI.
            const response = await api.post('/assessment', {
                answers: submittedAnswers,
            })

            const careerAnalysis = response.data?.career_analysis

            if (
                response.data?.status !== 'success' ||
                !careerAnalysis ||
                !Array.isArray(careerAnalysis.recommended_careers)
            ) {
                throw new Error(
                    'The assessment response has an unexpected format.'
                )
            }

            // Display the generated analysis.
            setAnalysis(careerAnalysis as CareerAnalysis)

            // Step 2: Save assessment answers and results in Supabase.
            const { error: saveError } = await supabase
                .from('assessment_results')
                .insert({
                    user_id: user.id,
                    answers: submittedAnswers,
                    results: careerAnalysis,
                })

            if (saveError) {
                console.error('Assessment save error:', saveError)

                setError(
                    `Assessment save failed: ${saveError.message}` +
                    (saveError.details ? ` | Details: ${saveError.details}` : '') +
                    (saveError.hint ? ` | Hint: ${saveError.hint}` : '') +
                    (saveError.code ? ` | Code: ${saveError.code}` : '')
                )
            } else {
                setSaveMessage(
                    'Your assessment results have been saved successfully.'
                )
            }
        } catch (err: unknown) {
            console.error('Career assessment error:', err)

            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to analyze your answers. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <SectionTitle
                eyebrow="KNOW YOURSELF"
                title="Career Assessment"
                description="Reflect on your interests and strengths to explore suitable career directions."
            />

            <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-[#0b1425] md:p-8">
                <div className="mb-6 flex items-center justify-between">
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                        Your assessment
                    </span>
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-300">
                        {answeredCount}/5 answered
                    </span>
                </div>

                {questions.map((question, index) => (
                    <div key={question} className="mb-7">
                        <label className="mb-3 block text-sm font-semibold text-slate-800 dark:text-white">
                            {index + 1}. {question}
                        </label>

                        <textarea
                            value={answers[index] || ''}
                            onChange={(e) => {
                                setAnswers((old) => ({
                                    ...old,
                                    [index]: e.target.value,
                                }))
                                setError('')
                                setSaveMessage('')
                                setAnalysis(null)
                            }}
                            rows={2}
                            placeholder="Write your answer..."
                            className="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                    </div>
                ))}

                <button
                    onClick={handleSubmit}
                    disabled={answeredCount !== 5 || loading}
                    className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    {loading ? 'Analyzing your answers...' : 'Submit assessment'}
                </button>

                {error && (
                    <p className="mt-4 break-words rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
                        {error}
                    </p>
                )}

                {saveMessage && (
                    <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
                        {saveMessage}
                    </p>
                )}

                {analysis && (
                    <div className="mt-8 space-y-8 border-t border-slate-200 pt-7 dark:border-slate-700">
                        <div>
                            <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-blue-500">
                                YOUR ASSESSMENT RESULTS
                            </p>
                            <h3 className="mb-3 text-2xl font-bold text-slate-900 dark:text-white">
                                Your Career Analysis
                            </h3>
                            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                                {analysis.assessment_summary}
                            </p>
                        </div>

                        {analysis.candidate_strengths?.length > 0 && (
                            <section>
                                <h4 className="mb-3 text-lg font-bold text-slate-900 dark:text-white">
                                    Your Strengths
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {analysis.candidate_strengths.map((item) => (
                                        <span
                                            key={item}
                                            className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300"
                                        >
                                            {item}
                                        </span>
                                    ))}
                                </div>
                            </section>
                        )}

                        <section>
                            <h4 className="mb-5 text-xl font-bold text-slate-900 dark:text-white">
                                Recommended Career Paths
                            </h4>

                            <div className="space-y-5">
                                {analysis.recommended_careers.map((item, index) => (
                                    <div
                                        key={item.career}
                                        className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-900/70"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <h5 className="text-lg font-bold text-slate-900 dark:text-white">
                                                {index + 1}. {item.career}
                                            </h5>

                                            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                                                {item.match_percentage}% match
                                            </span>
                                        </div>

                                        <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                                            {item.reason}
                                        </p>

                                        {item.matched_skills?.length > 0 && (
                                            <div className="mt-4">
                                                <p className="mb-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                                    Matching skills
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    {item.matched_skills.map((skill) => (
                                                        <span
                                                            key={skill}
                                                            className="rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                                                        >
                                                            {skill}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {item.missing_skills?.length > 0 && (
                                            <div className="mt-4">
                                                <p className="mb-2 text-xs font-semibold text-orange-700 dark:text-orange-300">
                                                    Skills to develop
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    {item.missing_skills.map((skill) => (
                                                        <span
                                                            key={skill}
                                                            className="rounded-full bg-orange-100 px-3 py-1 text-xs text-orange-800 dark:bg-orange-950/40 dark:text-orange-300"
                                                        >
                                                            {skill}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {item.qualification_considerations?.length > 0 && (
                                            <div className="mt-4">
                                                <p className="mb-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                                                    Qualification considerations
                                                </p>
                                                <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-400">
                                                    {item.qualification_considerations.map((point, i) => (
                                                        <li key={i}>{point}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {item.recommended_actions?.length > 0 && (
                                            <div className="mt-4">
                                                <p className="mb-2 text-xs font-semibold text-blue-700 dark:text-blue-300">
                                                    Recommended actions
                                                </p>
                                                <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-400">
                                                    {item.recommended_actions.map((action, i) => (
                                                        <li key={i}>{action}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>

                        {analysis.alternative_industries?.length > 0 && (
                            <section>
                                <h4 className="mb-3 text-lg font-bold text-slate-900 dark:text-white">
                                    Alternative Industries
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {analysis.alternative_industries.map((industry) => (
                                        <span
                                            key={industry}
                                            className="rounded-full border border-slate-300 px-3 py-2 text-xs text-slate-700 dark:border-slate-600 dark:text-slate-300"
                                        >
                                            {industry}
                                        </span>
                                    ))}
                                </div>
                            </section>
                        )}

                        {analysis.skill_development_priorities?.length > 0 && (
                            <section>
                                <h4 className="mb-3 text-lg font-bold text-slate-900 dark:text-white">
                                    Skill Development Priorities
                                </h4>
                                <ul className="list-disc space-y-2 pl-5 text-sm text-slate-600 dark:text-slate-300">
                                    {analysis.skill_development_priorities.map((skill, i) => (
                                        <li key={i}>{skill}</li>
                                    ))}
                                </ul>
                            </section>
                        )}

                        <section className="rounded-xl border border-blue-200 bg-blue-50 p-5 dark:border-blue-900 dark:bg-blue-950/30">
                            <h4 className="mb-2 text-lg font-bold text-slate-900 dark:text-white">
                                Career Guidance
                            </h4>
                            <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
                                {analysis.overall_guidance}
                            </p>
                        </section>

                        <p className="text-xs leading-6 text-slate-500 dark:text-slate-400">
                            Match percentages are AI-generated estimates based on
                            your assessment answers. They are not guarantees of
                            job eligibility or employment.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
