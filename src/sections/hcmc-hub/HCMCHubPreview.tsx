import data from '@/../product/sections/hcmc-hub/data.json'
import type { City } from '@/../product/sections/hcmc-hub/types'
import { HCMCHub } from './components/HCMCHub'
import { useJobBoard, JobFeedStatus, employerPlatforms, openJobSource } from '@/lib/job-board'

export default function HCMCHubPreview() {
    const city = data.city as unknown as City
    const board = useJobBoard(city, false)
    if (!board.snapshot && !board.error) return <JobFeedStatus board={board} />
    return (
        <>
            <JobFeedStatus board={board} />
            <HCMCHub
                city={city}
                jobs={board.jobs}
                platforms={employerPlatforms}
                persistedJobsCount={board.jobs.length}
                liveJobsCount={0}
                onViewSource={openJobSource}
            />
        </>
    )
}