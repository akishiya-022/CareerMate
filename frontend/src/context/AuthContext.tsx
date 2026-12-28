
import React, {
    createContext,
    useContext,
    useEffect,
    useState,
} from 'react'

import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../services/supabase'

type AuthContextType = {
    user: User | null
    session: Session | null
    loading: boolean
    signOut: () => Promise<void>
    updateProfile: (
        updates: Record<string, unknown>
    ) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [session, setSession] = useState<Session | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let mounted = true

        const initializeAuth = async () => {
            const { data, error } = await supabase.auth.getSession()

            if (!mounted) return

            if (error) {
                console.error('Session error:', error.message)
            }

            setSession(data.session)
            setUser(data.session?.user ?? null)
            setLoading(false)
        }

        initializeAuth()

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!mounted) return

            setSession(session)
            setUser(session?.user ?? null)
            setLoading(false)
        })

        return () => {
            mounted = false
            subscription.unsubscribe()
        }
    }, [])

    const signOut = async () => {
        const { error } = await supabase.auth.signOut()

        if (error) throw error
    }

    const updateProfile = async (
        updates: Record<string, unknown>
    ) => {
        const { data, error } = await supabase.auth.updateUser({
            data: updates,
        })

        if (error) throw error

        if (data.user) {
            setUser(data.user)
        }
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                session,
                loading,
                signOut,
                updateProfile,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider')
    }

    return context
}
