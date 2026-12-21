
import { useState } from 'react'
import {
    UserRound,
    GraduationCap,
    BriefcaseBusiness,
    Save,
    CheckCircle2,
} from 'lucide-react'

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

function loadProfile(): ProfileData {
    try {
        const saved = localStorage.getItem('careermate_profile')
        return saved ? { ...emptyProfile, ...JSON.parse(saved) } : emptyProfile
    } catch {
        return emptyProfile
    }
}

export default function Profile() {
    const [profile, setProfile] = useState<ProfileData>(loadProfile)
    const [saved, setSaved] = useState(false)

    function handleChange(
        field: keyof ProfileData,
        value: string
    ) {
        setProfile((previous) => ({
            ...previous,
            [field]: value,
        }))
        setSaved(false)
    }

    function handleSave() {
        try {
            localStorage.setItem(
                'careermate_profile',
                JSON.stringify(profile)
            )
            setSaved(true)
        } catch {
            setSaved(false)
            alert('Unable to save your profile in this browser.')
        }
    }

    return (
        <div className="max-w-4xl space-y-8">

            <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-blue-400">
                    YOUR PERSONAL SPACE
                </p>

                <h1 className="text-3xl font-bold">
                    My Profile
                </h1>

                <p className="mt-2 text-sm text-slate-400">
                    Manage your personal information, education and career goals.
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
                            Full Name
                        </label>
                        <input
                            value={profile.fullName}
                            onChange={(e) => handleChange('fullName', e.target.value)}
                            placeholder="Enter your full name"
                            className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={profile.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            placeholder="Enter your email"
                            className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Phone Number
                        </label>
                        <input
                            value={profile.phone}
                            onChange={(e) => handleChange('phone', e.target.value)}
                            placeholder="Enter your phone number"
                            className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold">
                            Location
                        </label>
                        <input
                            value={profile.location}
                            onChange={(e) => handleChange('location', e.target.value)}
                            placeholder="City, State"
                            className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white outline-none focus:border-blue-500"
                        />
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
                                onChange={(e) => handleChange('education', e.target.value)}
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
                                onChange={(e) => handleChange('qualification', e.target.value)}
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
                                onChange={(e) => handleChange('college', e.target.value)}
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
                                onChange={(e) => handleChange('careerInterest', e.target.value)}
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
                                onChange={(e) => handleChange('experience', e.target.value)}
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
                                onChange={(e) => handleChange('skills', e.target.value)}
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
                                onChange={(e) => handleChange('bio', e.target.value)}
                                rows={4}
                                placeholder="Write a short introduction about yourself..."
                                className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white outline-none focus:border-blue-500"
                            />
                        </div>

                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 border-t border-slate-700 pt-6">

                    <button
                        onClick={handleSave}
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold hover:bg-blue-500"
                    >
                        <Save size={17} />
                        Save Profile
                    </button>

                    {saved && (
                        <p className="flex items-center gap-2 text-sm text-emerald-400">
                            <CheckCircle2 size={18} />
                            Profile saved successfully!
                        </p>
                    )}

                </div>

            </div>
        </div>
    )
}
