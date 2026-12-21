
type RobotMascotProps = {
    mood?: 'happy' | 'thinking' | 'guiding' | 'sad' | 'surprised'
    style?: 'cartoon' | '3d'
}

export default function RobotMascot({
    mood = 'happy',
    style = 'cartoon',
}: RobotMascotProps) {
    const eyes = {
        happy: '⌒  ⌒',
        thinking: '•  •',
        guiding: '◕  ◕',
        sad: '﹀  ﹀',
        surprised: 'O  O',
    }

    return (
        <div
            title={`CareerMate is ${mood}`}
            className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] border-2 border-sky-200 bg-gradient-to-br from-white to-sky-200 shadow-md ${style === '3d' ? 'shadow-sky-400/30' : ''
                } animate-cm-float`}
        >
            <div className="absolute -top-2 h-3 w-5 rounded-t-full border border-sky-200 bg-violet-400" />

            <div className="absolute -left-2 h-4 w-2 rounded-full bg-sky-400" />
            <div className="absolute -right-2 h-4 w-2 rounded-full bg-sky-400" />

            <div className="flex h-6 w-8 items-center justify-center rounded-lg bg-slate-800 text-[11px] font-bold tracking-tighter text-cyan-300">
                {eyes[mood]}
            </div>

            <div className="absolute -bottom-1 flex gap-2">
                <span className="h-2 w-2 rounded-full bg-sky-500" />
                <span className="h-2 w-2 rounded-full bg-sky-500" />
            </div>
        </div>
    )
}
