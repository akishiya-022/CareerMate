
import { useEffect, useState } from 'react'
import {
    Map, Target, CheckCircle2, Circle, BookOpen, TrendingUp,
    Loader2, AlertCircle, Clock, Play, Square,
} from 'lucide-react'
import api from '../services/api'
import { supabase } from '../services/supabase'
import { useAuth } from '../context/AuthContext'

type RoadmapStep = {
    step: number
    skill: string
    status: string
    description: string
}

type LearningPlan = {
    career: string
    current_match_percentage: number
    total_steps: number
    roadmap: RoadmapStep[]
}

type SavedProgress = {
    completed_steps?: number[]
    total_learning_seconds?: number
    active_session_started_at?: string | null
}

const CAREER_CATEGORIES: Record<string, string[]> = {
    'Software Development': [
        'Software Developer', 'Frontend Developer', 'Backend Developer',
        'Full Stack Developer', 'Java Developer', 'Python Developer',
        'JavaScript Developer', 'C++ Developer', 'C# Developer',
        'PHP Developer', 'Mobile App Developer', 'Android Developer', 'iOS Developer',
    ],
    'Data and Artificial Intelligence': [
        'Data Analyst', 'Data Scientist', 'Data Engineer',
        'Machine Learning Engineer', 'AI Engineer', 'Deep Learning Engineer',
        'Business Intelligence Developer', 'Business Analyst', 'Big Data Engineer',
        'NLP Engineer', 'Computer Vision Engineer',
    ],
    'Cloud and DevOps': [
        'Cloud Engineer', 'Cloud Architect', 'AWS Engineer', 'Azure Engineer',
        'Google Cloud Engineer', 'DevOps Engineer', 'Site Reliability Engineer',
        'Platform Engineer', 'Kubernetes Engineer', 'Infrastructure Engineer',
    ],
    'Cybersecurity and Networking': [
        'Cybersecurity Analyst', 'Security Engineer', 'Penetration Tester',
        'Ethical Hacker', 'Security Architect', 'Network Engineer',
        'Network Administrator', 'SOC Analyst', 'Cloud Security Engineer',
        'Information Security Analyst',
    ],
    'Testing and Quality Assurance': [
        'QA Engineer', 'Manual Tester', 'Automation Tester', 'Selenium Tester',
        'Software Test Engineer', 'Performance Tester', 'API Tester',
        'Mobile Application Tester',
    ],
    'UI/UX and Creative Technology': [
        'UI/UX Designer', 'UI Designer', 'UX Designer', 'Product Designer',
        'Web Designer', 'Graphic Designer', 'UX Researcher', 'Frontend UI Developer',
    ],
    'IT Business and Management': [
        'IT Project Manager', 'Product Manager', 'Scrum Master',
        'IT Business Analyst', 'IT Consultant', 'Technical Support Engineer',
        'System Administrator', 'Database Administrator', 'Solutions Architect',
    ],
    'Emerging Technologies': [
        'Blockchain Developer', 'Web3 Developer', 'AR/VR Developer',
        'IoT Engineer', 'Robotics Engineer', 'Embedded Systems Engineer',
        'Game Developer', 'Quantum Computing Engineer',
    ],
}

const LOCAL_CAREERS = Object.values(CAREER_CATEGORIES).flat()

