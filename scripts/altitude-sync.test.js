import test from 'node:test'
import assert from 'node:assert/strict'
import { initialAltitude, altitudeFromScroll, scrollFromAltitude } from '../src/lib/altitude-sync.ts'

test('first visits honor the tour direction', () => {
    assert.equal(initialAltitude('/hcmc'), 1)
    assert.equal(initialAltitude('/hanoi'), 0)
    assert.equal(initialAltitude('/danang'), 0)
})

test('switching buildings carries physical altitude, not pixel position', () => {
    const altitude = altitudeFromScroll(3500, 10000)
    assert.equal(altitude, 0.65)
    assert.equal(scrollFromAltitude(altitude, 4000), 1400)
    assert.equal(altitudeFromScroll(1400, 4000), altitude)
    assert.equal(scrollFromAltitude(altitude, 10000), 3500)
})

test('summit and lobby map to corresponding endpoints', () => {
    for (const height of [500, 4000, 10000]) {
        assert.equal(scrollFromAltitude(1, height), 0)
        assert.equal(scrollFromAltitude(0, height), height)
    }
})

test('zero height and overscroll are safe', () => {
    assert.equal(altitudeFromScroll(0, 0, 0.65), 0.65)
    assert.equal(altitudeFromScroll(-100, 1000), 1)
    assert.equal(altitudeFromScroll(1100, 1000), 0)
    assert.equal(scrollFromAltitude(0.5, 0), 0)
})
