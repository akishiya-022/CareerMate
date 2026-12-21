
import { useEffect, useState } from 'react'
import { Brain, ArrowUpRight } from 'lucide-react'
import { checkBackendHealth } from '../services/healthService'
import { supabase } from '../services/supabase'

type BackendStatus = 'checking' | 'connected' | 'disconnected'

export default function Welcome() {
    const [backendStatus, setBackendStatus] =
        useState<BackendStatus>('checking')
    const [loading, setLoading] = useState(false)
    const [loginError, setLoginError] = useState('')

    useEffect(() => {
        checkBackendHealth()
            .then((data) => {
                setBackendStatus(
                    data.status === 'healthy' ? 'connected' : 'disconnected'
                )
            })
            .catch(() => {
                setBackendStatus('disconnected')
            })
    }, [])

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

            if (error) {
                throw error
            }
        } catch (error) {
            setLoginError(
                error instanceof Error
                    ? error.message
                    : 'Google login failed. Please try again.'
            )
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center overflow-hidden bg-[#080d19] px-6 text-center text-white">
            <div className="max-w-3xl">
                <div className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600">
                    <Brain size={32} />
                </div>

                <p className="mb-4 text-xs font-bold uppercase tracking-[4px] text-blue-400">
                    YOUR AI CAREER COMPANION
                </p>

                <h1 className="text-5xl font-black md:text-7xl">
                    Discover Your <span className="text-blue-400">Potential.</span>
                </h1>

                <p className="mt-5 text-xl text-slate-400">
                    Build Your Future.
                </p>

                <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-slate-400">
                    Explore career paths, understand your skills, improve
                    your resume, and prepare for your future with CareerMate.
                </p>

                <div className="mt-6">
                    {backendStatus === 'checking' && (
                        <p className="text-yellow-400">
                            Checking backend connection...
                        </p>
                    )}

                    {backendStatus === 'connected' && (
                        <p className="text-emerald-400">
                            ● Backend connected successfully
                        </p>
                    )}

                    {backendStatus === 'disconnected' && (
                        <p className="text-red-400">
                            ● Backend connection failed
                        </p>
                    )}
                </div>

                <button
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    className="mt-9 inline-flex items-center justify-center gap-3 rounded-xl bg-white px-8 py-4 font-semibold text-gray-900 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <span className="text-xl font-bold text-blue-600">G</span>
                    {loading ? 'Connecting...' : 'Continue with Google'}
                    {!loading && <ArrowUpRight size={18} />}
                </button>

                {loginError && (
                    <p className="mt-4 text-sm text-red-400">
                        {loginError}
                    </p>
                )}
            </div>
        </div>
    )
}