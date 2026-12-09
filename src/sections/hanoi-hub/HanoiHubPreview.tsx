import data from '@/../product/sections/hanoi-hub/data.json'
import type { City } from '@/../product/sections/hanoi-hub/types'
import { HanoiHub } from './components/HanoiHub'
import { useJobBoard, JobFeedStatus, employerPlatforms, openJobSource } from '@/lib/job-board'

export default function HanoiHubPreview() {
    const city = data.city as unknown as City
    const board = useJobBoard(city, true)
    if (!board.snapshot && !board.error) return <JobFeedStatus board={board} />
    return (
        <>
            <JobFeedStatus board={board} />
            <HanoiHub
                city={city}
                jobs={board.jobs}
                platforms={employerPlatforms}
                onViewSource={openJobSource}
            />
        </>
    )
}