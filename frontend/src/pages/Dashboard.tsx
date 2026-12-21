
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
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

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
            <p className="mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {change}
            </p>
        </div>
    )
}

export default function Dashboard() {
    return (
        <div className="text-slate-900 dark:text-slate-100">

            {/* Welcome */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="mb-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
                        YOUR CAREER JOURNEY
                    </p>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Hello, Student! 👋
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
                <StatCard label="Career Readiness" value="72%" change="+8% this month" icon={TrendingUp} />
                <StatCard label="Skills Tracked" value="12" change="4 skills to improve" icon={Brain} />
                <StatCard label="Learning Hours" value="24h" change="Keep up the momentum" icon={Clock} />
                <StatCard label="Career Matches" value="08" change="Based on demo profile" icon={Target} />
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
                                Sample progress overview
                            </p>
                        </div>

                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                            In progress
                        </span>
                    </div>

                    <div className="mb-3 flex items-center justify-between text-sm">
                        <span className="text-slate-600 dark:text-slate-400">
                            Overall readiness
                        </span>
                        <strong className="text-slate-900 dark:text-white">72%</strong>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-blue-600 to-cyan-400" />
                    </div>

                    <div className="mt-8 grid gap-4 sm:grid-cols-3">
                        {[
                            ['01', 'Discover', 'Explore your interests'],
                            ['02', 'Develop', 'Build your skills'],
                            ['03', 'Achieve', 'Prepare for opportunities'],
                        ].map(([n, name, desc]) => (
                            <div
                                key={n}
                                className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50"
                            >
                                <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                                    {n}
                                </span>
                                <h4 className="mt-3 font-semibold text-slate-900 dark:text-white">
                                    {name}
                                </h4>
                                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                                    {desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* AI Insight */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111b2f]">
                    <div className="mb-5 flex items-center gap-2">
                        <Sparkles className="text-blue-600 dark:text-blue-400" size={19} />
                        <h3 className="font-bold text-slate-900 dark:text-white">
                            AI Career Insight
                        </h3>
                    </div>

                    <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                        Your profile is ready to explore. Complete your career
                        assessment to receive recommendations based on your
                        interests and skills.
                    </p>

                    <Link
                        to="/assessment"
                        className="mt-5 flex items-center justify-between rounded-xl bg-blue-50 p-4 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 dark:bg-blue-600/15 dark:text-blue-300 dark:hover:bg-blue-600/25"
                    >
                        Start assessment
                        <ChevronRight size={17} />
                    </Link>
                </section>

                {/* Career Tools */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2 dark:border-slate-800 dark:bg-[#111b2f]">
                    <h3 className="mb-5 font-bold text-slate-900 dark:text-white">
                        Explore Career Tools
                    </h3>

                    <div className="grid gap-3 sm:grid-cols-2">
                        {[
                            { name: 'Resume Analyzer', desc: 'Improve your resume', path: '/resume', icon: FileText },
                            { name: 'Skill Gap Analysis', desc: 'Discover what to learn', path: '/skills', icon: Target },
                            { name: 'Learning Roadmap', desc: 'Plan your next steps', path: '/roadmap', icon: BookOpen },
                            { name: 'Mock Interview', desc: 'Practice with confidence', path: '/interview', icon: Mic },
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

                                <ChevronRight size={17} className="text-slate-400" />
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
                        <Link to="/chat" className="flex items-center gap-3 text-sm text-slate-600 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-300">
                            <MessageCircle size={17} />
                            Chat with AI
                        </Link>

                        <Link to="/jobs" className="flex items-center gap-3 text-sm text-slate-600 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-300">
                            <Briefcase size={17} />
                            Explore jobs
                        </Link>

                        <Link to="/profile" className="flex items-center gap-3 text-sm text-slate-600 transition hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-300">
                            <UserRound size={17} />
                            Update profile
                        </Link>
                    </div>
                </section>

            </div>
        </div>
    )
}
