
import { useState } from 'react'
import api from '../services/api'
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
    const [career, setCareer] = useState('Software Developer')
    const [difficulty, setDifficulty] = useState('Advanced')
    const [questions, setQuestions] = useState<InterviewQuestion[]>([])
    const [currentIndex, setCurrentIndex] = useState(0)
    const [answer, setAnswer] = useState('')
    const [evaluation, setEvaluation] = useState<Evaluation | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [evaluated, setEvaluated] = useState<number[]>([])

    const currentQuestion = questions[currentIndex]

    const loadQuestions = async () => {
        try {
            setLoading(true)
            setError('')
            setQuestions([])
            setEvaluation(null)
            setAnswer('')
            setCurrentIndex(0)
            setEvaluated([])

            const response = await api.get('/interview/questions', {
                params: { career, difficulty },
            })

            setQuestions(response.data.questions)
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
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

        try {
            setLoading(true)
            setError('')

            const response = await api.post('/interview/evaluate', {
                career,
                question: currentQuestion.question,
                answer,
            })

            setEvaluation(response.data.evaluation)

            if (!evaluated.includes(currentIndex)) {
                setEvaluated((previous) => [...previous, currentIndex])
            }
        } catch (err: any) {
            setError(
                err.response?.data?.detail ||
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
        setEvaluation(null)
        setError('')
    }

    const resetInterview = () => {
        setQuestions([])
        setCurrentIndex(0)
        setAnswer('')
        setEvaluation(null)
        setEvaluated([])
        setError('')
    }

    return (
        <div className="space-y-7">

            <div>
                <div className="mb-3 flex items-center gap-2 text-blue-400">
                    <Brain size={22} />
                    <span className="text-sm font-semibold uppercase tracking-widest">
                        CareerMate Interview Lab
                    </span>
                </div>

                <h1 className="text-3xl font-bold text-white md:text-4xl">
                    Professional Mock Interview
                </h1>

                <p className="mt-2 text-slate-400">
                    Challenge your knowledge, practise real-world questions and
                    improve your interview performance.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">

                <div className="rounded-2xl border border-slate-800 bg-[#0d1729] p-5">
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                        Select Career
                    </label>

                    <select
                        value={career}
                        onChange={(e) => setCareer(e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-[#111e33] p-3 text-white outline-none focus:border-blue-500"
                    >
                        {careers.map((item) => (
                            <option key={item} value={item}>{item}</option>
                        ))}
                    </select>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-[#0d1729] p-5">
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                        Select Difficulty
                    </label>

                    <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-[#111e33] p-3 text-white outline-none focus:border-blue-500"
                    >
                        {difficulties.map((item) => (
                            <option key={item} value={item}>{item}</option>
                        ))}
                    </select>
                </div>

            </div>

            <button
                onClick={loadQuestions}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
            >
                {loading ? (
                    <Loader2 className="animate-spin" size={20} />
                ) : (
                    <Brain size={20} />
                )}
                Start Interview
            </button>

            {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                    {error}
                </div>
            )}

            {questions.length > 0 && currentQuestion && (
                <div className="space-y-5">

                    <div className="rounded-2xl border border-slate-800 bg-[#0d1729] p-5 md:p-7">

                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-sm font-semibold text-blue-400">
                                QUESTION {currentIndex + 1} OF {questions.length}
                            </span>

                            <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-semibold text-purple-300">
                                {currentQuestion.difficulty}
                            </span>
                        </div>

                        <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-800">
                            <div
                                className="h-full rounded-full bg-blue-500 transition-all"
                                style={{
                                    width: `${((currentIndex + 1) / questions.length) * 100}%`,
                                }}
                            />
                        </div>

                        <h2 className="text-xl font-semibold leading-relaxed text-white md:text-2xl">
                            {currentQuestion.question}
                        </h2>

                        <p className="mt-3 text-sm text-slate-400">
                            Explain your reasoning clearly. Include practical examples
                            and discuss trade-offs where appropriate.
                        </p>

                        <label className="mb-3 mt-7 block text-sm font-medium text-slate-300">
                            Your Answer
                        </label>

                        <textarea
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                            placeholder="Write your detailed interview answer here..."
                            rows={8}
                            className="w-full resize-y rounded-xl border border-slate-700 bg-[#080f1e] p-4 text-sm leading-7 text-white outline-none placeholder:text-slate-600 focus:border-blue-500"
                        />

                        <div className="mt-2 text-right text-xs text-slate-500">
                            {answer.trim() ? answer.trim().split(/\s+/).length : 0} words
                        </div>

                        <button
                            onClick={submitAnswer}
                            disabled={loading || !answer.trim()}
                            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={18} />
                            ) : (
                                <Send size={18} />
                            )}
                            Submit Answer for Evaluation
                        </button>

                    </div>

                    {evaluation && (
                        <div className="rounded-2xl border border-blue-500/30 bg-[#101d33] p-6">

                            <div className="flex items-center gap-2 text-blue-400">
                                <Trophy size={21} />
                                <h3 className="text-lg font-bold text-white">
                                    Your Evaluation
                                </h3>
                            </div>

                            <div className="mt-5 flex items-center gap-5">
                                <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full border-4 border-blue-500">
                                    <span className="text-3xl font-bold text-white">
                                        {evaluation.score}
                                    </span>
                                    <span className="text-xs text-slate-400">
                                        / {evaluation.maximum_score}
                                    </span>
                                </div>

                                <div>
                                    <p className="font-semibold text-white">
                                        Evaluation completed
                                    </p>
                                    <p className="mt-1 text-sm text-slate-400">
                                        Word count: {evaluation.word_count ?? 'N/A'}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 rounded-xl bg-[#0b1425] p-4">
                                <h4 className="mb-2 font-semibold text-white">
                                    Feedback
                                </h4>
                                <p className="text-sm leading-7 text-slate-300">
                                    {evaluation.feedback}
                                </p>
                            </div>

                            {evaluation.matched_keywords &&
                                evaluation.matched_keywords.length > 0 && (
                                    <div className="mt-4">
                                        <p className="mb-2 text-sm font-semibold text-slate-300">
                                            Recognized keywords
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {evaluation.matched_keywords.map((word) => (
                                                <span
                                                    key={word}
                                                    className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-300"
                                                >
                                                    {word}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                        </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                            onClick={() => changeQuestion(currentIndex - 1)}
                            disabled={currentIndex === 0 || loading}
                            className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-30"
                        >
                            <ChevronLeft size={18} />
                            Previous
                        </button>

                        <span className="text-xs text-slate-500">
                            {evaluated.length} / {questions.length} evaluated
                        </span>

                        <button
                            onClick={() => changeQuestion(currentIndex + 1)}
                            disabled={currentIndex === questions.length - 1 || loading}
                            className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-30"
                        >
                            Next
                            <ChevronRight size={18} />
                        </button>
                    </div>

                    {currentIndex === questions.length - 1 && (
                        <button
                            onClick={resetInterview}
                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm text-slate-300 hover:bg-slate-800"
                        >
                            <RotateCcw size={17} />
                            Finish and Start Again
                        </button>
                    )}

                    {evaluated.length === questions.length && (
                        <div className="flex items-center gap-2 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
                            <CheckCircle size={20} />
                            You have submitted answers to all questions!
                        </div>
                    )}

                </div>
            )}

        </div>
    )
}
