
import { useState } from 'react'
import type { ChangeEvent } from 'react'
import {
    Upload, FileText, CheckCircle2, AlertCircle, Loader2,
    Brain, Sparkles, BriefcaseBusiness, TrendingUp,
    Target, Award, Lightbulb, CalendarDays,
    ChevronDown, ChevronUp
} from 'lucide-react'
import api from '../services/api'
import { supabase } from '../services/supabase'
import { useAuth } from '../context/AuthContext'

type ResumeAnalysis = {
    filename?: string
    file_type: string
    word_count: number
    extracted_text: string
    total_skills_found: number
    extracted_skills: string[]
    summary: string

    origin_analysis: {
        ai_writing: {
            status: string
            indicator_count: number
            indicators: string[]
        }
        template_usage: {
            status: string
            indicator_count: number
            indicators: string[]
            matched_sections: string[]
            placeholder_text_found: string[]
        }
        limitations: string
    }

    ai_analysis: {
        resume_score: number
        score_explanation: string
        professional_summary: string
        strengths: string[]
        job_recommendations: {
            job_title: string
            match_percentage: number
            why_match: string
            missing_skills: string[]
            recommended_level: string
        }[]
        skill_gaps: {
            skill: string
            priority: string
            reason: string
        }[]
        career_improvements: {
            area: string
            suggestion: string
        }[]
        resume_improvements: {
            section: string
            issue: string
            recommendation: string
        }[]
        recommended_projects: {
            project: string
            description: string
        }[]
        career_roadmap: {
            period: string
            tasks: string[]
        }[]
    }
}

const panel = "rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0b1425]"
const heading = "text-lg font-bold text-slate-900 dark:text-white"
const muted = "text-sm text-slate-600 dark:text-slate-400"

function SectionTitle({ icon: Icon, children }: any) {
    return (
        <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/10 p-2.5">
                <Icon className="text-blue-600 dark:text-blue-400" size={21} />
            </div>
            <h2 className={heading}>{children}</h2>
        </div>
    )
}

