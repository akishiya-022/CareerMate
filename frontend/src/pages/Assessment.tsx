
import { useState } from 'react'
import api from '../services/api'

const questions = [
    'Which subjects or activities do you enjoy most?',
    'Do you prefer solving problems, creating things, or helping people?',
    'What kind of work environment interests you?',
    'What are your strongest skills?',
    'What is your long-term career goal?',
]

type Recommendation = {
    career: string
    score: number
    description: string
    matched_interests: string[]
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
            <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-blue-400">
                {eyebrow}
            </p>
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
                {title}
            </h2>
            <p className="mt-2 text-sm text-slate-400">{description}</p>
        </div>
    )
}

export default function Assessment() {
    const [answers, setAnswers] = useState<Record<number, string>>({})
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')
    const [recommendations, setRecommendations] =
        useState<Recommendation[]>([])

    const answeredCount = questions.filter(
        (_, index) => answers[index]?.trim()
    ).length

    async function handleSubmit() {
        setLoading(true)
        setMessage('')
        setError('')
        setRecommendations([])

        try {
            const response = await api.post('/assessment', {
                answers: questions.map((_, index) =>
                    answers[index]?.trim() || ''
                ),
            })

            const careerAnalysis = response.data.career_analysis

            setRecommendations(careerAnalysis.recommendations || [])
            setMessage(careerAnalysis.message)
        } catch {
            setError(
                'Unable to submit assessment. Please check that your backend is running.'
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

            <div className="panel mx-auto max-w-3xl p-6 md:p-8">
                <div className="mb-6 flex items-center justify-between">
                    <span className="text-sm text-slate-400">
                        Your assessment
                    </span>
                    <span className="text-xs text-blue-300">
                        {answeredCount}/5 answered
                    </span>
                </div>

                {questions.map((question, index) => (
                    <div key={question} className="mb-7">
                        <label className="mb-3 block text-sm font-semibold">
                            {index + 1}. {question}
                        </label>

                        <textarea
                            value={answers[index] || ''}
                            onChange={(e) => {
                                setAnswers((old) => ({
                                    ...old,
                                    [index]: e.target.value,
                                }))
                                setMessage('')
                                setError('')
                                setRecommendations([])
                            }}
                            rows={2}
                            placeholder="Write your answer..."
                            className="w-full rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm outline-none focus:border-blue-500"
                        />
                    </div>
                ))}

                <button
                    onClick={handleSubmit}
                    disabled={answeredCount !== 5 || loading}
                    className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
                >
                    {loading ? 'Analyzing your answers...' : 'Submit assessment'}
                </button>

                {message && (
                    <p className="mt-5 text-sm text-emerald-400">
                        {message}
                    </p>
                )}

                {error && (
                    <p className="mt-4 text-sm text-red-400">
                        {error}
                    </p>
                )}

                {recommendations.length > 0 && (
                    <div className="mt-8 border-t border-slate-700 pt-7">
                        <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-blue-400">
                            YOUR CAREER MATCHES
                        </p>

                        <h3 className="mb-6 text-2xl font-bold">
                            Recommended Career Paths
                        </h3>

                        <div className="space-y-4">
                            {recommendations.map((item, index) => (
                                <div
                                    key={item.career}
                                    className="rounded-xl border border-slate-700 bg-slate-900/70 p-5"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <h4 className="text-lg font-bold">
                                            {index + 1}. {item.career}
                                        </h4>

                                        <span className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">
                                            {item.score} matches
                                        </span>
                                    </div>

                                    <p className="mt-3 text-sm leading-6 text-slate-400">
                                        {item.description}
                                    </p>

                                    {item.matched_interests.length > 0 && (
                                        <div className="mt-4">
                                            <p className="mb-2 text-xs text-slate-500">
                                                Matching interests and skills
                                            </p>

                                            <div className="flex flex-wrap gap-2">
                                                {item.matched_interests.map(
                                                    (interest) => (
                                                        <span
                                                            key={interest}
                                                            className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs text-blue-300"
                                                        >
                                                            {interest}
                                                        </span>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        <p className="mt-5 text-xs leading-6 text-slate-500">
                            These recommendations are based on keyword matches
                            in your answers. They are starting points for
                            exploring careers, not a final career decision.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
