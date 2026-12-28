
import { Link } from 'react-router-dom'
import {
    Sparkles,
    TrendingUp,
    Brain,
    Clock,
    Target,
    FileText,
    BookOpen,
    Mic,
    MessageCircle,
    Briefcase,
    UserRound,
    ChevronRight,
    GraduationCap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../services/supabase'
import { useEffect, useState } from 'react'

type StudentProfile = {
    fullName: string
    education: string
    qualification: string
    careerInterest: string
    experience: string
    skills: string
    bio: string
}

type CareerRecommendation = {
    career?: string
    match_percentage?: number
    reason?: string
    missing_skills?: string[]
    matched_skills?: string[]
}

type CareerAnalysis = {
    assessment_summary?: string
    candidate_strengths?: string[]
    recommended_careers?: CareerRecommendation[]
    alternative_industries?: string[]
    skill_development_priorities?: string[]
    overall_guidance?: string
}

const emptyProfile: StudentProfile = {
    fullName: '',
    education: '',
    qualification: '',
    careerInterest: '',
    experience: '',
    skills: '',
    bio: '',
}

function StatCard({
    label,
    value,
    change,
    icon: Icon,
}: {
    label: string
    value: string
    change: string
    icon: LucideIcon
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-[#111b2f]">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    {label}
                </span>

                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                    <Icon size={19} />
                </div>
            </div>

            <p className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">
                {value}
            </p>

            <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                {change}
            </p>
        </div>
    )
}

export default function Dashboard() {
    const { user, loading } = useAuth()

    const [profile, setProfile] = useState<StudentProfile>(emptyProfile)
    const [latestAssessment, setLatestAssessment] =
        useState<CareerAnalysis | null>(null)
    const [profileLoading, setProfileLoading] = useState(true)

    const studentName =
        profile.fullName ||
        user?.user_metadata?.full_name ||
        user?.user_metadata?.name ||
        user?.email?.split('@')[0] ||
        'Student'

    useEffect(() => {
        if (loading) return

        if (!user) {
            setProfile(emptyProfile)
            setLatestAssessment(null)
            setProfileLoading(false)
            return
        }

        let cancelled = false

        const loadDashboardData = async () => {
            setProfileLoading(true)

            try {
                // Load the user's profile and latest assessment together.
                const [profileResponse, assessmentResponse] =
                    await Promise.all([
                        supabase
                            .from('profiles')
                            .select(
                                'full_name, education, qualification, career_interest, experience, skills, bio'
                            )
                            .eq('id', user.id)
                            .maybeSingle(),

                        supabase
                            .from('assessment_results')
                            .select('results, created_at')
                            .eq('user_id', user.id)
                            .order('created_at', { ascending: false })
                            .limit(1)
                            .maybeSingle(),
                    ])

                if (cancelled) return

                // Handle profile data.
                if (profileResponse.error) {
                    console.error(
                        'Dashboard profile error:',
                        profileResponse.error.message
                    )
                    setProfile(emptyProfile)
                } else if (profileResponse.data) {
                    const data = profileResponse.data

                    setProfile({
                        fullName: data.full_name || '',
                        education: data.education || '',
                        qualification: data.qualification || '',
                        careerInterest: data.career_interest || '',
                        experience: data.experience || '',
                        skills: data.skills || '',
                        bio: data.bio || '',
                    })
                } else {
                    setProfile(emptyProfile)
                }

                // Handle latest assessment data.
                if (assessmentResponse.error) {
                    console.error(
                        'Dashboard assessment error:',
                        assessmentResponse.error.message
                    )
                    setLatestAssessment(null)
                } else if (assessmentResponse.data?.results) {
                    setLatestAssessment(
                        assessmentResponse.data.results as CareerAnalysis
                    )
                } else {
                    setLatestAssessment(null)
                }
            } catch (error) {
                console.error('Dashboard loading error:', error)
            } finally {
                if (!cancelled) {
                    setProfileLoading(false)
                }
            }
        }

        loadDashboardData()

        // Refresh dashboard when the profile is updated.
        const handleProfileUpdate = (event: Event) => {
            const customEvent = event as CustomEvent<{ userId: string }>

            if (customEvent.detail?.userId === user.id) {
                loadDashboardData()
            }
        }

        window.addEventListener(
            'careermate-profile-updated',
            handleProfileUpdate
        )

        return () => {
            cancelled = true

            window.removeEventListener(
                'careermate-profile-updated',
                handleProfileUpdate
            )
        }
    }, [user?.id, loading])

    // Calculate profile completion.
    const fields: string[] = [
        profile.fullName,
        profile.education,
        profile.qualification,
        profile.careerInterest,
        profile.experience,
        profile.skills,
        profile.bio,
    ]

    const completedFields = fields.filter(
        (field) => field.trim().length > 0
    ).length

    const readiness = Math.round(
        (completedFields / fields.length) * 100
    )

    // Count unique skills.
    const skills = profile.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter((skill) => skill.length > 0)

    const uniqueSkills = Array.from(
        new Set(skills.map((skill) => skill.toLowerCase()))
    )

    // Get the top career recommendation.
    const topCareer = latestAssessment?.recommended_careers?.[0]

    const careerMatchValue =
        topCareer?.match_percentage !== undefined
            ? `${topCareer.match_percentage}%`
            : 'Not available'

    const careerMatchDescription =
        topCareer?.career || 'Complete career assessment'

    // Get skill development priorities.
    const developmentSkills =
        latestAssessment?.skill_development_priorities || []

    if (loading || profileLoading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center text-slate-500">
                Loading your CareerMate dashboard...
            </div>
        )
    }

    return (
        <div className="text-slate-900 dark:text-slate-100">
            {/* Welcome */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="mb-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
                        YOUR CAREER JOURNEY
                    </p>

                    <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Hello, {studentName}! 👋
                    </h2>

                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        Let's make progress towards your dream career.
                    </p>
                </div>

                <Link
                    to="/chat"
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
                >
                    <Sparkles size={17} />
                    Ask CareerMate
                </Link>
            </div>

            {/* Statistics */}
            <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Profile Completion"
                    value={`${readiness}%`}
                    change="Based on your profile"
                    icon={TrendingUp}
                />

                <StatCard
                    label="Skills Tracked"
                    value={String(uniqueSkills.length)}
                    change="Skills added to your profile"
                    icon={Brain}
                />

                <StatCard
                    label="Learning Hours"
                    value="Not tracked"
                    change="Learning activity coming soon"
                    icon={Clock}
                />

                <StatCard
                    label="Top Career Match"
                    value={careerMatchValue}
                    change={careerMatchDescription}
                    icon={Target}
                />
            </div>

            {/* Main Dashboard */}
            <div className="grid gap-6 xl:grid-cols-3">
                {/* Career Journey */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2 dark:border-slate-800 dark:bg-[#111b2f]">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-slate-900 dark:text-white">
                                Your Career Journey
                            </h3>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Your current profile progress
                            </p>
                        </div>

                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                            {readiness === 100
                                ? 'Profile complete'
                                : 'In progress'}
                        </span>
                    </div>

                    <div className="mb-3 flex items-center justify-between text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                            Profile completion
                        </span>

                        <strong className="text-slate-900 dark:text-white">
                            {readiness}%
                        </strong>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-500"
                            style={{ width: `${readiness}%` }}
                        />
                    </div>

                    <div className="mt-8 grid gap-4 sm:grid-cols-3">
                        {[
                            {
                                n: '01',
                                name: 'Discover',
                                desc: 'Explore your interests',
                                path: '/assessment',
                                icon: GraduationCap,
                            },
                            {
                                n: '02',
                                name: 'Develop',
                                desc: 'Build your skills',
                                path: '/skills',
                                icon: Brain,
                            },
                            {
                                n: '03',
                                name: 'Achieve',
                                desc: 'Prepare for opportunities',
                                path: '/jobs',
                                icon: Target,
                            },
                        ].map(({ n, name, desc, path, icon: Icon }) => (
                            <Link
                                key={n}
                                to={path}
                                className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-blue-300 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-blue-400"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                                        {n}
                                    </span>

                                    <Icon
                                        size={19}
                                        className="text-blue-500"
                                    />
                                </div>

                                <h4 className="mt-3 font-semibold text-slate-900 dark:text-white">
                                    {name}
                                </h4>

                                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                                    {desc}
                                </p>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* AI Career Insight */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111b2f]">
                    <div className="mb-5 flex items-center gap-2">
                        <Sparkles
                            className="text-blue-600 dark:text-blue-400"
                            size={19}
                        />

                        <h3 className="font-bold text-slate-900 dark:text-white">
                            Career Insight
                        </h3>
                    </div>

                    {latestAssessment ? (
                        <>
                            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                                {latestAssessment.assessment_summary ||
                                    'Your career analysis is ready.'}
                            </p>

                            {topCareer && (
                                <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                                        Your top career match
                                    </p>

                                    <h4 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                                        {topCareer.career || 'Career recommendation'}
                                    </h4>

                                    {topCareer.match_percentage !== undefined && (
                                        <p className="mt-1 text-sm font-semibold text-blue-700 dark:text-blue-300">
                                            {topCareer.match_percentage}% match
                                        </p>
                                    )}

                                    {topCareer.reason && (
                                        <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-400">
                                            {topCareer.reason}
                                        </p>
                                    )}
                                </div>
                            )}

                            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                                Based on your latest completed career assessment.
                            </p>

                            <Link
                                to="/assessment"
                                className="mt-5 flex items-center justify-between rounded-xl bg-blue-50 p-4 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 dark:bg-blue-600/15 dark:text-blue-300 dark:hover:bg-blue-600/25"
                            >
                                View assessment
                                <ChevronRight size={17} />
                            </Link>
                        </>
                    ) : (
                        <>
                            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                                {profile.careerInterest
                                    ? `Your career interest is ${profile.careerInterest}. You currently have ${uniqueSkills.length} skills recorded in your profile.`
                                    : 'Start by adding your career interests and skills to your profile. CareerMate can then help you explore suitable career paths.'}
                            </p>

                            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                                Complete your career assessment to receive personalized recommendations.
                            </p>

                            <Link
                                to="/assessment"
                                className="mt-5 flex items-center justify-between rounded-xl bg-blue-50 p-4 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 dark:bg-blue-600/15 dark:text-blue-300 dark:hover:bg-blue-600/25"
                            >
                                Start assessment
                                <ChevronRight size={17} />
                            </Link>
                        </>
                    )}
                </section>

                {/* Skill Development Priorities */}
                {latestAssessment && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-3 dark:border-slate-800 dark:bg-[#111b2f]">
                        <div className="mb-5 flex items-center gap-2">
                            <Target
                                className="text-blue-600 dark:text-blue-400"
                                size={19}
                            />

                            <h3 className="font-bold text-slate-900 dark:text-white">
                                Your Skill Development Priorities
                            </h3>
                        </div>

                        {developmentSkills.length > 0 ? (
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {developmentSkills.map((skill, index) => (
                                    <div
                                        key={`${skill}-${index}`}
                                        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50"
                                    >
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                                            {index + 1}
                                        </span>

                                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                                            {skill}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                No skill development priorities were provided in your latest assessment.
                            </p>
                        )}
                    </section>
                )}

                {/* Career Tools */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2 dark:border-slate-800 dark:bg-[#111b2f]">
                    <h3 className="mb-5 font-bold text-slate-900 dark:text-white">
                        Explore Career Tools
                    </h3>

                    <div className="grid gap-3 sm:grid-cols-2">
                        {[
                            {
                                name: 'Resume Analyzer',
                                desc: 'Improve your resume',
                                path: '/resume',
                                icon: FileText,
                            },
                            {
                                name: 'Skill Gap Analysis',
                                desc: 'Discover what to learn',
                                path: '/skills',
                                icon: Target,
                            },
                            {
                                name: 'Learning Roadmap',
                                desc: 'Plan your next steps',
                                path: '/roadmap',
                                icon: BookOpen,
                            },
                            {
                                name: 'Mock Interview',
                                desc: 'Practice with confidence',
                                path: '/interview',
                                icon: Mic,
                            },
                        ].map(({ name, desc, path, icon: Icon }) => (
                            <Link
                                key={path}
                                to={path}
                                className="flex items-center gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50/70 dark:border-slate-700 dark:hover:border-blue-400/40 dark:hover:bg-blue-500/5"
                            >
                                <div className="rounded-xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                                    <Icon size={20} />
                                </div>

                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                        {name}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        {desc}
                                    </p>
                                </div>

                                <ChevronRight
                                    size={17}
                                    className="text-slate-400"
                                />
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Quick Actions */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111b2f]">
                    <h3 className="mb-5 font-bold text-slate-900 dark:text-white">
                        Quick Actions
                    </h3>

                    <div className="space-y-4">
                        <Link
                            to="/chat"
                            className="flex items-center gap-3 text-sm text-slate-600 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-300"
                        >
                            <MessageCircle size={17} />
                            Chat with AI
                        </Link>

                        <Link
                            to="/jobs"
                            className="flex items-center gap-3 text-sm text-slate-600 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-300"
                        >
                            <Briefcase size={17} />
                            Explore jobs
                        </Link>

                        <Link
                            to="/profile"
                            className="flex items-center gap-3 text-sm text-slate-600 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-300"
                        >
                            <UserRound size={17} />
                            Update profile
                        </Link>
                    </div>
                </section>
            </div>
        </div>
    )
}
