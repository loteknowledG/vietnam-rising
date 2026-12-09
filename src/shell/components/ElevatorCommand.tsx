import { ArrowDown, ArrowUp } from 'lucide-react'
import type { RefObject } from 'react'

interface ElevatorCommandProps {
    direction: 'up' | 'down'
    tone: 'amber' | 'cyan' | 'lime'
    floors: RefObject<HTMLDivElement | null>
    hasJobs: boolean
}

const tones = {
    amber: 'bg-amber-400 text-stone-900',
    cyan: 'bg-cyan-400 text-stone-900',
    lime: 'bg-lime-400 text-stone-900',
}

export function ElevatorCommand({ direction, tone, floors, hasJobs }: ElevatorCommandProps) {
    const ascending = direction === 'up'
    const Arrow = ascending ? ArrowUp : ArrowDown
    const action = ascending ? 'ASCEND' : 'DESCEND'

    function travel() {
        const floor = ascending ? floors.current?.lastElementChild : floors.current?.firstElementChild
        if (!floor) return
        const rect = floor.getBoundingClientRect()
        const top = window.scrollY + rect.top + rect.height / 2 - window.innerHeight / 2
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'instant' : 'smooth' })
    }

    return (
        <button
            type="button"
            onClick={travel}
            disabled={!hasJobs}
            aria-label={hasJobs ? `${action} to the first job listing` : 'No job listings available'}
            className={`relative flex flex-col items-center gap-1 border-2 border-stone-900 px-4 py-3 font-heading font-black uppercase tracking-wider shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-transform hover:-translate-y-1 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:opacity-60 disabled:cursor-not-allowed ${tones[tone]}`}
        >
            <span className="font-mono text-[10px] tracking-widest">ELEVATOR COMMAND</span>
            <Arrow aria-hidden="true" className="w-7 h-7 motion-safe:animate-bounce" strokeWidth={3} />
            <span className="text-lg leading-none">{action}</span>
            <span className="font-mono text-[10px] tracking-normal">{hasJobs ? `SCROLL ${direction.toUpperCase()} OR CLICK` : 'NO LISTINGS AVAILABLE'}</span>
        </button>
    )
}
