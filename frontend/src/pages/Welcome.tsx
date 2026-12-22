
import { useEffect, useState } from 'react'
import { Brain, ArrowUpRight, Mail, Lock } from 'lucide-react'
import { checkBackendHealth } from '../services/healthService'
import { supabase } from '../services/supabase'

type BackendStatus = 'checking' | 'connected' | 'disconnected'

export default function Welcome() {
    const [backendStatus, setBackendStatus] =
        useState<BackendStatus>('checking')
    const [loading, setLoading] = useState(false)
    const [loginError, setLoginError] = useState('')
    const [isSignUp, setIsSignUp] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    useEffect(() => {
        checkBackendHealth()
            .then((data) => {
                setBackendStatus(
                    data.status === 'healthy' ? 'connected' : 'disconnected'
                )
            })
            .catch(() => setBackendStatus('disconnected'))
    }, [])

    const handleEmailAuth = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setLoginError('')

        try {
            if (isSignUp) {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: window.location.origin + '/dashboard',
                    },
                })

                if (error) throw error

                if (data.session) {
                    window.location.href = '/dashboard'
                } else {
                    setLoginError(
                        'Account created! Please check your email and confirm your account before signing in.'
                    )
                }
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                })

                if (error) throw error

                window.location.href = '/dashboard'
            }
        } catch (error) {
            setLoginError(
                error instanceof Error ? error.message : 'Authentication failed.'
            )
        } finally {
            setLoading(false)
        }
    }

    const handleGoogleLogin = async () => {
        setLoading(true)
        setLoginError('')

        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/dashboard`,
                },
            })

            if (error) throw error
        } catch (error) {
            setLoginError(
                error instanceof Error ? error.message : 'Google login failed.'
            )
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#080d19] px-5 py-10 text-white">
            <div className="w-full max-w-md">
                <div className="mb-7 text-center">
                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600">
                        <Brain size={30} />
                    </div>
                    <p className="mb-3 text-xs font-bold uppercase tracking-[4px] text-blue-400">
                        YOUR AI CAREER COMPANION
                    </p>
                    <h1 className="text-4xl font-black">
                        Welcome to <span className="text-blue-400">CareerMate</span>
                    </h1>
                    <p className="mt-3 text-sm text-slate-400">
                        Build your future, one step at a time.
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-700 bg-slate-900 p-7 shadow-2xl">
                    <h2 className="mb-2 text-2xl font-bold">
                        {isSignUp ? 'Create your account' : 'Sign in'}
                    </h2>
                    <p className="mb-6 text-sm text-slate-400">
                        {isSignUp
                            ? 'Join CareerMate and start your career journey.'
                            : 'Sign in to continue your career journey.'}
                    </p>

                    <form onSubmit={handleEmailAuth} className="space-y-4">
                        <div>
                            <label className="mb-2 block text-sm text-slate-300">
                                Email address
                            </label>
                            <div className="flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-800 px-3">
                                <Mail size={18} className="text-slate-400" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="w-full bg-transparent py-3 text-white outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm text-slate-300">
                                Password
                            </label>
                            <div className="flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-800 px-3">
                                <Lock size={18} className="text-slate-400" />
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    className="w-full bg-transparent py-3 text-white outline-none"
                                />
                            </div>
                        </div>

                        {!isSignUp && (
                            <div className="text-right">
                                <button
                                    type="button"
                                    onClick={async () => {
                                        if (!email) {
                                            setLoginError('Enter your email address first.')
                                            return
                                        }

                                        const { error } =
                                            await supabase.auth.resetPasswordForEmail(
                                                email,
                                                {
                                                    redirectTo:
                                                        window.location.origin +
                                                        '/reset-password',
                                                }
                                            )

                                        setLoginError(
                                            error
                                                ? error.message
                                                : 'Password reset instructions sent. Check your email.'
                                        )
                                    }}
                                    className="text-sm text-blue-400 hover:underline"
                                >
                                    Forgot password?
                                </button>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold transition hover:bg-blue-500 disabled:opacity-60"
                        >
                            {loading
                                ? 'Please wait...'
                                : isSignUp
                                    ? 'Create Account'
                                    : 'Sign In'}
                            <ArrowUpRight size={18} />
                        </button>
                    </form>

                    <p className="my-5 text-center text-sm text-slate-400">
                        {isSignUp
                            ? 'Already have an account?'
                            : "Don't have an account?"}{' '}
                        <button
                            onClick={() => {
                                setIsSignUp(!isSignUp)
                                setLoginError('')
                            }}
                            className="font-semibold text-blue-400 hover:underline"
                        >
                            {isSignUp ? 'Sign In' : 'Sign Up'}
                        </button>
                    </p>

                    <div className="relative my-5">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-700" />
                        </div>
                        <div className="relative text-center">
                            <span className="bg-slate-900 px-3 text-xs text-slate-400">
                                OR CONTINUE WITH
                            </span>
                        </div>
                    </div>

                    <button
                        onClick={handleGoogleLogin}
                        disabled={loading}
                        className="flex w-full items-center justify-center gap-3 rounded-lg bg-white py-3 font-semibold text-gray-900 transition hover:bg-gray-200 disabled:opacity-60"
                    >
                        <span className="text-xl font-bold text-blue-600">G</span>
                        Continue with Google
                    </button>

                    {loginError && (
                        <p className="mt-4 text-center text-sm text-red-400">
                            {loginError}
                        </p>
                    )}
                </div>

                <p className="mt-5 text-center text-xs text-slate-500">
                    Secure authentication powered by Supabase
                </p>

                <div className="mt-4 text-center text-xs text-slate-500">
                    {backendStatus === 'checking' && 'Checking backend connection...'}
                    {backendStatus === 'connected' && '● Backend connected'}
                    {backendStatus === 'disconnected' && '● Backend disconnected'}
                </div>
            </div>
        </div>
    )
}