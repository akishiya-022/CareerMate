
import RobotMascot from '../components/RobotMascot'
import { useState } from 'react'
import { Send, Sparkles, RotateCcw, Bot, User, LoaderCircle } from 'lucide-react'
import api from '../services/api'

type Message = {
    role: 'assistant' | 'user'
    text: string
}

function SectionTitle({
    eyebrow,
    title,
    description,
}: {
    eyebrow: string
    title: string
    description: string
}) {
    return (
        <div className="mb-8">
            <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-blue-400">
                {eyebrow}
            </p>
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
                {title}
            </h2>
            <p className="mt-2 text-sm text-slate-400">{description}</p>
        </div>
    )
}

const welcomeMessage: Message = {
    role: 'assistant',
    text: "Hi! I'm CareerMate, your AI career guidance companion. Tell me about your interests, skills, education, or career goals. How can I help you today?",
}

export default function Chat() {
    const [messages, setMessages] = useState<Message[]>([welcomeMessage])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    async function sendMessage() {
        const value = input.trim()
        if (!value || isLoading) return

        const conversationHistory = messages.slice(1).map((message) => ({
            role: message.role,
            content: message.text,
        }))

        setMessages((old) => [...old, { role: 'user', text: value }])
        setInput('')
        setIsLoading(true)

        try {
            const response = await api.post('/chat', {
                message: value,
                history: conversationHistory,
            })

            setMessages((old) => [
                ...old,
                { role: 'assistant', text: response.data.reply },
            ])
        } catch (error) {
            console.error('CareerMate chat error:', error)
            setMessages((old) => [
                ...old,
                {
                    role: 'assistant',
                    text: 'Sorry! I could not connect to my AI brain right now. Please check that the backend and Ollama are running, then try again.',
                },
            ])
        } finally {
            setIsLoading(false)
        }
    }

    function clearChat() {
        if (isLoading) return
        setMessages([welcomeMessage])
        setInput('')
    }

    return (
        <div>
            <SectionTitle
                eyebrow="YOUR AI COMPANION"
                title="CareerMate AI Chat"
                description="Discuss your career goals, skills, education, and opportunities."
            />

            <div className="panel mx-auto flex h-[70vh] min-h-[500px] max-w-4xl flex-col overflow-hidden">

                {/* CHAT HEADER */}
                <div className="flex items-center justify-between border-b border-slate-700/60 p-4">
                    <div className="flex items-center gap-3">
                        <RobotMascot mood="happy" style="cartoon" />
                        <div>
                            <p className="text-sm font-semibold">CareerMate AI</p>
                            <p className="text-xs text-emerald-400">Qwen AI · Connected</p>
                        </div>
                    </div>

                    <button
                        onClick={clearChat}
                        disabled={isLoading}
                        className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 transition hover:bg-slate-800 disabled:opacity-40"
                        title="Clear conversation"
                    >
                        <RotateCcw size={14} />
                        Clear chat
                    </button>
                </div>

                {/* CHAT MESSAGES */}
                <div className="flex-1 space-y-5 overflow-y-auto p-5">
                    {messages.map((message, index) => (
                        <div
                            key={index}
                            className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'
                                }`}
                        >
                            {message.role === 'assistant' && (
                                <div className="shrink-0">
                                    <RobotMascot mood="happy" style="cartoon" />
                                </div>
                            )}

                            <div
                                className={`max-w-[85%] rounded-2xl p-4 text-sm leading-7 ${message.role === 'user'
                                        ? 'bg-blue-600 text-white'
                                        : 'border border-slate-700 bg-slate-900 text-slate-200'
                                    }`}
                            >
                                <div className="mb-1 flex items-center gap-2 text-xs font-semibold opacity-70">
                                    {message.role === 'assistant' ? (
                                        <>
                                            <Bot size={13} />
                                            CareerMate
                                        </>
                                    ) : (
                                        <>
                                            <User size={13} />
                                            You
                                        </>
                                    )}
                                </div>
                                <p className="whitespace-pre-wrap">{message.text}</p>
                            </div>
                        </div>
                    ))}

                    {/* AI THINKING INDICATOR */}
                    {isLoading && (
                        <div className="flex items-center gap-3">
                            <RobotMascot mood="thinking" style="3d" />
                            <div className="flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-blue-300">
                                <LoaderCircle size={16} className="animate-spin" />
                                CareerMate is thinking...
                            </div>
                        </div>
                    )}
                </div>

                {/* MESSAGE INPUT */}
                <form
                    onSubmit={(e) => {
                        e.preventDefault()
                        sendMessage()
                    }}
                    className="flex gap-3 border-t border-slate-700/60 p-4"
                >
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask anything about your career..."
                        disabled={isLoading}
                        className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm outline-none transition focus:border-blue-500 disabled:opacity-50"
                    />

                    <button
                        type="submit"
                        aria-label="Send message"
                        disabled={!input.trim() || isLoading}
                        className="rounded-xl bg-blue-600 px-4 text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Send size={19} />
                    </button>
                </form>
            </div>
        </div>
    )
}
