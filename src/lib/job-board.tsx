import { createContext, useContext, useEffect, useState } from 'react'
import type { Job } from '@/../product/sections/hcmc-hub/types'

type Snapshot = { generatedAt: string; source: string; jobs: Array<Job & { city: string }> }
type City = { id: string; totalFloors: number; queueSize?: number }
export const employerPlatforms = [{ id: 'smartrecruiters', name: 'Employer career sites', url: 'https://jobs.smartrecruiters.com/' }]

export const JobSnapshotContext = createContext<{ snapshot: Snapshot | null; error: boolean } | null>(null)

export function useJobSnapshot(enabled = true) {
    const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
    const [error, setError] = useState(false)
    useEffect(() => {
        if (!enabled) return
        const controller = new AbortController()
        fetch(new URL(import.meta.env.BASE_URL + 'data/job-board.json', document.baseURI), { signal: controller.signal, cache: 'no-cache' })
            .then(res => {
                if (!res.ok) throw new Error('Job snapshot unavailable')
                return res.json()
            })
            .then((value: Snapshot) => {
                if (!Array.isArray(value.jobs) || !Number.isFinite(Date.parse(value.generatedAt))) throw new Error('Invalid snapshot')
                if (!controller.signal.aborted) setSnapshot(value)
            })
            .catch(() => { if (!controller.signal.aborted) setError(true) })
        return () => controller.abort()
    }, [enabled])
    return { snapshot, error }
}

export function useJobBoard(city: City, ascending = false) {
    const shared = useContext(JobSnapshotContext)
    const local = useJobSnapshot(!shared)
    const { snapshot, error } = shared ?? local
    const jobs = (snapshot?.jobs ?? []).filter(job => job.city === city.id)
        .sort((a,b) => Date.parse(b.postedDate) - Date.parse(a.postedDate))
        .slice(0, Math.min(city.queueSize ?? 25, city.totalFloors))
        .map((job, i) => ({ ...job, floorNumber: ascending ? i+1 : city.totalFloors-i }))
    const stale = !!snapshot && Date.now() - Date.parse(snapshot.generatedAt) > 48 * 60 * 60 * 1000
    return { jobs, snapshot, error, stale }
}
export function openJobSource(value: string) {
    try {
        const url = new URL(value)
        if (url.protocol === 'https:' && url.hostname === 'jobs.smartrecruiters.com') window.open(url.href, '_blank', 'noopener,noreferrer')
    } catch { /* Do not navigate to malformed feed data. */ }
}

export function JobFeedStatus({ board }: { board: ReturnType<typeof useJobBoard> }) {
    const { snapshot, error, stale, jobs } = board
    const message = error ? 'Job data unavailable. Please check back later.'
        : !snapshot ? 'Loading employer listings…'
        : `${jobs.length} tech listings · Employer career sites · Updated ${new Date(snapshot.generatedAt).toLocaleString()}${stale ? ' · Archived snapshot; verify availability at source' : ''}${jobs.length ? '' : ' · No matching jobs in this city'}`
    return <div role="status" className="relative z-10 border-b border-stone-700 bg-stone-950 px-4 py-2 text-center font-mono text-xs text-stone-300">{message}</div>
}