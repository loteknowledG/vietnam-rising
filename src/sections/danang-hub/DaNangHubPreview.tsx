import data from '@/../product/sections/danang-hub/data.json'
import type { City } from '@/../product/sections/danang-hub/types'
import { DaNangHub } from './components/DaNangHub'
import { useJobBoard, JobFeedStatus, employerPlatforms, openJobSource } from '@/lib/job-board'

export default function DaNangHubPreview() {
    const city = data.city as unknown as City
    const board = useJobBoard(city, true)
    if (!board.snapshot && !board.error) return <JobFeedStatus board={board} />
    return (
        <>
            <JobFeedStatus board={board} />
            <DaNangHub
                city={city}
                jobs={board.jobs}
                platforms={employerPlatforms}
                onViewSource={openJobSource}
            />
        </>
    )
}