// Physical altitude is measured from the bottom of each building, not
// the direction of the tour or the absolute page height.
export function initialAltitude(pathname: string): number {
    return pathname === '/hcmc' ? 1 : 0
}

function clamp(value: number): number {
    return Math.min(1, Math.max(0, value))
}

export function altitudeFromScroll(scrollTop: number, scrollRange: number, fallback = 1): number {
    return scrollRange > 0 ? clamp(1 - scrollTop / scrollRange) : clamp(fallback)
}

export function scrollFromAltitude(altitude: number, scrollRange: number): number {
    return (1 - clamp(altitude)) * Math.max(0, scrollRange)
}