function formatTime(seconds: number) {
    const safe = Math.max(0, Math.floor(seconds))
    const hours = Math.floor(safe / 3600)
    const minutes = Math.floor((safe % 3600) / 60)
    const secs = safe % 60

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export default function Roadmap() {
    const { user } = useAuth()

    const [careers, setCareers] = useState<string[]>(LOCAL_CAREERS)
    const [career, setCareer] = useState('Data Analyst')
    const [skills, setSkills] = useState('')
    const [plan, setPlan] = useState<LearningPlan | null>(null)
    const [completedSteps, setCompletedSteps] = useState<number[]>([])
    const [roadmapId, setRoadmapId] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)
    const [savingProgress, setSavingProgress] = useState(false)
    const [timerSaving, setTimerSaving] = useState(false)
    const [error, setError] = useState('')
    const [careersLoading, setCareersLoading] = useState(true)

    const [totalLearningSeconds, setTotalLearningSeconds] = useState(0)
    const [activeSessionStartedAt, setActiveSessionStartedAt] = useState<string | null>(null)
    const [elapsedSeconds, setElapsedSeconds] = useState(0)

    // Load available careers.
    useEffect(() => {
        let active = true

        api.get('/careers')
            .then((response) => {
                if (!active) return

                const backendCareers = Array.isArray(response.data?.careers)
                    ? response.data.careers.filter(
                        (item: unknown): item is string => typeof item === 'string'
                    )
                    : []

                setCareers(Array.from(new Set([...LOCAL_CAREERS, ...backendCareers])))
            })
            .catch((err) => {
                console.error('Career loading error:', err)
            })
            .finally(() => {
                if (active) setCareersLoading(false)
            })

        return () => {
            active = false
        }
    }, [])

    // Restore the most recently saved roadmap and any running timer.
    useEffect(() => {
        if (!user) return

        // Fix: safely store the authenticated user's ID.
        const userId = user.id

        let active = true

        async function loadSavedRoadmap() {
            const { data, error: loadError } = await supabase
                .from('learning_roadmaps')
                .select('id, career_title, roadmap_data, progress')
                .eq('user_id', userId)
                .order('updated_at', { ascending: false })
                .limit(1)
                .maybeSingle()

            if (!active) return

            if (loadError) {
                console.error('Saved roadmap loading error:', loadError)
                return
            }

            if (!data) return

            const savedPlan = data.roadmap_data as LearningPlan | null
            if (!savedPlan) return

            const savedProgress = (data.progress || {}) as SavedProgress

            setPlan(savedPlan)
            setCareer(data.career_title || savedPlan.career || 'Data Analyst')
            setRoadmapId(data.id)
            setCompletedSteps(savedProgress.completed_steps || [])
            setTotalLearningSeconds(Number(savedProgress.total_learning_seconds) || 0)
            setActiveSessionStartedAt(savedProgress.active_session_started_at || null)
        }

        loadSavedRoadmap()

        return () => {
            active = false
        }
    }, [user?.id])

    // Keep the visible timer moving while a session is active.
    useEffect(() => {
        if (!activeSessionStartedAt) {
            setElapsedSeconds(0)
            return
        }

        const update = () => {
            const start = new Date(activeSessionStartedAt).getTime()

            if (Number.isFinite(start)) {
                setElapsedSeconds(
                    Math.max(0, Math.floor((Date.now() - start) / 1000))
                )
            }
        }

        update()

        const interval = window.setInterval(update, 1000)

        return () => window.clearInterval(interval)
    }, [activeSessionStartedAt])

    async function generateRoadmap() {
        if (!user) {
            setError('Please log in to generate and save your roadmap.')
            return
        }

        if (!career) {
            setError('Please select a target career.')
            return
        }

        setLoading(true)
        setError('')
        setPlan(null)
        setCompletedSteps([])
        setRoadmapId(null)
        setTotalLearningSeconds(0)
        setActiveSessionStartedAt(null)

        try {
            const currentSkills = skills
                .split(',')
                .map(s => s.trim())
                .filter(Boolean)

            const response = await api.post('/roadmap', {
                career,
                skills: currentSkills,
            })

            const learningPlan = response.data as LearningPlan

            if (
                !learningPlan ||
                typeof learningPlan !== 'object' ||
                !Array.isArray(learningPlan.roadmap) ||
                typeof learningPlan.career !== 'string' ||
                typeof learningPlan.total_steps !== 'number'
            ) {
                throw new Error(
                    'The backend did not return a valid learning roadmap. Please check whether this career is supported.'
                )
            }

            const { data, error: saveError } = await supabase
                .from('learning_roadmaps')
                .insert({
                    user_id: user.id,
                    career_title: learningPlan.career,
                    roadmap_data: learningPlan,
                    progress: {
                        completed_steps: [],
                        total_learning_seconds: 0,
                        active_session_started_at: null,
                    },
                })
                .select('id')
                .single()

            if (saveError) throw saveError

            setPlan(learningPlan)
            setRoadmapId(data.id)
        } catch (err: any) {
            console.error('Roadmap generation error:', err)

            setError(
                err.response?.data?.detail ||
                err.message ||
                'Unable to generate your learning roadmap.'
            )
        } finally {
            setLoading(false)
        }
    }

    async function toggleStep(step: number) {
        if (!roadmapId || savingProgress || !user) return

        const updatedSteps = completedSteps.includes(step)
            ? completedSteps.filter(item => item !== step)
            : [...completedSteps, step]

        setSavingProgress(true)
        setError('')

        try {
            const { error: updateError } = await supabase
                .from('learning_roadmaps')
                .update({
                    progress: {
                        completed_steps: updatedSteps,
                        total_learning_seconds: totalLearningSeconds,
                        active_session_started_at: activeSessionStartedAt,
                    },
                    updated_at: new Date().toISOString(),
                })
                .eq('id', roadmapId)
                .eq('user_id', user.id)

            if (updateError) throw updateError

            setCompletedSteps(updatedSteps)
        } catch (err: any) {
            console.error('Progress update error:', err)

            setError(
                `Unable to save your progress: ${err.message || 'Please try again.'}`
            )
        } finally {
            setSavingProgress(false)
        }
    }

    async function startLearning() {
        if (!roadmapId || !user || timerSaving || activeSessionStartedAt) return

        setTimerSaving(true)
        setError('')

        const startedAt = new Date().toISOString()

        try {
            const { error: updateError } = await supabase
                .from('learning_roadmaps')
                .update({
                    progress: {
                        completed_steps: completedSteps,
                        total_learning_seconds: totalLearningSeconds,
                        active_session_started_at: startedAt,
                    },
                    updated_at: new Date().toISOString(),
                })
                .eq('id', roadmapId)
                .eq('user_id', user.id)

            if (updateError) throw updateError

            setActiveSessionStartedAt(startedAt)
        } catch (err: any) {
            console.error('Timer start error:', err)

            setError(
                `Unable to start the timer: ${err.message || 'Please try again.'}`
            )
        } finally {
            setTimerSaving(false)
        }
    }

    async function stopLearning() {
        if (!roadmapId || !user || timerSaving || !activeSessionStartedAt) return

        setTimerSaving(true)
        setError('')

        const startedAt = new Date(activeSessionStartedAt).getTime()

        const sessionSeconds = Number.isFinite(startedAt)
            ? Math.max(0, Math.floor((Date.now() - startedAt) / 1000))
            : 0

        const updatedTotal = totalLearningSeconds + sessionSeconds

        try {
            const { error: updateError } = await supabase
                .from('learning_roadmaps')
                .update({
                    progress: {
                        completed_steps: completedSteps,
                        total_learning_seconds: updatedTotal,
                        active_session_started_at: null,
                    },
                    updated_at: new Date().toISOString(),
                })
                .eq('id', roadmapId)
                .eq('user_id', user.id)

            if (updateError) throw updateError

            setTotalLearningSeconds(updatedTotal)
            setActiveSessionStartedAt(null)
            setElapsedSeconds(0)
        } catch (err: any) {
            console.error('Timer stop error:', err)

            setError(
                `Unable to save your study time: ${err.message || 'Please try again.'}`
            )
        } finally {
            setTimerSaving(false)
        }
    }

    const progress = plan && plan.total_steps > 0
        ? Math.round((completedSteps.length / plan.total_steps) * 100)
        : 0

    const displayedSeconds = totalLearningSeconds + (
        activeSessionStartedAt ? elapsedSeconds : 0
    )

    return (
        <div className="space-y-8">
            <div>
                <div className="mb-3 flex items-center gap-2 text-blue-500 dark:text-blue-400">
                    <Map size={20} />
                    <span className="text-sm font-semibold uppercase tracking-wider">
                        Career Development
                    </span>
                </div>

                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                    Your Learning Roadmap
                </h1>

                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Turn your skill gaps into a step-by-step learning journey.
                </p>
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0b1425]">
                <h2 className="mb-5 text-lg font-semibold text-slate-900 dark:text-white">
                    Create Your Roadmap
                </h2>

                <div className="grid gap-5 md:grid-cols-2">
                    <div>
                        <label className="mb-2 block text-sm text-slate-700 dark:text-slate-300">
                            Target Career
                        </label>

                        <select
                            value={career}
                            onChange={event => {
                                setCareer(event.target.value)
                                setPlan(null)
                                setCompletedSteps([])
                                setRoadmapId(null)
                                setTotalLearningSeconds(0)
                                setActiveSessionStartedAt(null)
                                setError('')
                            }}
                            disabled={careersLoading}
                            className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-[#080d19] dark:text-white"
                        >
                            <option value="">
                                {careersLoading ? 'Loading careers...' : 'Select a career'}
                            </option>

                            {Object.entries(CAREER_CATEGORIES).map(([category, roles]) => (
                                <optgroup key={category} label={category}>
                                    {roles.map(role => (
                                        <option key={role} value={role}>
                                            {role}
                                        </option>
                                    ))}
                                </optgroup>
                            ))}

                            {careers
                                .filter(item => !LOCAL_CAREERS.includes(item))
                                .map(item => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm text-slate-700 dark:text-slate-300">
                            Your Existing Skills
                        </label>

                        <input
                            value={skills}
                            onChange={event => {
                                setSkills(event.target.value)
                                setPlan(null)
                                setCompletedSteps([])
                                setRoadmapId(null)
                                setError('')
                            }}
                            placeholder="Python, Excel, HTML"
                            className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-700 dark:bg-[#080d19] dark:text-white dark:placeholder:text-slate-500"
                        />
                    </div>
                </div>

                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    Separate skills with commas. Leave empty if you are starting from scratch.
                </p>

                <button
                    onClick={generateRoadmap}
                    disabled={loading || careersLoading || careers.length === 0}
                    className="mt-6 flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading
                        ? <><Loader2 size={18} className="animate-spin" />Generating...</>
                        : <><Target size={18} />Generate My Roadmap</>}
                </button>

                {error && (
                    <p className="mt-4 flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
                        <AlertCircle size={16} />
                        {error}
                    </p>
                )}

                {roadmapId && (
                    <p className="mt-4 flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 size={16} />
                        Your roadmap has been saved successfully!
                    </p>
                )}
            </section>

            {plan && (
                <>
                    {/* Study timer */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0b1425]">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <Clock className="text-blue-500" size={21} />
                                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                                        Study Timer
                                    </h2>
                                </div>

                                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                                    Total learning time: {Math.floor(displayedSeconds / 3600)}h {Math.floor((displayedSeconds % 3600) / 60)}m
                                </p>

                                <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                                    {formatTime(displayedSeconds)}
                                </p>

                                <p className={`mt-2 text-xs font-medium ${activeSessionStartedAt ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>
                                    {activeSessionStartedAt ? 'Study session is running' : 'Timer is stopped'}
                                </p>
                            </div>

                            {activeSessionStartedAt ? (
                                <button
                                    onClick={stopLearning}
                                    disabled={timerSaving}
                                    className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                                >
                                    {timerSaving
                                        ? <Loader2 size={18} className="animate-spin" />
                                        : <Square size={17} />}
                                    Stop Learning
                                </button>
                            ) : (
                                <button
                                    onClick={startLearning}
                                    disabled={timerSaving || !roadmapId}
                                    className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                                >
                                    {timerSaving
                                        ? <Loader2 size={18} className="animate-spin" />
                                        : <Play size={18} />}
                                    Start Learning
                                </button>
                            )}
                        </div>

                        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                            Stop the timer when you finish studying or take a break. Your time is saved to your account.
                        </p>
                    </section>

                    <section className="grid gap-4 md:grid-cols-3">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0b1425]">
                            <Target className="mb-3 text-blue-500 dark:text-blue-400" />
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                Target Career
                            </p>
                            <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                                {plan.career}
                            </h3>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0b1425]">
                            <TrendingUp className="mb-3 text-emerald-500 dark:text-emerald-400" />
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                Current Skill Match
                            </p>
                            <h3 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                                {plan.current_match_percentage}%
                            </h3>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0b1425]">
                            <BookOpen className="mb-3 text-purple-500 dark:text-purple-400" />
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                Learning Steps
                            </p>
                            <h3 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                                {plan.total_steps}
                            </h3>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0b1425]">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                                Learning Progress
                            </h2>
                            <span className="font-bold text-blue-600 dark:text-blue-400">
                                {progress}%
                            </span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                            <div
                                className="h-full rounded-full bg-blue-500 transition-all duration-500"
                                style={{ width: `${progress}%` }}
                            />
                        </div>

                        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                            {completedSteps.length} of {plan.total_steps} steps completed
                        </p>

                        {savingProgress && (
                            <p className="mt-2 text-xs text-blue-500">
                                Saving your progress...
                            </p>
                        )}
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                            Your Learning Journey
                        </h2>

                        {plan.roadmap.length === 0 ? (
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-[#0b1425]">
                                <CheckCircle2 className="mx-auto mb-3 text-emerald-500" size={32} />
                                <p className="font-semibold text-slate-900 dark:text-white">
                                    You already match all required skills!
                                </p>
                                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                                    Explore advanced projects to continue improving.
                                </p>
                            </div>
                        ) : (
                            plan.roadmap.map(item => {
                                const completed = completedSteps.includes(item.step)

                                return (
                                    <div
                                        key={item.step}
                                        className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0b1425]"
                                    >
                                        <button
                                            onClick={() => toggleStep(item.step)}
                                            disabled={!roadmapId || savingProgress}
                                            className="mt-1 shrink-0 text-blue-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-blue-400"
                                            aria-label={completed ? 'Mark as incomplete' : 'Mark as completed'}
                                        >
                                            {completed
                                                ? <CheckCircle2 size={25} className="text-emerald-500" />
                                                : <Circle size={25} />}
                                        </button>

                                        <div className="flex-1">
                                            <div className="flex flex-wrap items-center gap-3">
                                                <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                                                    STEP {item.step}
                                                </span>

                                                <h3 className={`font-semibold ${completed ? 'text-emerald-600 line-through dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                                                    {item.skill}
                                                </h3>
                                            </div>

                                            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                                                {item.description}
                                            </p>

                                            <button
                                                onClick={() => toggleStep(item.step)}
                                                disabled={!roadmapId || savingProgress}
                                                className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:text-blue-400"
                                            >
                                                {completed ? 'Mark as incomplete' : 'Mark as completed'}
                                            </button>
                                        </div>
                                    </div>
                                )
                            })
                        )}
                    </section>
                </>
            )}
        </div>
    )
}