export default function Resume() {
    const { user } = useAuth()

    const [file, setFile] = useState<File | null>(null)
    const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [saved, setSaved] = useState(false)
    const [showText, setShowText] = useState(false)

    function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
        const selectedFile = event.target.files?.[0]

        setAnalysis(null)
        setError('')
        setSaved(false)

        if (!selectedFile) {
            setFile(null)
            return
        }

        if (selectedFile.type !== 'application/pdf') {
            setFile(null)
            setError('Please select a PDF file.')
            return
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            setFile(null)
            setError('File size must be less than 5 MB.')
            return
        }

        setFile(selectedFile)
    }

    async function analyzeResume() {
        if (!file) {
            setError('Please select your resume first.')
            return
        }

        if (!user) {
            setError('Please log in to analyse and save your resume.')
            return
        }

        setLoading(true)
        setError('')
        setAnalysis(null)
        setSaved(false)

        const formData = new FormData()
        formData.append('file', file)

        try {
            // Step 1: Get AI analysis from FastAPI.
            const response = await api.post('/resume/analyze', formData)

            const result = response.data as ResumeAnalysis

            if (!result?.ai_analysis) {
                throw new Error('AI analysis was not returned by the backend.')
            }

            if (!result?.origin_analysis) {
                throw new Error(
                    'Resume origin analysis was not returned. Please check the backend deployment.'
                )
            }

            // Step 2: Display the analysis.
            setAnalysis(result)

            // Step 3: Save the analysis in Supabase.
            const { error: saveError } = await supabase
                .from('resume_analyses')
                .insert({
                    user_id: user.id,
                    file_name: file.name,
                    analysis_data: result,
                })

            if (saveError) {
                console.error('Resume analysis save error:', saveError)

                setError(
                    `Analysis completed, but saving failed: ${saveError.message}`
                )
                return
            }

            setSaved(true)

        } catch (err: any) {
            console.error('Resume analysis error:', err)

            setError(
                err.response?.data?.detail ||
                err.message ||
                'Unable to analyze your resume. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    const ai = analysis?.ai_analysis

    return (
        <div className="space-y-8">

            {/* Page Heading */}
            <div>
                <div className="mb-3 flex items-center gap-2 text-blue-600 dark:text-blue-400">
                    <Brain size={20} />
                    <span className="text-sm font-semibold uppercase tracking-wider">
                        Career Intelligence
                    </span>
                </div>

                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                    AI Resume Analyzer
                </h1>

                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Discover your career opportunities, improve your skills and build a professional resume with AI.
                </p>
            </div>

            {/* Upload */}
            <section className={panel}>
                <SectionTitle icon={Upload}>Upload Your Resume</SectionTitle>

                <p className={`${muted} mb-5`}>
                    Upload your PDF resume. Qwen AI will analyse your skills, career opportunities and improvement areas.
                </p>

                <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-blue-500 dark:border-slate-700 dark:bg-[#080d19]">
                    <Upload size={38} className="mb-4 text-blue-500 dark:text-blue-400" />

                    <span className="font-semibold text-slate-900 dark:text-white">
                        Click to select your resume
                    </span>

                    <span className="mt-2 text-sm text-slate-500">
                        PDF format only · Maximum 5 MB
                    </span>

                    <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={handleFileChange}
                        className="hidden"
                    />
                </label>

                {file && (
                    <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#080d19]">
                        <FileText className="text-blue-500" size={28} />

                        <div className="min-w-0 flex-1">
                            <p className="truncate font-medium text-slate-900 dark:text-white">
                                {file.name}
                            </p>
                            <p className="text-xs text-slate-500">
                                {(file.size / 1024).toFixed(1)} KB
                            </p>
                        </div>

                        <CheckCircle2 className="text-emerald-500" />
                    </div>
                )}

                <button
                    onClick={analyzeResume}
                    disabled={!file || loading}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? (
                        <>
                            <Loader2 size={19} className="animate-spin" />
                            Qwen AI is analysing your resume...
                        </>
                    ) : (
                        <>
                            <Sparkles size={19} />
                            Analyse My Resume with AI
                        </>
                    )}
                </button>

                {error && (
                    <p className="mt-4 flex items-center gap-2 text-sm text-red-500">
                        <AlertCircle size={17} />
                        {error}
                    </p>
                )}

                {saved && (
                    <p className="mt-4 flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 size={17} />
                        Your resume analysis has been saved successfully!
                    </p>
                )}
            </section>

            {analysis && ai && (
                <div className="space-y-6">

                    {/* Resume Statistics */}
                    <section className="grid gap-4 sm:grid-cols-3">
                        {[
                            { label: 'Resume Words', value: analysis.word_count, icon: FileText },
                            { label: 'Skills Detected', value: analysis.total_skills_found, icon: Brain },
                            { label: 'Resume Score', value: `${ai.resume_score}/100`, icon: Award }
                        ].map((item) => (
                            <div key={item.label} className={panel}>
                                <item.icon className="mb-3 text-blue-500" size={24} />
                                <p className={muted}>{item.label}</p>
                                <h3 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                                    {item.value}
                                </h3>
                            </div>
                        ))}
                    </section>

                    {/* Resume Score */}
                    <section className={panel}>
                        <SectionTitle icon={Award}>Your Resume Score</SectionTitle>

                        <div className="flex flex-col items-center gap-4 sm:flex-row">
                            <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-full border-[10px] border-blue-500/20">
                                <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                                    {ai.resume_score}
                                </span>
                            </div>

                            <div className="flex-1">
                                <p className={muted}>
                                    {ai.score_explanation}
                                </p>
                                <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                                    <div
                                        className="h-full rounded-full bg-blue-600"
                                        style={{
                                            width: `${Math.max(0, Math.min(100, Number(ai.resume_score) || 0))}%`
                                        }}
                                    />
                                </div>
                                <p className="mt-2 text-xs text-slate-500">
                                    AI-generated estimate, not an official ATS score.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* AI and Template Detection */}
                    <section className={panel}>
                        <SectionTitle icon={Brain}>
                            AI & Resume Template Detection
                        </SectionTitle>

                        <p className={`${muted} mb-5`}>
                            CareerMate checks your resume for AI-style writing
                            patterns and template-style formatting indicators.
                        </p>

                        <div className="grid gap-4 sm:grid-cols-2">

                            {/* AI Writing */}
                            <div className="rounded-xl border border-slate-200 p-5 dark:border-slate-700">
                                <div className="mb-3 flex items-center gap-2">
                                    <Brain className="text-purple-500" size={22} />
                                    <h3 className="font-semibold text-slate-900 dark:text-white">
                                        AI Writing Indicators
                                    </h3>
                                </div>

                                <p className="text-sm font-medium text-purple-600 dark:text-purple-400">
                                    {analysis.origin_analysis.ai_writing.status}
                                </p>

                                <p className={`mt-2 ${muted}`}>
                                    {analysis.origin_analysis.ai_writing.indicator_count}
                                    {' '}indicators found
                                </p>

                                {analysis.origin_analysis.ai_writing.indicators.length > 0 ? (
                                    <ul className="mt-4 space-y-2">
                                        {analysis.origin_analysis.ai_writing.indicators.map(
                                            (item, index) => (
                                                <li
                                                    key={index}
                                                    className="text-sm leading-6 text-slate-600 dark:text-slate-400"
                                                >
                                                    • {item}
                                                </li>
                                            )
                                        )}
                                    </ul>
                                ) : (
                                    <p className={`mt-3 ${muted}`}>
                                        No strong AI-style writing patterns were identified.
                                    </p>
                                )}
                            </div>

                            {/* Template Detection */}
                            <div className="rounded-xl border border-slate-200 p-5 dark:border-slate-700">
                                <div className="mb-3 flex items-center gap-2">
                                    <FileText className="text-blue-500" size={22} />
                                    <h3 className="font-semibold text-slate-900 dark:text-white">
                                        Template Indicators
                                    </h3>
                                </div>

                                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                                    {analysis.origin_analysis.template_usage.status}
                                </p>

                                <p className={`mt-2 ${muted}`}>
                                    {analysis.origin_analysis.template_usage.indicator_count}
                                    {' '}indicators found
                                </p>

                                {analysis.origin_analysis.template_usage.indicators.length > 0 ? (
                                    <ul className="mt-4 space-y-2">
                                        {analysis.origin_analysis.template_usage.indicators.map(
                                            (item, index) => (
                                                <li
                                                    key={index}
                                                    className="text-sm leading-6 text-slate-600 dark:text-slate-400"
                                                >
                                                    • {item}
                                                </li>
                                            )
                                        )}
                                    </ul>
                                ) : (
                                    <p className={`mt-3 ${muted}`}>
                                        No strong template indicators were identified.
                                    </p>
                                )}

                                {analysis.origin_analysis.template_usage.placeholder_text_found.length > 0 && (
                                    <p className="mt-3 text-sm text-amber-600 dark:text-amber-400">
                                        Unedited placeholder text may remain in this resume.
                                    </p>
                                )}

                                {analysis.origin_analysis.template_usage.matched_sections.length > 0 && (
                                    <div className="mt-4">
                                        <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Standard sections identified
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {analysis.origin_analysis.template_usage.matched_sections.map(
                                                (section, index) => (
                                                    <span
                                                        key={index}
                                                        className="rounded-lg bg-blue-50 px-2 py-1 text-xs text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                                                    >
                                                        {section}
                                                    </span>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-5 rounded-xl bg-amber-50 p-4 dark:bg-amber-500/10">
                            <p className="text-sm leading-6 text-amber-800 dark:text-amber-300">
                                <strong>Important:</strong>{' '}
                                {analysis.origin_analysis.limitations}
                            </p>
                        </div>
                    </section>

                    {/* Professional Summary */}
                    <section className={panel}>
                        <SectionTitle icon={Sparkles}>Professional Summary</SectionTitle>
                        <p className="leading-8 text-slate-700 dark:text-slate-300">
                            {ai.professional_summary}
                        </p>
                    </section>

                    {/* Strengths */}
                    <section className={panel}>
                        <SectionTitle icon={CheckCircle2}>Your Strengths</SectionTitle>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {ai.strengths?.map((strength, index) => (
                                <div key={index} className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
                                    <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" size={19} />
                                    <p className="text-sm text-slate-700 dark:text-slate-300">{strength}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Job Recommendations */}
                    <section className={panel}>
                        <SectionTitle icon={BriefcaseBusiness}>Jobs Suitable for You</SectionTitle>

                        <div className="space-y-4">
                            {ai.job_recommendations?.map((job, index) => (
                                <div key={index} className="rounded-xl border border-slate-200 p-5 dark:border-slate-700">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <h3 className="font-bold text-slate-900 dark:text-white">
                                                {job.job_title}
                                            </h3>
                                            <p className="mt-1 text-xs text-slate-500">
                                                {job.recommended_level}
                                            </p>
                                        </div>

                                        <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                                            {job.match_percentage}% match
                                        </span>
                                    </div>

                                    <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
                                        {job.why_match}
                                    </p>

                                    {job.missing_skills?.length > 0 && (
                                        <div className="mt-4">
                                            <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                Skills to improve
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {job.missing_skills.map((skill, i) => (
                                                    <span key={i} className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Skill Gaps */}
                    <section className={panel}>
                        <SectionTitle icon={Target}>Skills You Need to Improve</SectionTitle>

                        <div className="space-y-3">
                            {ai.skill_gaps?.map((gap, index) => (
                                <div key={index} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h3 className="font-semibold text-slate-900 dark:text-white">
                                            {gap.skill}
                                        </h3>
                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${gap.priority?.toLowerCase() === 'high'
                                            ? 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-300'
                                            : gap.priority?.toLowerCase() === 'medium'
                                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'
                                                : 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300'
                                            }`}>
                                            {gap.priority} Priority
                                        </span>
                                    </div>
                                    <p className={`mt-2 ${muted}`}>{gap.reason}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Career Improvements */}
                    <section className={panel}>
                        <SectionTitle icon={TrendingUp}>Career Improvement Plan</SectionTitle>

                        <div className="grid gap-4 sm:grid-cols-2">
                            {ai.career_improvements?.map((item, index) => (
                                <div key={index} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                                    <h3 className="font-semibold text-slate-900 dark:text-white">
                                        {item.area}
                                    </h3>
                                    <p className={`mt-2 leading-6 ${muted}`}>
                                        {item.suggestion}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Resume Improvements */}
                    <section className={panel}>
                        <SectionTitle icon={FileText}>Make Your Resume Professional</SectionTitle>

                        <div className="space-y-4">
                            {ai.resume_improvements?.map((item, index) => (
                                <div key={index} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                                    <h3 className="font-semibold text-slate-900 dark:text-white">
                                        {item.section}
                                    </h3>
                                    <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                        Issue: {item.issue}
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-emerald-700 dark:text-emerald-400">
                                        Recommendation: {item.recommendation}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Projects */}
                    <section className={panel}>
                        <SectionTitle icon={Lightbulb}>Projects You Should Build</SectionTitle>

                        <div className="grid gap-4 sm:grid-cols-2">
                            {ai.recommended_projects?.map((project, index) => (
                                <div key={index} className="rounded-xl bg-purple-50 p-4 dark:bg-purple-500/10">
                                    <h3 className="font-semibold text-slate-900 dark:text-white">
                                        {project.project}
                                    </h3>
                                    <p className={`mt-2 leading-6 ${muted}`}>
                                        {project.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Roadmap */}
                    <section className={panel}>
                        <SectionTitle icon={CalendarDays}>Your 90-Day Career Roadmap</SectionTitle>

                        <div className="space-y-5">
                            {ai.career_roadmap?.map((period, index) => (
                                <div key={index} className="relative border-l-2 border-blue-500 pl-6">
                                    <div className="absolute -left-[7px] top-1 h-3 w-3 rounded-full bg-blue-500" />
                                    <h3 className="font-bold text-slate-900 dark:text-white">
                                        {period.period}
                                    </h3>
                                    <ul className="mt-3 space-y-2">
                                        {period.tasks?.map((task, i) => (
                                            <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                                                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-500" />
                                                {task}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Existing Skills */}
                    <section className={panel}>
                        <SectionTitle icon={Brain}>Skills Found in Your Resume</SectionTitle>

                        <div className="flex flex-wrap gap-2">
                            {analysis.extracted_skills.map((skill) => (
                                <span key={skill} className="rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-2 text-sm font-medium text-blue-700 dark:text-blue-300">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </section>

                    {/* Extracted Text */}
                    <section className={panel}>
                        <button
                            onClick={() => setShowText(!showText)}
                            className="flex w-full items-center justify-between gap-3 text-left"
                        >
                            <span className="font-semibold text-slate-900 dark:text-white">
                                Extracted Resume Text
                            </span>
                            {showText ? <ChevronUp /> : <ChevronDown />}
                        </button>

                        {showText && (
                            <pre className="mt-4 max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-700 dark:bg-[#080d19] dark:text-slate-400">
                                {analysis.extracted_text}
                            </pre>
                        )}
                    </section>

                    <p className="text-center text-xs text-slate-500">
                        AI recommendations are guidance, not guaranteed job eligibility.
                        Resume origin indicators are not proof of AI use or template use.
                        Review all suggestions before making career decisions.
                    </p>

                </div>
            )}
        </div>
    )
}
