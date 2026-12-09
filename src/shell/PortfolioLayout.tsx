import { useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { JobSnapshotContext, useJobSnapshot } from '@/lib/job-board'
import { altitudeFromScroll, initialAltitude, scrollFromAltitude } from '@/lib/altitude-sync'

function scrollRange() {
    const root = document.scrollingElement ?? document.documentElement
    return Math.max(0, root.scrollHeight - root.clientHeight)
}

/**
 * PortfolioLayout
 * Ensures the AppShell remains persistent across different city hub routes.
 */
export function PortfolioLayout() {
    const location = useLocation()
    const navigate = useNavigate()
    const snapshotState = useJobSnapshot()
    const ready = Boolean(snapshotState.snapshot || snapshotState.error)
    const altitudeRef = useRef<number | null>(null)
    const restoredPathRef = useRef<string | null>(null)
    const trackingRef = useRef(false)

    // This shell owns restoration, including history navigation. Do not let
    // the browser restore raw pixels from a previous, differently sized city.
    useLayoutEffect(() => {
        const previous = window.history.scrollRestoration
        window.history.scrollRestoration = 'manual'
        const track = () => {
            if (trackingRef.current) {
                altitudeRef.current = altitudeFromScroll(window.scrollY, scrollRange(), altitudeRef.current ?? 1)
            }
        }
        window.addEventListener('scroll', track, { passive: true })
        return () => {
            window.removeEventListener('scroll', track)
            window.history.scrollRestoration = previous
        }
    }, [])

    // The single shared snapshot is already rendered in the destination
    // before this layout effect runs. No timeout, no second city scroll owner.
    useLayoutEffect(() => {
        trackingRef.current = ready
        if (!ready || restoredPathRef.current === location.pathname) return
        const altitude = altitudeRef.current ?? initialAltitude(location.pathname)
        window.scrollTo({ top: scrollFromAltitude(altitude, scrollRange()), behavior: 'instant' })
        altitudeRef.current = altitude
        restoredPathRef.current = location.pathname
    }, [location.pathname, ready])

    function navigateAtAltitude(href: string) {
        if (href === location.pathname) return
        if (trackingRef.current) {
            altitudeRef.current = altitudeFromScroll(window.scrollY, scrollRange(), altitudeRef.current ?? 1)
        }
        trackingRef.current = false
        navigate(href)
    }

    const navigationItems = [
        {
            label: 'HCMC',
            href: '/hcmc',
            isActive: location.pathname === '/hcmc' || location.pathname.includes('hcmc-hub')
        },
        {
            label: 'Hanoi',
            href: '/hanoi',
            isActive: location.pathname === '/hanoi' || location.pathname.includes('hanoi-hub')
        },
        {
            label: 'Da Nang',
            href: '/danang',
            isActive: location.pathname === '/danang' || location.pathname.includes('danang-hub')
        },
    ]

    return (
        <AppShell
            navigationItems={navigationItems}
            onNavigate={navigateAtAltitude}
            onHireMe={() => window.open('resume.html', '_blank', 'noopener,noreferrer')}
        >
            <div className="flex-1">
                <JobSnapshotContext.Provider value={snapshotState}>
                    <Outlet />
                </JobSnapshotContext.Provider>
            </div>
        </AppShell>
    )
}