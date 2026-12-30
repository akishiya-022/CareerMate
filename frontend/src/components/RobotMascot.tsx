
import { useState } from 'react'

type RobotMascotProps = {
    mood?: 'happy' | 'thinking' | 'guiding' | 'sad' | 'surprised'
    style?: 'cartoon' | '3d'
}

const emojiCollections = {
    happy: ['🥰', '😊', '😍', '🤗', '🥳', '😎', '🤩', '😋', '🐣', '🐰'],
    thinking: ['🤔', '🧐', '🧠', '💡', '📚', '🔍'],
    guiding: ['🌟', '⭐', '🚀', '💪', '🎯', '🦋'],
    sad: ['🥺', '😢', '🤗', '💗'],
    surprised: ['😮', '😲', '🤩', '🙀', '😯'],
}

export default function RobotMascot({
    mood = 'happy',
    style = 'cartoon',
}: RobotMascotProps) {
    const emojis = emojiCollections[mood]
    const [emojiIndex, setEmojiIndex] = useState(0)

    const emoji = emojis[emojiIndex % emojis.length]

    return (
        <div
            title={`CareerMate is ${mood}`}
            onClick={() =>
                setEmojiIndex((previous) => previous + 1)
            }
            className={`flex h-12 w-12 shrink-0 cursor-pointer
                items-center justify-center rounded-2xl
                bg-gradient-to-br from-pink-100 via-purple-100 to-sky-100
                text-3xl shadow-md animate-cm-float
                ${style === '3d' ? 'shadow-purple-200' : ''}`}
        >
            {emoji}
        </div>
    )
}
