
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
    Bell,
    Search,
    Sun,
    ChevronDown,
    LogOut,
    User,
    X,
} from 'lucide-react'

import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../services/supabase'

export default function Header() {
    const { theme, setTheme } = useTheme()
    const { user, signOut, loading } = useAuth()
    const navigate = useNavigate()

    const [profileOpen, setProfileOpen] = useState(false)
    const [notificationsOpen, setNotificationsOpen] = useState(false)
    const [searchOpen, setSearchOpen] = useState(false)
    const [searchText, setSearchText] = useState('')

    const [profileName, setProfileName] = useState('')
    const [profileAvatar, setProfileAvatar] = useState('')
    const [avatarFailed, setAvatarFailed] = useState(false)

    // Load name and profile picture from Supabase
    useEffect(() => {
        if (!user) {
            setProfileName('')
            setProfileAvatar('')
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
                console.error('Header profile error:', error.message)
                return
            }

            setProfileName(data?.full_name || '')

            const newAvatar = data?.avatar_url || ''
            setProfileAvatar(newAvatar)
            setAvatarFailed(false)
        }

        loadProfile()

        // Refresh after Profile page saves changes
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

    // Prefer Supabase profile data
    const name =
        profileName ||
        user?.user_metadata?.full_name ||
        user?.user_metadata?.name ||
        user?.email?.split('@')[0] ||
        'Student'

    // Use the same avatar source as Sidebar
    const avatar =
        profileAvatar ||
        user?.user_metadata?.avatar_url ||
        user?.user_metadata?.picture ||
        ''

    const showAvatar = Boolean(avatar) && !avatarFailed

    // Generate initials
    const initials = name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((part: string) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()

    // Logout
    const handleLogout = async () => {
        try {
            await signOut()
            setProfileOpen(false)
            navigate('/', { replace: true })
        } catch (error) {
            console.error('Logout failed:', error)
            alert('Unable to log out. Please try again.')
        }
    }

    // Search pages
    const handleSearch = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        const query = searchText.trim().toLowerCase()

        if (!query) return

        const pages = [
            {
                name: 'dashboard',
                keywords: ['dashboard', 'home'],
                path: '/dashboard',
            },
            {
                name: 'ai career chat',
                keywords: ['chat', 'ai chat', 'career chat'],
                path: '/chat',
            },
            {
                name: 'career assessment',
                keywords: ['assessment', 'career assessment'],
                path: '/assessment',
            },
            {
                name: 'resume analyzer',
                keywords: ['resume', 'resume analyzer'],
                path: '/resume',
            },
            {
                name: 'skill gap analysis',
                keywords: ['skills', 'skill gap'],
                path: '/skills',
            },
            {
                name: 'learning roadmap',
                keywords: ['roadmap', 'learning'],
                path: '/roadmap',
            },
            {
                name: 'mock interview',
                keywords: ['interview', 'mock interview'],
                path: '/interview',
            },
            {
                name: 'job recommendations',
                keywords: ['jobs', 'job recommendations'],
                path: '/jobs',
            },
            {
                name: 'my profile',
                keywords: ['profile', 'my profile'],
                path: '/profile',
            },
        ]

        const match = pages.find((page) =>
            page.keywords.some(
                (keyword) =>
                    keyword.includes(query) ||
                    query.includes(keyword)
            )
        )

        if (match) {
            navigate(match.path)
            setSearchOpen(false)
            setSearchText('')
        } else {
            alert('No matching page found.')
        }
    }

    return (
        <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 pl-16 backdrop-blur-xl dark:border-slate-800 dark:bg-[#080d19]/95 md:px-8 md:pl-8">

            {/* Welcome Section */}
            <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {loading ? 'Welcome...' : `Welcome, ${name}`}
                </p>

                <p className="hidden text-xs text-slate-500 sm:block">
                    Your journey to a better career begins here.
                </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">

                {/* Search */}
                <div className="relative">
                    <button
                        onClick={() => {
                            setSearchOpen(!searchOpen)
                            setNotificationsOpen(false)
                            setProfileOpen(false)
                        }}
                        aria-label="Search"
                        aria-expanded={searchOpen}
                        className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        <Search size={18} />
                    </button>

                    {searchOpen && (
                        <form
                            onSubmit={handleSearch}
                            className="absolute right-0 top-12 z-50 flex w-64 gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-[#111b2f]"
                        >
                            <input
                                autoFocus
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                placeholder="Search pages..."
                                aria-label="Search application pages"
                                className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                            />

                            <button
                                type="submit"
                                className="rounded-lg bg-blue-600 px-3 text-white hover:bg-blue-700"
                            >
                                Go
                            </button>
                        </form>
                    )}
                </div>

                {/* Notifications */}
                <div className="relative">
                    <button
                        onClick={() => {
                            setNotificationsOpen(!notificationsOpen)
                            setSearchOpen(false)
                            setProfileOpen(false)
                        }}
                        aria-label="Notifications"
                        aria-expanded={notificationsOpen}
                        className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        <Bell size={18} />
                        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-500" />
                    </button>

                    {notificationsOpen && (
                        <div className="absolute right-0 top-12 z-50 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-[#111b2f]">

                            <div className="mb-3 flex items-center justify-between">
                                <h3 className="font-semibold text-slate-900 dark:text-white">
                                    Notifications
                                </h3>

                                <button
                                    onClick={() => setNotificationsOpen(false)}
                                    aria-label="Close notifications"
                                >
                                    <X size={17} className="text-slate-500" />
                                </button>
                            </div>

                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                You're all caught up! New career updates will appear here.
                            </p>
                        </div>
                    )}
                </div>

                {/* Theme Selector */}
                <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900">

                    <Sun size={16} className="ml-1 text-amber-500" />

                    <select
                        value={theme}
                        onChange={(e) =>
                            setTheme(
                                e.target.value as 'light' | 'dark' | 'system'
                            )
                        }
                        aria-label="Choose appearance"
                        className="max-w-[85px] cursor-pointer bg-transparent px-1 py-2 text-xs font-medium text-slate-700 outline-none dark:text-slate-200"
                    >
                        <option value="light">Light</option>
                        <option value="dark">Dark</option>
                        <option value="system">System</option>
                    </select>

                    <ChevronDown
                        size={13}
                        className="mr-1 text-slate-500"
                    />
                </div>

                {/* Profile Dropdown */}
                <div className="relative">
                    <button
                        onClick={() => {
                            setProfileOpen(!profileOpen)
                            setSearchOpen(false)
                            setNotificationsOpen(false)
                        }}
                        aria-label="Open profile menu"
                        aria-expanded={profileOpen}
                        className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-blue-400/40 bg-blue-100 font-bold text-blue-700 hover:ring-2 hover:ring-blue-400/30 dark:bg-blue-500/20 dark:text-blue-300"
                    >
                        {showAvatar ? (
                            <img
                                src={avatar}
                                alt={`${name}'s profile`}
                                className="h-full w-full object-cover"
                                onError={() => setAvatarFailed(true)}
                            />
                        ) : (
                            initials || 'S'
                        )}
                    </button>

                    {profileOpen && (
                        <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-[#111b2f]">

                            {/* Student Details */}
                            <div className="border-b border-slate-200 px-2 pb-3 dark:border-slate-700">

                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 font-bold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                                        {showAvatar ? (
                                            <img
                                                src={avatar}
                                                alt={`${name}'s profile`}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            initials || 'S'
                                        )}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-slate-900 dark:text-white">
                                            {name}
                                        </p>

                                        <p className="break-all text-xs text-slate-500">
                                            {user?.email}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* My Profile */}
                            <Link
                                to="/profile"
                                onClick={() => setProfileOpen(false)}
                                className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                <User size={17} />
                                My Profile
                            </Link>

                            {/* Logout */}
                            <button
                                onClick={handleLogout}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                            >
                                <LogOut size={17} />
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}
