
import { useState } from 'react'
import type { Json } from '@supabase/supabase-js'
import api from '../services/api'
import { supabase } from '../services/supabase'
import { useAuth } from '../context/AuthContext'
import {
    Brain,
    ChevronLeft,
    ChevronRight,
    CheckCircle,
    Send,
    Trophy,
    Loader2,
    RotateCcw,
} from 'lucide-react'

type InterviewQuestion = {
    difficulty: string
    question: string
}

type Evaluation = {
    score: number
    maximum_score: number
    word_count?: number
    feedback: string
    matched_keywords?: string[]
}

type InterviewResponse = {
    question_index: number
    question: string
    answer: string
    evaluation: Evaluation
}

const careers = [
    'Software Developer',
    'Data Analyst',
    'Frontend Developer',
    'Backend Developer',
    'UI/UX Designer',
    'Cybersecurity Analyst',
]

const difficulties = [
    'Beginner',
    'Intermediate',
    'Advanced',
    'Expert',
    'HR & Behavioural',
]

export default function Interview() {
    const { user } = useAuth()

    const [career, setCareer] = useState('Software Developer')
    const [difficulty, setDifficulty] = useState('Advanced')
    const [questions, setQuestions] = useState<InterviewQuestion[]>([])
    const [currentIndex, setCurrentIndex] = useState(0)
    const [answer, setAnswer] = useState('')
    const [evaluation, setEvaluation] = useState<Evaluation | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [evaluated, setEvaluated] = useState<number[]>([])
    const [sessionId, setSessionId] = useState<string | null>(null)
    const [responses, setResponses] = useState<InterviewResponse[]>([])
    const [saved, setSaved] = useState(false)

    const currentQuestion = questions[currentIndex]

    const loadQuestions = async () => {
        if (!user) {
            setError('Please log in to start an interview.')
            return
        }

        try {
            setLoading(true)
            setError('')
            setQuestions([])
            setEvaluation(null)
            setAnswer('')
            setCurrentIndex(0)
            setEvaluated([])
            setSessionId(null)
            setResponses([])
            setSaved(false)

            const response = await api.get('/interview/questions', {
                params: { career, difficulty },
            })

            const generatedQuestions = response.data.questions

            if (!Array.isArray(generatedQuestions) || generatedQuestions.length === 0) {
                throw new Error('The backend did not return any interview questions.')
            }

            setQuestions(generatedQuestions)

            // Save the interview session and generated questions.
            const { data, error: saveError } = await supabase
                .from('interview_sessions')
                .insert({
                    user_id: user.id,
                    career,
                    difficulty,
                    questions: generatedQuestions as unknown as Json,
                    responses: [] as unknown as Json,
                })
                .select('id')
                .single()

            if (saveError) {
                console.error('Interview session save error:', saveError)
                setError(
                    `Questions loaded, but saving the interview failed: ${saveError.message}`
                )
                return
            }

            setSessionId(data.id)
            setSaved(true)
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                err.message ||
                'Unable to load questions. Please check your backend.'
            )
        } finally {
            setLoading(false)
        }
    }

    const submitAnswer = async () => {
        if (!answer.trim() || !currentQuestion) {
            setError('Please write your answer before submitting.')
            return
        }

        if (!sessionId) {
            setError('Your interview session was not saved. Please start a new interview.')
            return
        }

        if (!user) {
            setError('Please log in again to continue.')
            return
        }

        try {
            setLoading(true)
            setError('')

            const submittedAnswer = answer.trim()

            const response = await api.post('/interview/evaluate', {
                career,
                question: currentQuestion.question,
                answer: submittedAnswer,
            })

            const result: Evaluation = response.data.evaluation

            if (!result) {
                throw new Error('The backend did not return an evaluation.')
            }

            const newResponse: InterviewResponse = {
                question_index: currentIndex,
                question: currentQuestion.question,
                answer: submittedAnswer,
                evaluation: result,
            }

            // Replace an existing response for this question, if present.
            const updatedResponses = [
                ...responses.filter(
                    (item) => item.question_index !== currentIndex
                ),
                newResponse,
            ]

            // Save the answer and AI evaluation to Supabase.
            const { error: saveError } = await supabase
                .from('interview_sessions')
                .update({
                    responses: updatedResponses as unknown as Json,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', sessionId)
                .eq('user_id', user.id)

            setEvaluation(result)

            setEvaluated((previous) =>
                previous.includes(currentIndex)
                    ? previous
                    : [...previous, currentIndex]
            )

            setResponses(updatedResponses)

            if (saveError) {
                console.error('Interview evaluation save error:', saveError)
                setError(
                    `Evaluation completed, but saving failed: ${saveError.message}`
                )
            }
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
                err.message ||
                'Unable to evaluate your answer. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    const changeQuestion = (index: number) => {
        if (index < 0 || index >= questions.length) return

        setCurrentIndex(index)
        setAnswer('')

        const existingResponse = responses.find(
            (item) => item.question_index === index
        )

        setEvaluation(existingResponse?.evaluation ?? null)
        setAnswer(existingResponse?.answer ?? '')
        setError('')
    }

    const resetInterview = () => {
        setQuestions([])
        setCurrentIndex(0)
        setAnswer('')
        setEvaluation(null)
        setEvaluated([])
        setResponses([])
        setSessionId(null)
        setSaved(false)
        setError('')
    }

    return (
        <div className="space-y-7">

            {/* PAGE HEADER */}
            <div>
                <div className="mb-3 flex items-center gap-2 text-blue-600 dark:text-blue-400">
                    <Brain size={22} />
                    <span className="text-sm font-semibold uppercase tracking-widest">
                        CareerMate Interview Lab
                    </span>
                </div>

                <h1 className="text-3xl font-bold text-slate-900 dark:text-white md:text-4xl">
                    Professional Mock Interview
                </h1>

                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Challenge your knowledge, practise real-world questions and
                    improve your interview performance.
                </p>
            </div>

            {/* CAREER AND DIFFICULTY SELECTION */}
            <div className="grid gap-4 md:grid-cols-2">

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1729]">
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                        Select Career
                    </label>

                    <select
                        value={career}
                        onChange={(e) => setCareer(e.target.value)}
                        disabled={loading}
                        className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-[#111e33] dark:text-white"
                    >
                        {careers.map((item) => (
                            <option key={item} value={item}>{item}</option>
                        ))}
                    </select>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1729]">
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                        Select Difficulty
                    </label>

                    <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                        disabled={loading}
                        className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-[#111e33] dark:text-white"
                    >
                        {difficulties.map((item) => (
                            <option key={item} value={item}>{item}</option>
                        ))}
                    </select>
                </div>

            </div>

            {/* START INTERVIEW */}
            <button
                onClick={loadQuestions}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {loading ? (
                    <Loader2 className="animate-spin" size={20} />
                ) : (
                    <Brain size={20} />
                )}
                Start Interview
            </button>

            {/* ERROR MESSAGE */}
            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                    {error}
                </div>
            )}

            {/* SAVE STATUS */}
            {saved && sessionId && (
                <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-300">
                    <CheckCircle size={18} />
                    Interview session saved successfully.
                </div>
            )}

            {/* INTERVIEW QUESTIONS */}
            {questions.length > 0 && currentQuestion && (
                <div className="space-y-5">

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7 dark:border-slate-800 dark:bg-[#0d1729]">

                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                                QUESTION {currentIndex + 1} OF {questions.length}
                            </span>

                            <span className="rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700 dark:border-purple-500/30 dark:bg-purple-500/10 dark:text-purple-300">
                                {currentQuestion.difficulty}
                            </span>
                        </div>

                        <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                            <div
                                className="h-full rounded-full bg-blue-500 transition-all"
                                style={{
                                    width: `${((currentIndex + 1) / questions.length) * 100}%`,
                                }}
                            />
                        </div>

                        <h2 className="text-xl font-semibold leading-relaxed text-slate-900 dark:text-white md:text-2xl">
                            {currentQuestion.question}
                        </h2>

                        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                            Explain your reasoning clearly. Include practical examples
                            and discuss trade-offs where appropriate.
                        </p>

                        <label className="mb-3 mt-7 block text-sm font-medium text-slate-700 dark:text-slate-300">
                            Your Answer
                        </label>

                        <textarea
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                            placeholder="Write your detailed interview answer here..."
                            rows={8}
                            className="w-full resize-y rounded-xl border border-slate-300 bg-white p-4 text-sm leading-7 text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-[#080f1e] dark:text-white dark:placeholder:text-slate-500"
                        />

                        <div className="mt-2 text-right text-xs text-slate-500 dark:text-slate-400">
                            {answer.trim() ? answer.trim().split(/\s+/).length : 0} words
                        </div>

                        <button
                            onClick={submitAnswer}
                            disabled={loading || !answer.trim() || !sessionId}
                            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={18} />
                            ) : (
                                <Send size={18} />
                            )}
                            Submit Answer for Evaluation
                        </button>

                    </div>

                    {/* AI EVALUATION */}
                    {evaluation && (
                        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6 dark:border-blue-500/30 dark:bg-[#101d33]">

                            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                                <Trophy size={21} />
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                    Your Evaluation
                                </h3>
                            </div>

                            <div className="mt-5 flex items-center gap-5">
                                <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full border-4 border-blue-500">
                                    <span className="text-3xl font-bold text-slate-900 dark:text-white">
                                        {evaluation.score}
                                    </span>
                                    <span className="text-xs text-slate-600 dark:text-slate-400">
                                        / {evaluation.maximum_score}
                                    </span>
                                </div>

                                <div>
                                    <p className="font-semibold text-slate-900 dark:text-white">
                                        Evaluation completed
                                    </p>
                                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                                        Word count: {evaluation.word_count ?? 'N/A'}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 rounded-xl bg-white p-4 dark:bg-[#0b1425]">
                                <h4 className="mb-2 font-semibold text-slate-900 dark:text-white">
                                    Feedback
                                </h4>
                                <p className="text-sm leading-7 text-slate-700 dark:text-slate-300">
                                    {evaluation.feedback}
                                </p>
                            </div>

                            {evaluation.matched_keywords &&
                                evaluation.matched_keywords.length > 0 && (
                                    <div className="mt-4">
                                        <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                                            Recognized keywords
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {evaluation.matched_keywords.map((word) => (
                                                <span
                                                    key={word}
                                                    className="rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-800 dark:bg-blue-500/10 dark:text-blue-300"
                                                >
                                                    {word}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                        </div>
                    )}

                    {/* QUESTION NAVIGATION */}
                    <div className="flex flex-wrap items-center justify-between gap-3">

                        <button
                            onClick={() => changeQuestion(currentIndex - 1)}
                            disabled={currentIndex === 0 || loading}
                            className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            <ChevronLeft size={18} />
                            Previous
                        </button>

                        <span className="text-xs text-slate-500 dark:text-slate-400">
                            {evaluated.length} / {questions.length} evaluated
                        </span>

                        <button
                            onClick={() => changeQuestion(currentIndex + 1)}
                            disabled={currentIndex === questions.length - 1 || loading}
                            className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            Next
                            <ChevronRight size={18} />
                        </button>

                    </div>

                    {/* RESET INTERVIEW */}
                    {currentIndex === questions.length - 1 && (
                        <button
                            onClick={resetInterview}
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            <RotateCcw size={17} />
                            Finish and Start Again
                        </button>
                    )}

                    {/* COMPLETION MESSAGE */}
                    {evaluated.length === questions.length && (
                        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-300">
                            <CheckCircle size={20} />
                            You have submitted answers to all questions!
                        </div>
                    )}

                </div>
            )}

        </div>
    )
}
