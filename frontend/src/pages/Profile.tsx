
import { useEffect, useState } from 'react'
import {
    UserRound,
    GraduationCap,
    BriefcaseBusiness,
    Save,
    CheckCircle2,
    Loader2,
    MapPin,
    Mail,
    Phone,
    Sparkles,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { supabase } from '../services/supabase'

type ProfileData = {
    fullName: string
    email: string
    phone: string
    location: string
    education: string
    qualification: string
    college: string
    careerInterest: string
    experience: string
    skills: string
    bio: string
}

const emptyProfile: ProfileData = {
    fullName: '',
    email: '',
    phone: '',
    location: '',
    education: '',
    qualification: '',
    college: '',
    careerInterest: '',
    experience: 'Fresher',
    skills: '',
    bio: '',
}

export default function Profile() {
    const { user, loading, updateProfile } = useAuth()

    const [profile, setProfile] = useState<ProfileData>(emptyProfile)
    const [saved, setSaved] = useState(false)
    const [saving, setSaving] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')

    // Load student profile from Supabase
    useEffect(() => {
        let active = true

        async function loadStudentProfile() {
            if (!user) {
                setProfile(emptyProfile)
                return
            }

            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .maybeSingle()

            if (!active) return

            if (error) {
                console.error('Profile loading failed:', error)
                setErrorMessage(error.message)
                return
            }

            const authName =
                user.user_metadata?.full_name ||
                user.user_metadata?.name ||
                user.email?.split('@')[0] ||
                ''

            setProfile({
                fullName: data?.full_name || authName,
                email: user.email || '',
                phone: data?.phone || '',
                location: data?.location || '',
                education: data?.education || '',
                qualification: data?.qualification || '',
                college: data?.college || '',
                careerInterest: data?.career_interest || '',
                experience: data?.experience || 'Fresher',
                skills: data?.skills || '',
                bio: data?.bio || '',
            })
        }

        if (!loading) {
            loadStudentProfile()
        }

        return () => {
            active = false
        }
    }, [user, loading])

    function handleChange(
        field: keyof ProfileData,
        value: string
    ) {
        setProfile(previous => ({
            ...previous,
            [field]: value,
        }))

        setSaved(false)
        setErrorMessage('')
    }

    // Calculate profile completion
    const completionFields = [
        profile.fullName,
        profile.phone,
        profile.location,
        profile.education,
        profile.qualification,
        profile.college,
        profile.careerInterest,
        profile.skills,
        profile.bio,
    ]

    const completedFields = completionFields.filter(
        field => field.trim().length > 0
    ).length

    const completionPercentage = Math.round(
        (completedFields / completionFields.length) * 100
    )

    // Save profile to Supabase
    async function handleSave() {
        if (!user) {
            setErrorMessage('Please login to save your profile.')
            return
        }

        if (!profile.fullName.trim()) {
            setErrorMessage('Please enter your full name.')
            return
        }

        setSaving(true)
        setSaved(false)
        setErrorMessage('')

        try {
            const fullName = profile.fullName.trim()

            const { error } = await supabase
                .from('profiles')
                .upsert({
                    id: user.id,
                    full_name: fullName,
                    email: user.email || '',
                    phone: profile.phone.trim(),
                    location: profile.location.trim(),
                    education: profile.education,
                    qualification: profile.qualification.trim(),
                    college: profile.college.trim(),
                    career_interest: profile.careerInterest.trim(),
                    experience: profile.experience,
                    skills: profile.skills.trim(),
                    bio: profile.bio.trim(),
                    updated_at: new Date().toISOString(),
                }, {
                    onConflict: 'id',
                })

            if (error) throw error

            // Keep authentication metadata in sync
            if (user.user_metadata?.full_name !== fullName) {
                await updateProfile({
                    full_name: fullName,
                })
            }

            setProfile(previous => ({
                ...previous,
                fullName,
                email: user.email || '',
            }))

            window.dispatchEvent(
                new CustomEvent('careermate-profile-updated', {
                    detail: { userId: user.id },
                })
            )

            setSaved(true)

        } catch (error) {
            console.error('Profile save failed:', error)

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : 'Unable to save your profile. Please try again.'
            )
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center gap-3">
                <Loader2 className="animate-spin text-blue-500" />
                <p className="text-sm text-slate-400">
                    Loading your profile...
                </p>
            </div>
        )
    }

    if (!user) {
        return (
            <div className="panel p-8 text-center">
                <UserRound size={35} className="mx-auto mb-3 text-blue-400" />
                <h2 className="text-xl font-bold">Login Required</h2>
                <p className="mt-2 text-sm text-slate-400">
                    Please log in to view your student profile.
                </p>
            </div>
        )
    }

    return (
        <div className="max-w-4xl space-y-8">
            <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-blue-400">
                    YOUR PERSONAL SPACE
                </p>
                <h1 className="text-3xl font-bold">My Profile</h1>
                <p className="mt-2 text-sm text-slate-400">
                    Welcome, {profile.fullName || 'Student'}!
                    Manage your personal information, education and career goals.
                </p>
            </div>

            <div className="panel space-y-4 p-5">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                            <Sparkles size={22} />
                        </div>
                        <div>
                            <h2 className="font-bold">Profile Completion</h2>
                            <p className="text-xs text-slate-400">
                                Complete your details to get better career recommendations.
                            </p>
                        </div>
                    </div>
                    <span className="text-xl font-bold text-blue-400">
                        {completionPercentage}%
                    </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-700">
                    <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-500"
                        style={{ width: `${completionPercentage}%` }}
                    />
                </div>

                <p className="text-xs text-slate-400">
                    {completedFields} of {completionFields.length} profile sections completed.
                </p>
            </div>

            <div className="panel space-y-6 p-6 md:p-8">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                        <UserRound size={24} />
                    </div>
                    <div>
                        <h2 className="font-bold">Personal Information</h2>
                        <p className="text-xs text-slate-400">
                            Tell us a little about yourself.
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Full Name *
                        </label>
                        <input
                            value={profile.fullName}
                            onChange={e => handleChange('fullName', e.target.value)}
                            placeholder="Enter your full name"
                            className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Email Address
                        </label>
                        <div className="relative">
                            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input
                                type="email"
                                value={profile.email}
                                readOnly
                                className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 pl-10 text-sm text-slate-400 outline-none"
                            />
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            Your registered login email.
                        </p>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Phone Number
                        </label>
                        <div className="relative">
                            <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input
                                value={profile.phone}
                                onChange={e => handleChange('phone', e.target.value)}
                                placeholder="Enter your phone number"
                                className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 pl-10 text-sm text-white outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Location
                        </label>
                        <div className="relative">
                            <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input
                                value={profile.location}
                                onChange={e => handleChange('location', e.target.value)}
                                placeholder="City, State"
                                className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 pl-10 text-sm text-white outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>
                </div>

                <div className="border-t border-slate-700 pt-6">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="rounded-xl bg-purple-500/10 p-3 text-purple-400">
                            <GraduationCap size={24} />
                        </div>
                        <div>
                            <h2 className="font-bold">Education Details</h2>
                            <p className="text-xs text-slate-400">
                                Add your academic background.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Education Level
                            </label>
                            <select
                                value={profile.education}
                                onChange={e => handleChange('education', e.target.value)}
                                className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white outline-none focus:border-blue-500"
                            >
                                <option value="">Select education level</option>
                                <option>Higher Secondary</option>
                                <option>Diploma</option>
                                <option>Undergraduate</option>
                                <option>Postgraduate</option>
                                <option>Doctorate</option>
                                <option>Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Degree / Qualification
                            </label>
                            <input
                                value={profile.qualification}
                                onChange={e => handleChange('qualification', e.target.value)}
                                placeholder="Example: B.Tech Computer Science"
                                className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white outline-none focus:border-blue-500"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-semibold">
                                College / Institution
                            </label>
                            <input
                                value={profile.college}
                                onChange={e => handleChange('college', e.target.value)}
                                placeholder="Enter your college or institution"
                                className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>
                </div>

                <div className="border-t border-slate-700 pt-6">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
                            <BriefcaseBusiness size={24} />
                        </div>
                        <div>
                            <h2 className="font-bold">Career Information</h2>
                            <p className="text-xs text-slate-400">
                                Help us understand your career goals.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Career Interest
                            </label>
                            <input
                                value={profile.careerInterest}
                                onChange={e => handleChange('careerInterest', e.target.value)}
                                placeholder="Example: Data Analyst, Web Developer"
                                className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Experience Level
                            </label>
                            <select
                                value={profile.experience}
                                onChange={e => handleChange('experience', e.target.value)}
                                className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white outline-none focus:border-blue-500"
                            >
                                <option>Fresher</option>
                                <option>Less than 1 year</option>
                                <option>1–2 years</option>
                                <option>3–5 years</option>
                                <option>More than 5 years</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Your Skills
                            </label>
                            <textarea
                                value={profile.skills}
                                onChange={e => handleChange('skills', e.target.value)}
                                rows={3}
                                placeholder="Example: Python, SQL, Excel, Communication"
                                className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                About Me
                            </label>
                            <textarea
                                value={profile.bio}
                                onChange={e => handleChange('bio', e.target.value)}
                                rows={4}
                                placeholder="Write a short introduction about yourself..."
                                className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>
                </div>

                <div className="border-t border-slate-700 pt-6">
                    {errorMessage && (
                        <p role="alert" className="mb-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
                            {errorMessage}
                        </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? (
                                <>
                                    <Loader2 size={17} className="animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save size={17} />
                                    Save Profile
                                </>
                            )}
                        </button>

                        {saved && (
                            <p role="status" className="flex items-center gap-2 text-sm text-emerald-400">
                                <CheckCircle2 size={18} />
                                Profile saved successfully!
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
