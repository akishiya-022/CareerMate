
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabase'

export default function ResetPassword() {
    const navigate = useNavigate()

    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [checking, setChecking] = useState(true)
    const [canReset, setCanReset] = useState(false)
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        let mounted = true

        supabase.auth.getSession().then(({ data }) => {
            if (mounted) {
                setCanReset(!!data.session)
                setChecking(false)
            }
        })

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'PASSWORD_RECOVERY') {
                setCanReset(!!session)
                setChecking(false)
            }
        })

        return () => {
            mounted = false
            subscription.unsubscribe()
        }
    }, [])

    const handleReset = async (e: FormEvent) => {
        e.preventDefault()
        setMessage('')

        if (password.length < 6) {
            setMessage('Password must be at least 6 characters.')
            return
        }

        if (password !== confirmPassword) {
            setMessage('Passwords do not match.')
            return
        }

        setLoading(true)

        const { error } = await supabase.auth.updateUser({
            password,
        })

        setLoading(false)

        if (error) {
            setMessage(error.message)
            return
        }

        setMessage(
            'Password updated successfully! Redirecting to login...'
        )

        await supabase.auth.signOut()

        setTimeout(() => {
            navigate('/')
        }, 1500)
    }

    if (checking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#080d19] text-white">
                Verifying reset link...
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#080d19] px-5 text-white">
            <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-7">

                <h1 className="mb-3 text-2xl font-bold">
                    Reset Your Password
                </h1>

                {!canReset ? (
                    <>
                        <p className="mb-5 text-slate-400">
                            This reset link is invalid or expired.
                            Please request a new password reset email.
                        </p>

                        <button
                            onClick={() => navigate('/')}
                            className="w-full rounded-lg bg-blue-600 py-3 font-semibold"
                        >
                            Back to Login
                        </button>
                    </>
                ) : (
                    <form
                        onSubmit={handleReset}
                        className="space-y-4"
                    >
                        <input
                            type="password"
                            required
                            minLength={6}
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            placeholder="Enter new password"
                            className="w-full rounded-lg bg-slate-800 p-3 text-white"
                        />

                        <input
                            type="password"
                            required
                            minLength={6}
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e.target.value)}
                            placeholder="Confirm new password"
                            className="w-full rounded-lg bg-slate-800 p-3 text-white"
                        />

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-lg bg-blue-600 py-3 font-semibold disabled:opacity-60"
                        >
                            {loading
                                ? 'Updating...'
                                : 'Update Password'}
                        </button>
                    </form>
                )}

                {message && (
                    <p className="mt-4 text-center text-sm text-blue-400">
                        {message}
                    </p>
                )}
            </div>
        </div>
    )
}
