
import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
    LayoutDashboard,
    MessageCircle,
    Compass,
    FileText,
    Target,
    BookOpen,
    Mic,
    BriefcaseBusiness,
    User,
    Brain,
    Sparkles,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { supabase } from '../services/supabase'

const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Career Chat', path: '/chat', icon: MessageCircle },
    { name: 'Career Assessment', path: '/assessment', icon: Compass },
    { name: 'Resume Analyzer', path: '/resume', icon: FileText },
    { name: 'Skill Gap Analysis', path: '/skills', icon: Target },
    { name: 'Learning Roadmap', path: '/roadmap', icon: BookOpen },
    { name: 'Mock Interview', path: '/interview', icon: Mic },
    { name: 'Job Recommendations', path: '/jobs', icon: BriefcaseBusiness },
    { name: 'My Profile', path: '/profile', icon: User },
]

type SidebarProps = {
    onNavigate?: () => void
}

export default function Sidebar({ onNavigate }: SidebarProps) {
    const { user } = useAuth()

    const [profileName, setProfileName] = useState('')
    const [avatarUrl, setAvatarUrl] = useState('')
    const [avatarFailed, setAvatarFailed] = useState(false)

    useEffect(() => {
        if (!user) {
            setProfileName('')
            setAvatarUrl('')
            setAvatarFailed(false)
            return
        }

        let cancelled = false

        const loadProfile = async () => {
            const { data, error } = await supabase
                .from('profiles')
                .select('full_name, avatar_url')
                .eq('id', user.id)
                .maybeSingle()

            if (cancelled) return

            if (error) {
                console.error('Sidebar profile error:', error.message)
                return
            }

            const newAvatarUrl = data?.avatar_url || ''

            setProfileName(data?.full_name || '')
            setAvatarUrl(newAvatarUrl)
            setAvatarFailed(false)
        }

        loadProfile()

        const handleProfileUpdate = (event: Event) => {
            const customEvent = event as CustomEvent<{
                userId: string
            }>

            if (customEvent.detail?.userId === user.id) {
                loadProfile()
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
    }, [user?.id])

    const studentName =
        profileName ||
        user?.user_metadata?.full_name ||
        user?.user_metadata?.name ||
        user?.email?.split('@')[0] ||
        'Student'

    const studentAvatar =
        avatarUrl ||
        user?.user_metadata?.avatar_url ||
        user?.user_metadata?.picture ||
        ''

    const initials = studentName
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((part: string) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()

    return (
        <aside className="fixed inset-y-0 left-0 z-40 hidden h-screen w-[300px] flex-col border-r border-slate-200 bg-white px-5 py-6 transition-colors duration-200 dark:border-slate-800 dark:bg-[#0b1425] lg:flex">

            {/* Brand */}
            <div className="mb-12 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-600/30">
                    <Brain size={25} className="text-white" />
                </div>

                <div>
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                        Career<span className="text-blue-600 dark:text-blue-400">Mate</span>
                    </h1>

                    <p className="text-[10px] tracking-[4px] text-slate-500 dark:text-slate-500">
                        AI CAREER COMPANION
                    </p>
                </div>
            </div>

            {/* Navigation heading */}
            <p className="mb-4 text-xs font-semibold tracking-[2px] text-slate-500 dark:text-slate-500">
                WORKSPACE
            </p>

            {/* Navigation */}
            <nav className="flex-1 space-y-2 overflow-y-auto">
                {navItems.map((item) => {
                    const Icon = item.icon

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors duration-200 ${isActive
                                    ? 'border-blue-200 bg-blue-50 font-semibold text-blue-700 dark:border-blue-400/20 dark:bg-blue-500/15 dark:text-blue-300'
                                    : 'border-transparent text-slate-700 hover:bg-slate-100 hover:text-blue-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                                }`
                            }
                        >
                            <Icon size={19} />
                            {item.name}
                        </NavLink>
                    )
                })}
            </nav>

            {/* Career Assessment Card */}
            <div className="mt-5 rounded-2xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-400/20 dark:bg-blue-500/10">
                <Sparkles
                    size={22}
                    className="mb-3 text-blue-600 dark:text-blue-400"
                />

                <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">
                    Your future starts here
                </h3>

                <p className="mb-4 text-xs leading-5 text-slate-600 dark:text-slate-400">
                    Take your career assessment to discover your potential.
                </p>

                <NavLink
                    to="/assessment"
                    onClick={onNavigate}
                    className="text-xs font-semibold text-blue-700 hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-200"
                >
                    Get started ↗
                </NavLink>
            </div>

            {/* Student Profile */}
            <NavLink
                to="/profile"
                onClick={onNavigate}
                className="group mt-5 flex items-center gap-3 border-t border-slate-200 pt-5 dark:border-slate-800"
            >
                {/* Profile Picture or Initials */}
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 font-bold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                    {studentAvatar && !avatarFailed ? (
                        <img
                            key={studentAvatar}
                            src={studentAvatar}
                            alt="Profile picture"
                            className="h-full w-full rounded-full object-cover"
                            onError={() => setAvatarFailed(true)}
                        />
                    ) : (
                        initials || 'S'
                    )}
                </div>

                {/* Student Information */}
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {studentName}
                    </p>

                    <p className="text-xs text-slate-500 transition-colors group-hover:text-blue-600 dark:text-slate-400 dark:group-hover:text-blue-300">
                        View your profile
                    </p>
                </div>

                <User
                    size={17}
                    className="shrink-0 text-slate-400 group-hover:text-blue-500"
                />
            </NavLink>
        </aside>
    )
}
