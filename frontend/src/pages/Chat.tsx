
import RobotMascot from '../components/RobotMascot'
import { useEffect, useRef, useState } from 'react'
import {
    Send,
    Plus,
    MessageCircle,
    Trash2,
    Bot,
    User,
    LoaderCircle,
    Mic,
    MicOff,
    Volume2,
    VolumeX,
    PanelLeftClose,
    PanelLeftOpen,
} from 'lucide-react'
import api from '../services/api'
import { supabase } from '../services/supabase'
import { useAuth } from '../context/AuthContext'

type Message = {
    role: 'assistant' | 'user'
    text: string
}

type Conversation = {
    id: string
    title: string
    created_at: string
    updated_at: string
}

type SpeechRecognitionLike = {
    lang: string
    continuous: boolean
    interimResults: boolean
    onresult: ((event: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>
    }) => void) | null
    onerror: ((event: { error: string }) => void) | null
    onend: (() => void) | null
    start: () => void
    stop: () => void
}

type SpeechWindow = Window & {
    SpeechRecognition?: new () => SpeechRecognitionLike
    webkitSpeechRecognition?: new () => SpeechRecognitionLike
}

const welcomeMessage: Message = {
    role: 'assistant',
    text: "Hi! I'm CareerMate, your AI career guidance companion. Tell me about your interests, skills, education, or career goals. How can I help you today?",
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

export default function Chat() {
    const { user } = useAuth()

    const [messages, setMessages] = useState<Message[]>([welcomeMessage])
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [isListening, setIsListening] = useState(false)
    const [voiceError, setVoiceError] = useState('')
    const [historyLoading, setHistoryLoading] = useState(false)
    const [sidebarOpen, setSidebarOpen] = useState(true)

    const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
    const messagesEndRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        return () => {
            recognitionRef.current?.stop()
            window.speechSynthesis?.cancel()
        }
    }, [])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, isLoading])

    // Load conversations belonging to the logged-in user.
    useEffect(() => {
        if (!user) {
            setConversations([])
            setActiveConversationId(null)
            setMessages([welcomeMessage])
            return
        }
        const userId = user.id

        let cancelled = false

        async function loadConversations() {
            setHistoryLoading(true)

            const { data, error } = await supabase
                .from('chat_conversations')
                .select('id, title, created_at, updated_at')
                .eq('user_id', userId)
                .order('updated_at', { ascending: false })

            if (cancelled) return

            if (error) {
                console.error('Could not load chat history:', error.message)
                setVoiceError('Could not load chat history. Please refresh the page.')
            } else {
                setConversations(data ?? [])
            }

            setHistoryLoading(false)
        }

        loadConversations()

        return () => {
            cancelled = true
        }
    }, [user])

    // Voice input.
    function startVoiceInput() {
        setVoiceError('')

        const speechWindow = window as SpeechWindow

        const SpeechRecognition =
            speechWindow.SpeechRecognition ||
            speechWindow.webkitSpeechRecognition

        if (!SpeechRecognition) {
            setVoiceError(
                'Voice input is not supported in this browser. Please use Google Chrome.'
            )
            return
        }

        if (isListening) {
            recognitionRef.current?.stop()
            setIsListening(false)
            return
        }

        try {
            const recognition = new SpeechRecognition()

            recognition.lang = 'en-IN'
            recognition.continuous = false
            recognition.interimResults = false

            recognition.onresult = (event) => {
                const transcript = Array.from(event.results)
                    .map((result) => result[0].transcript)
                    .join(' ')

                setInput((previous) =>
                    previous ? `${previous} ${transcript}` : transcript
                )
            }

            recognition.onerror = (event) => {
                setVoiceError(
                    event.error === 'not-allowed'
                        ? 'Microphone permission denied. Allow microphone access in Chrome.'
                        : 'Voice input failed. Please try again.'
                )
                setIsListening(false)
            }

            recognition.onend = () => setIsListening(false)

            recognitionRef.current = recognition
            recognition.start()
            setIsListening(true)
        } catch {
            setVoiceError('Could not start the microphone. Please try again.')
            setIsListening(false)
        }
    }

    // Read AI response aloud.
    function speakMessage(text: string) {
        if (!('speechSynthesis' in window)) {
            setVoiceError('Voice playback is not supported in this browser.')
            return
        }

        window.speechSynthesis.cancel()

        const utterance = new SpeechSynthesisUtterance(text)

        utterance.lang = /[\u0B80-\u0BFF]/.test(text)
            ? 'ta-IN'
            : 'en-IN'

        utterance.rate = 1
        utterance.pitch = 1

        window.speechSynthesis.speak(utterance)
        setVoiceError('')
    }

    function stopVoice() {
        window.speechSynthesis?.cancel()
    }

    // Create a new conversation.
    async function createNewChat() {
        if (!user || isLoading || historyLoading) return

        setVoiceError('')

        const { data, error } = await supabase
            .from('chat_conversations')
            .insert({
                user_id: user.id,
                title: 'New Chat',
            })
            .select('id, title, created_at, updated_at')
            .single()

        if (error) {
            console.error('New chat creation failed:', error.message)
            setVoiceError('Could not create a new chat. Please try again.')
            return
        }

        stopVoice()
        recognitionRef.current?.stop()

        setIsListening(false)
        setInput('')
        setMessages([welcomeMessage])
        setActiveConversationId(data.id)

        setConversations((old) => [
            data,
            ...old.filter((item) => item.id !== data.id),
        ])
    }

    // Open an existing conversation.
    async function openConversation(conversation: Conversation) {
        if (!user || isLoading || historyLoading) return

        setHistoryLoading(true)
        setVoiceError('')
        setInput('')
        stopVoice()
        recognitionRef.current?.stop()
        setIsListening(false)

        const { data, error } = await supabase
            .from('chat_messages')
            .select('role, content, created_at')
            .eq('conversation_id', conversation.id)
            .eq('user_id', user.id)
            .order('created_at', { ascending: true })

        if (error) {
            console.error('Could not open conversation:', error.message)
            setVoiceError('Could not open this conversation.')
            setHistoryLoading(false)
            return
        }

        const loadedMessages: Message[] = (data ?? []).map((item) => ({
            role: item.role as Message['role'],
            text: item.content,
        }))

        setMessages(
            loadedMessages.length > 0
                ? loadedMessages
                : [welcomeMessage]
        )

        setActiveConversationId(conversation.id)
        setHistoryLoading(false)
    }

    // Delete a conversation.
    async function deleteConversation(id: string) {
        if (!user || isLoading || historyLoading) return

        const confirmed = window.confirm(
            'Are you sure you want to delete this conversation?'
        )

        if (!confirmed) return

        const { error } = await supabase
            .from('chat_conversations')
            .delete()
            .eq('id', id)
            .eq('user_id', user.id)

        if (error) {
            console.error('Could not delete conversation:', error.message)
            setVoiceError('Could not delete this conversation.')
            return
        }

        setConversations((old) =>
            old.filter((item) => item.id !== id)
        )

        if (activeConversationId === id) {
            setActiveConversationId(null)
            setMessages([welcomeMessage])
            setInput('')
        }
    }

    // Send a message and save both messages in Supabase.
    async function sendMessage() {
        const value = input.trim()

        if (!value || isLoading || !user || historyLoading) return

        setIsLoading(true)
        setInput('')
        setVoiceError('')

        const userMessage: Message = {
            role: 'user',
            text: value,
        }

        // Exclude the welcome message from AI conversation history.
        const conversationHistory = messages
            .filter((message) => message !== welcomeMessage)
            .map((message) => ({
                role: message.role,
                content: message.text,
            }))

        let conversationId = activeConversationId

        try {
            // Create a conversation automatically if necessary.
            if (!conversationId) {
                const { data, error } = await supabase
                    .from('chat_conversations')
                    .insert({
                        user_id: user.id,
                        title: value.slice(0, 60),
                    })
                    .select('id, title, created_at, updated_at')
                    .single()

                if (error) throw error

                conversationId = data.id

                setActiveConversationId(data.id)

                setConversations((old) => [
                    data,
                    ...old.filter((item) => item.id !== data.id),
                ])
            }

            // Save the user's message.
            const { error: userSaveError } = await supabase
                .from('chat_messages')
                .insert({
                    conversation_id: conversationId,
                    user_id: user.id,
                    role: 'user',
                    content: value,
                })

            if (userSaveError) throw userSaveError

            setMessages((old) => [...old, userMessage])

            // Call the existing FastAPI/Groq backend.
            const response = await api.post('/chat', {
                message: value,
                history: conversationHistory,
            })


            const reply = response.data.response


            if (typeof reply !== 'string' || !reply.trim()) {
                throw new Error('AI returned an empty response.')
            }

            // Save the assistant response.
            const { error: assistantSaveError } = await supabase
                .from('chat_messages')
                .insert({
                    conversation_id: conversationId,
                    user_id: user.id,
                    role: 'assistant',
                    content: reply,
                })

            if (assistantSaveError) throw assistantSaveError

            setMessages((old) => [
                ...old,
                {
                    role: 'assistant',
                    text: reply,
                },
            ])

            // Update conversation activity and title.
            const updateValues: {
                title?: string
                updated_at: string
            } = {
                updated_at: new Date().toISOString(),
            }

            if (conversationHistory.length === 0) {
                updateValues.title = value.slice(0, 60)
            }

            const {
                data: updatedConversation,
                error: updateError,
            } = await supabase
                .from('chat_conversations')
                .update(updateValues)
                .eq('id', conversationId)
                .eq('user_id', user.id)
                .select('id, title, created_at, updated_at')
                .single()

            if (updateError) {
                console.error(
                    'Conversation update failed:',
                    updateError.message
                )
            } else if (updatedConversation) {
                setConversations((old) => [
                    updatedConversation,
                    ...old.filter(
                        (item) => item.id !== updatedConversation.id
                    ),
                ])
            }
        } catch (error) {
            console.error('CareerMate chat error:', error)

            setMessages((old) => [
                ...old,
                {
                    role: 'assistant',
                    text: 'Sorry! I could not complete your request. Please try again. Your message may already have been saved.',
                },
            ])

            setVoiceError(
                'There was a problem saving or generating your response. Please try again.'
            )
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div>
            <SectionTitle
                eyebrow="YOUR AI COMPANION"
                title="CareerMate AI Chat"
                description="Discuss your career goals, skills, education, and opportunities."
            />

            <div className="panel mx-auto flex h-[75vh] min-h-[550px] max-w-6xl overflow-hidden">

                {/* CONVERSATION SIDEBAR */}
                {sidebarOpen && (
                    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-700/60 bg-slate-950/50">

                        <div className="border-b border-slate-700/60 p-3">
                            <button
                                onClick={createNewChat}
                                disabled={isLoading || historyLoading || !user}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-40"
                            >
                                <Plus size={18} />
                                New Chat
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-3">
                            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                                Your conversations
                            </p>

                            {historyLoading && (
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <LoaderCircle
                                        size={14}
                                        className="animate-spin"
                                    />
                                    Loading history...
                                </div>
                            )}

                            {!historyLoading && conversations.length === 0 && (
                                <p className="text-xs leading-6 text-slate-500">
                                    No previous conversations yet. Start a new chat!
                                </p>
                            )}

                            <div className="space-y-2">
                                {conversations.map((conversation) => (
                                    <div
                                        key={conversation.id}
                                        className={`group flex items-center gap-2 rounded-xl p-2 transition ${activeConversationId === conversation.id
                                            ? 'bg-blue-600/20 text-blue-300'
                                            : 'text-slate-300 hover:bg-slate-800'
                                            }`}
                                    >
                                        <button
                                            onClick={() =>
                                                openConversation(conversation)
                                            }
                                            disabled={isLoading || historyLoading}
                                            className="flex min-w-0 flex-1 items-center gap-2 text-left text-xs disabled:opacity-50"
                                        >
                                            <MessageCircle
                                                size={15}
                                                className="shrink-0"
                                            />

                                            <span className="truncate">
                                                {conversation.title}
                                            </span>
                                        </button>

                                        <button
                                            onClick={() =>
                                                deleteConversation(conversation.id)
                                            }
                                            disabled={isLoading || historyLoading}
                                            title="Delete conversation"
                                            aria-label="Delete conversation"
                                            className="rounded p-1 text-slate-500 opacity-0 transition hover:bg-red-500/20 hover:text-red-400 group-hover:opacity-100 disabled:opacity-40"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </aside>
                )}

                {/* MAIN CHAT */}
                <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

                    {/* CHAT HEADER */}
                    <div className="flex items-center justify-between border-b border-slate-700/60 p-4">

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() =>
                                    setSidebarOpen((old) => !old)
                                }
                                title={
                                    sidebarOpen
                                        ? 'Hide history'
                                        : 'Show history'
                                }
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                            >
                                {sidebarOpen ? (
                                    <PanelLeftClose size={18} />
                                ) : (
                                    <PanelLeftOpen size={18} />
                                )}
                            </button>

                            <RobotMascot mood="happy" style="cartoon" />

                            <div>
                                <p className="text-sm font-semibold">
                                    CareerMate AI
                                </p>

                                <p className="text-xs text-emerald-400">
                                    Groq AI · Voice supported
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={createNewChat}
                            disabled={isLoading || historyLoading || !user}
                            className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 transition hover:bg-slate-800 disabled:opacity-40"
                            title="Start a new conversation"
                        >
                            <Plus size={14} />
                            New Chat
                        </button>
                    </div>

                    {/* CHAT MESSAGES */}
                    <div className="flex-1 space-y-5 overflow-y-auto p-5">

                        {messages.map((message, index) => (
                            <div
                                key={index}
                                className={`flex items-start gap-3 ${message.role === 'user'
                                    ? 'justify-end'
                                    : 'justify-start'
                                    }`}
                            >
                                {message.role === 'assistant' && (
                                    <div className="shrink-0">
                                        <RobotMascot
                                            mood="happy"
                                            style="cartoon"
                                        />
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

                                    <p className="whitespace-pre-wrap">
                                        {message.text}
                                    </p>

                                    {message.role === 'assistant' && (
                                        <div className="mt-3 flex gap-2">
                                            <button
                                                onClick={() =>
                                                    speakMessage(message.text)
                                                }
                                                className="flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-blue-300 hover:bg-slate-800"
                                                title="Read this response aloud"
                                            >
                                                <Volume2 size={14} />
                                                Listen
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="flex items-center gap-3">
                                <RobotMascot
                                    mood="thinking"
                                    style="3d"
                                />

                                <div className="flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-blue-300">
                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />
                                    CareerMate is thinking...
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* VOICE ERROR */}
                    {voiceError && (
                        <p className="px-4 pb-2 text-xs text-red-400">
                            {voiceError}
                        </p>
                    )}

                    {/* MESSAGE INPUT */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault()
                            sendMessage()
                        }}
                        className="flex gap-2 border-t border-slate-700/60 p-4"
                    >
                        <button
                            type="button"
                            onClick={startVoiceInput}
                            disabled={isLoading}
                            aria-label={
                                isListening
                                    ? 'Stop microphone'
                                    : 'Start microphone'
                            }
                            title={
                                isListening
                                    ? 'Stop voice input'
                                    : 'Speak your question'
                            }
                            className={`rounded-xl px-3 text-white transition disabled:opacity-40 ${isListening
                                ? 'bg-red-600 hover:bg-red-500'
                                : 'border border-slate-700 bg-slate-900 hover:bg-slate-800'
                                }`}
                        >
                            {isListening ? (
                                <MicOff size={19} />
                            ) : (
                                <Mic size={19} />
                            )}
                        </button>

                        <input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask anything about your career..."
                            disabled={isLoading || !user}
                            className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm outline-none transition focus:border-blue-500 disabled:opacity-50"
                        />

                        <button
                            type="submit"
                            aria-label="Send message"
                            disabled={
                                !input.trim() ||
                                isLoading ||
                                !user ||
                                historyLoading
                            }
                            className="rounded-xl bg-blue-600 px-4 text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <Send size={19} />
                        </button>

                        <button
                            type="button"
                            onClick={stopVoice}
                            aria-label="Stop voice playback"
                            title="Stop voice playback"
                            className="rounded-xl border border-slate-700 bg-slate-900 px-3 text-slate-300 transition hover:bg-slate-800"
                        >
                            <VolumeX size={19} />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}
