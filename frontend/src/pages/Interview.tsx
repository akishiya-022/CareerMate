
import { useState } from 'react'
import type { FormEvent } from 'react'
import api from '../services/api'
import { supabase } from '../services/supabase'
import { useAuth } from '../context/AuthContext'
import {
    Brain,
    Send,
    Trophy,
    Loader2,
    RotateCcw,
    CheckCircle,
    MessageCircle,
    User,
    Bot,
    Sparkles,
    Target,
    Lightbulb,
} from 'lucide-react'

// Local JSON type for Supabase data.
type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

type Message = {
    role: 'assistant' | 'user'
    content: string
}

type Evaluation = {
    score: number
    feedback: string
    strengths?: string[]
    improvements?: string[]
}

type FinalReport = {
    overall_score?: number
    summary?: string
    strengths?: string[]
    improvements?: string[]
    recommendations?: string[]
}

type EvaluationRecord = {
    question_number: number
    answer: string
    evaluation: Evaluation
}

// Complete IT career collection
const careerGroups = [
    {
        category: 'Software Development',
        roles: [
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
    },
    {
        category: 'Data and Artificial Intelligence',
        roles: [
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
    },
    {
        category: 'Cloud and DevOps',
        roles: [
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
    },
    {
        category: 'Cybersecurity and Networking',
        roles: [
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
    },
    {
        category: 'Testing and Quality Assurance',
        roles: [
            'QA Engineer',
            'Manual Tester',
            'Automation Tester',
            'Selenium Tester',
            'Software Test Engineer',
            'Performance Tester',
            'API Tester',
            'Mobile Application Tester',
        ],
    },
    {
        category: 'UI/UX and Creative Technology',
        roles: [
            'UI/UX Designer',
            'UI Designer',
            'UX Designer',
            'Product Designer',
            'Web Designer',
            'Graphic Designer',
            'UX Researcher',
            'Frontend UI Developer',
        ],
    },
    {
        category: 'IT Business and Management',
        roles: [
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
    },
    {
        category: 'Emerging Technologies',
        roles: [
            'Blockchain Developer',
            'Web3 Developer',
            'AR/VR Developer',
            'IoT Engineer',
            'Robotics Engineer',
            'Embedded Systems Engineer',
            'Game Developer',
            'Quantum Computing Engineer',
        ],
    },
]

const difficulties = [
    'Beginner',
    'Intermediate',
    'Advanced',
    'Expert',
    'HR & Behavioural',
]

const experiences = [
    'Fresher',
    '0-1 years',
    '1-3 years',
    '3-5 years',
    '5+ years',
]

const MAX_QUESTIONS = 5

export default function Interview() {
    const { user } = useAuth()

    const [career, setCareer] = useState('Software Developer')
    const [difficulty, setDifficulty] = useState('Beginner')
    const [experience, setExperience] = useState('Fresher')

    const [messages, setMessages] = useState<Message[]>([])
    const [answer, setAnswer] = useState('')
    const [questionNumber, setQuestionNumber] = useState(1)

    const [evaluations, setEvaluations] = useState<EvaluationRecord[]>([])
    const [finalReport, setFinalReport] = useState<FinalReport | null>(null)

    const [sessionId, setSessionId] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)
    const [started, setStarted] = useState(false)
    const [completed, setCompleted] = useState(false)
    const [error, setError] = useState('')

    const persistSession = async (
        updatedMessages: Message[],
        updatedEvaluations: EvaluationRecord[],
        report: FinalReport | null = finalReport
    ) => {
        if (!sessionId || !user) return

        const { error: saveError } = await supabase
            .from('interview_sessions')
            .update({
                responses: {
                    experience,
                    messages: updatedMessages,
                    evaluations: updatedEvaluations,
                    final_report: report,
                } as unknown as Json,
                updated_at: new Date().toISOString(),
            })
            .eq('id', sessionId)
            .eq('user_id', user.id)

        if (saveError) {
            console.error('Interview save error:', saveError)
            setError(
                'Your AI response was received, but saving the latest conversation failed: ' +
                saveError.message
            )
        }
    }

    const startInterview = async () => {
        if (!user) {
            setError('Please log in to start your interview.')
            return
        }

        try {
            setLoading(true)
            setError('')
            setMessages([])
            setEvaluations([])
            setFinalReport(null)
            setSessionId(null)
            setCompleted(false)
            setStarted(false)
            setQuestionNumber(1)
            setAnswer('')

            const response = await api.post(
                '/interview/conversation/start',
                {
                    career,
                    difficulty,
                    experience,
                }
            )

            const firstMessage = response.data.interviewer_message

            if (!firstMessage) {
                throw new Error('The AI interviewer did not return a question.')
            }

            const initialMessages: Message[] = [
                {
                    role: 'assistant',
                    content: firstMessage,
                },
            ]

            const { data, error: saveError } = await supabase
                .from('interview_sessions')
                .insert({
                    user_id: user.id,
                    career,
                    difficulty,
                    questions: initialMessages as unknown as Json,
                    responses: {
                        experience,
                        messages: initialMessages,
                        evaluations: [],
                        final_report: null,
                    } as unknown as Json,
                })
                .select('id')
                .single()

            if (saveError) {
                throw new Error(
                    'The interview started, but the session could not be saved: ' +
                    saveError.message
                )
            }

            setSessionId(data.id)
            setMessages(initialMessages)
            setStarted(true)
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : 'Unable to start your interview. Please try again.'

            setError(message)
        } finally {
            setLoading(false)
        }
    }

    const submitAnswer = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        if (!answer.trim()) {
            setError('Please enter your answer first.')
            return
        }

        if (!sessionId || !user) {
            setError('Your interview session is unavailable. Please restart.')
            return
        }

        const submittedAnswer = answer.trim()

        try {
            setLoading(true)
            setError('')

            const response = await api.post(
                '/interview/conversation/continue',
                {
                    career,
                    difficulty,
                    experience,
                    answer: submittedAnswer,
                    history: messages,
                    question_number: questionNumber,
                    max_questions: MAX_QUESTIONS,
                }
            )

            const result = response.data

            const evaluation: Evaluation | null = result.evaluation ?? null
            const isCompleted = Boolean(result.completed)

            const newEvaluation: EvaluationRecord | null = evaluation
                ? {
                    question_number: questionNumber,
                    answer: submittedAnswer,
                    evaluation,
                }
                : null

            const updatedEvaluations = newEvaluation
                ? [...evaluations, newEvaluation]
                : evaluations

            const updatedMessages: Message[] = [
                ...messages,
                {
                    role: 'user',
                    content: submittedAnswer,
                },
            ]

            if (result.interviewer_message) {
                updatedMessages.push({
                    role: 'assistant',
                    content: result.interviewer_message,
                })
            }

            const report: FinalReport | null =
                result.final_report ?? null

            await persistSession(
                updatedMessages,
                updatedEvaluations,
                report
            )

            setMessages(updatedMessages)
            setEvaluations(updatedEvaluations)
            setAnswer('')

            if (isCompleted) {
                setCompleted(true)
                setFinalReport(report)
            } else {
                setQuestionNumber(
                    typeof result.question_number === 'number'
                        ? result.question_number
                        : questionNumber + 1
                )
            }
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : 'Unable to submit your answer. Please try again.'

            setError(message)
        } finally {
            setLoading(false)
        }
    }

    const resetInterview = () => {
        setMessages([])
        setAnswer('')
        setEvaluations([])
        setFinalReport(null)
        setSessionId(null)
        setQuestionNumber(1)
        setStarted(false)
        setCompleted(false)
        setError('')
    }

    return (
        <div className="mx-auto max-w-5xl space-y-7">

            {/* HEADER */}
            <div>
                <div className="mb-3 flex items-center gap-2 text-blue-600 dark:text-blue-400">
                    <Brain size={23} />
                    <span className="text-sm font-semibold uppercase tracking-widest">
                        CareerMate Interview Studio
                    </span>
                </div>

                <h1 className="text-3xl font-bold text-slate-900 dark:text-white md:text-4xl">
                    Conversational AI Interview
                </h1>

                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Experience a realistic interview with an AI interviewer.
                    Answer questions, receive feedback and improve your skills.
                </p>
            </div>

            {/* INTERVIEW CONFIGURATION */}
            {!started && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1729]">

                    <div className="mb-6 flex items-center gap-3">
                        <div className="rounded-xl bg-blue-100 p-3 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                            <Sparkles size={23} />
                        </div>

                        <div>
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                Set Up Your Interview
                            </h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                Customize your interview experience.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">

                        {/* CAREER SELECTOR */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Select IT Career
                            </label>

                            <select
                                value={career}
                                onChange={(e) => setCareer(e.target.value)}
                                disabled={loading}
                                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-[#111e33] dark:text-white"
                            >
                                {careerGroups.map((group) => (
                                    <optgroup
                                        key={group.category}
                                        label={group.category}
                                    >
                                        {group.roles.map((role) => (
                                            <option key={role} value={role}>
                                                {role}
                                            </option>
                                        ))}
                                    </optgroup>
                                ))}
                            </select>

                            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                Explore careers across software, AI, cloud,
                                cybersecurity, testing and more.
                            </p>
                        </div>

                        {/* DIFFICULTY */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Interview Difficulty
                            </label>

                            <select
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value)}
                                disabled={loading}
                                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-[#111e33] dark:text-white"
                            >
                                {difficulties.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* EXPERIENCE */}
                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Your Experience
                            </label>

                            <select
                                value={experience}
                                onChange={(e) => setExperience(e.target.value)}
                                disabled={loading}
                                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-[#111e33] dark:text-white"
                            >
                                {experiences.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="mt-6 rounded-xl bg-blue-50 p-4 dark:bg-blue-500/10">
                        <div className="flex gap-3">
                            <MessageCircle
                                className="shrink-0 text-blue-600 dark:text-blue-400"
                                size={21}
                            />
                            <p className="text-sm leading-6 text-blue-800 dark:text-blue-300">
                                Your AI interviewer will ask up to five questions.
                                After each answer, you'll receive personalized
                                feedback and a relevant follow-up question.
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={startInterview}
                        disabled={loading}
                        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? (
                            <Loader2 className="animate-spin" size={20} />
                        ) : (
                            <Brain size={20} />
                        )}
                        Start AI Interview
                    </button>
                </div>
            )}

            {/* ERROR MESSAGE */}
            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                    {error}
                </div>
            )}

            {/* ACTIVE INTERVIEW */}
            {started && (
                <div className="space-y-5">

                    {/* PROGRESS */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1729]">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <p className="font-semibold text-slate-900 dark:text-white">
                                    {career}
                                </p>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    {difficulty} · {experience}
                                </p>
                            </div>

                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                                {completed
                                    ? 'Interview completed'
                                    : `Question ${Math.min(questionNumber, MAX_QUESTIONS)} of ${MAX_QUESTIONS}`}
                            </span>
                        </div>

                        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                            <div
                                className="h-full rounded-full bg-blue-500 transition-all"
                                style={{
                                    width: `${completed ? 100 : ((questionNumber - 1) / MAX_QUESTIONS) * 100}%`,
                                }}
                            />
                        </div>
                    </div>

                    {/* CHAT */}
                    <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-6 dark:border-slate-800 dark:bg-[#0d1729]">

                        <div className="flex items-center gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
                            <div className="rounded-full bg-blue-100 p-2 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                                <Bot size={20} />
                            </div>

                            <div>
                                <p className="font-semibold text-slate-900 dark:text-white">
                                    CareerMate AI Interviewer
                                </p>
                                <p className="text-xs text-green-600 dark:text-green-400">
                                    Your interview assistant
                                </p>
                            </div>
                        </div>

                        <div className="space-y-5">
                            {messages.map((message, index) => (
                                <div
                                    key={`${message.role}-${index}`}
                                    className={`flex gap-3 ${message.role === 'user'
                                        ? 'flex-row-reverse'
                                        : ''
                                        }`}
                                >
                                    <div
                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${message.role === 'assistant'
                                            ? 'bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'
                                            : 'bg-purple-100 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400'
                                            }`}
                                    >
                                        {message.role === 'assistant'
                                            ? <Bot size={19} />
                                            : <User size={19} />}
                                    </div>

                                    <div
                                        className={`max-w-[85%] rounded-2xl px-4 py-3 ${message.role === 'assistant'
                                            ? 'rounded-tl-sm bg-slate-100 text-slate-800 dark:bg-[#17243a] dark:text-slate-200'
                                            : 'rounded-tr-sm bg-blue-600 text-white'
                                            }`}
                                    >
                                        <p className="whitespace-pre-wrap text-sm leading-7">
                                            {message.content}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* LATEST EVALUATION */}
                        {evaluations.length > 0 && (
                            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5 dark:border-blue-500/30 dark:bg-blue-500/10">

                                <div className="flex items-center gap-2">
                                    <Trophy
                                        className="text-blue-600 dark:text-blue-400"
                                        size={21}
                                    />
                                    <h3 className="font-bold text-slate-900 dark:text-white">
                                        AI Answer Evaluation
                                    </h3>
                                </div>

                                {(() => {
                                    const latest = evaluations[evaluations.length - 1]

                                    return (
                                        <div className="mt-4 space-y-4">
                                            <div className="flex items-center gap-4">
                                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-blue-500 bg-white text-2xl font-bold text-slate-900 dark:bg-[#0d1729] dark:text-white">
                                                    {latest.evaluation.score}/10
                                                </div>

                                                <div>
                                                    <p className="font-semibold text-slate-900 dark:text-white">
                                                        Question {latest.question_number} evaluated
                                                    </p>
                                                    <p className="text-sm text-slate-600 dark:text-slate-400">
                                                        Keep improving with each answer.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="rounded-xl bg-white p-4 dark:bg-[#0d1729]">
                                                <p className="mb-2 font-semibold text-slate-900 dark:text-white">
                                                    Feedback
                                                </p>
                                                <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
                                                    {latest.evaluation.feedback}
                                                </p>
                                            </div>

                                            {latest.evaluation.strengths &&
                                                latest.evaluation.strengths.length > 0 && (
                                                    <div>
                                                        <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-700 dark:text-green-400">
                                                            <CheckCircle size={17} />
                                                            Strengths
                                                        </p>
                                                        <ul className="list-inside list-disc space-y-1 text-sm text-slate-700 dark:text-slate-300">
                                                            {latest.evaluation.strengths.map((item, i) => (
                                                                <li key={i}>{item}</li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}

                                            {latest.evaluation.improvements &&
                                                latest.evaluation.improvements.length > 0 && (
                                                    <div>
                                                        <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-orange-700 dark:text-orange-400">
                                                            <Lightbulb size={17} />
                                                            Areas to Improve
                                                        </p>
                                                        <ul className="list-inside list-disc space-y-1 text-sm text-slate-700 dark:text-slate-300">
                                                            {latest.evaluation.improvements.map((item, i) => (
                                                                <li key={i}>{item}</li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                        </div>
                                    )
                                })()}
                            </div>
                        )}

                        {/* LOADING INDICATOR */}
                        {loading && (
                            <div className="flex items-center gap-3 rounded-xl bg-slate-100 p-4 dark:bg-[#17243a]">
                                <Loader2
                                    className="animate-spin text-blue-600 dark:text-blue-400"
                                    size={20}
                                />
                                <p className="text-sm text-slate-600 dark:text-slate-300">
                                    Your AI interviewer is thinking...
                                </p>
                            </div>
                        )}

                        {/* ANSWER INPUT */}
                        {!completed && (
                            <form
                                onSubmit={submitAnswer}
                                className="border-t border-slate-200 pt-5 dark:border-slate-800"
                            >
                                <label className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">
                                    Your Answer
                                </label>

                                <textarea
                                    value={answer}
                                    onChange={(e) => setAnswer(e.target.value)}
                                    placeholder="Type your answer here..."
                                    rows={5}
                                    maxLength={4000}
                                    disabled={loading}
                                    className="w-full resize-y rounded-xl border border-slate-300 bg-white p-4 text-sm leading-7 text-slate-900 outline-none focus:border-blue-500 disabled:opacity-60 dark:border-slate-700 dark:bg-[#080f1e] dark:text-white"
                                />

                                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                        {answer.length}/4000 characters
                                    </span>

                                    <button
                                        type="submit"
                                        disabled={loading || !answer.trim()}
                                        className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {loading ? (
                                            <Loader2 className="animate-spin" size={18} />
                                        ) : (
                                            <Send size={18} />
                                        )}
                                        Submit Answer
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>

                    {/* FINAL REPORT */}
                    {completed && (
                        <div className="space-y-5 rounded-2xl border border-green-200 bg-green-50 p-6 dark:border-green-500/30 dark:bg-[#10251f]">

                            <div className="text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400">
                                    <Trophy size={32} />
                                </div>

                                <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
                                    Interview Completed!
                                </h2>

                                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                                    Here's your AI-generated performance report.
                                </p>
                            </div>

                            {finalReport && (
                                <>
                                    <div className="rounded-xl bg-white p-5 text-center dark:bg-[#0d1729]">
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            Overall Performance
                                        </p>
                                        <p className="mt-2 text-4xl font-bold text-green-600 dark:text-green-400">
                                            {finalReport.overall_score ?? 'N/A'}
                                            <span className="text-lg">/10</span>
                                        </p>
                                    </div>

                                    {finalReport.summary && (
                                        <div className="rounded-xl bg-white p-5 dark:bg-[#0d1729]">
                                            <h3 className="mb-2 font-bold text-slate-900 dark:text-white">
                                                Performance Summary
                                            </h3>
                                            <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
                                                {finalReport.summary}
                                            </p>
                                        </div>
                                    )}

                                    {[
                                        {
                                            title: 'Your Strengths',
                                            icon: <CheckCircle size={18} />,
                                            items: finalReport.strengths,
                                        },
                                        {
                                            title: 'Areas to Improve',
                                            icon: <Target size={18} />,
                                            items: finalReport.improvements,
                                        },
                                        {
                                            title: 'Recommendations',
                                            icon: <Lightbulb size={18} />,
                                            items: finalReport.recommendations,
                                        },
                                    ].map((section) => (
                                        section.items && section.items.length > 0 && (
                                            <div
                                                key={section.title}
                                                className="rounded-xl bg-white p-5 dark:bg-[#0d1729]"
                                            >
                                                <h3 className="mb-3 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                                                    {section.icon}
                                                    {section.title}
                                                </h3>

                                                <ul className="list-inside list-disc space-y-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                                                    {section.items.map((item, i) => (
                                                        <li key={i}>{item}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )
                                    ))}
                                </>
                            )}

                            <div className="rounded-xl bg-white p-4 dark:bg-[#0d1729]">
                                <p className="text-center text-sm text-slate-700 dark:text-slate-300">
                                    You completed {evaluations.length} evaluated answers.
                                    Keep practising to improve your interview skills!
                                </p>
                            </div>
                        </div>
                    )}

                    {/* RESTART */}
                    <button
                        onClick={resetInterview}
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        <RotateCcw size={18} />
                        {completed ? 'Start Another Interview' : 'End Interview'}
                    </button>

                </div>
            )}
        </div>
    )
}
