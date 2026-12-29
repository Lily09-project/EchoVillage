'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const Arch = require('./arch.js')
const Home = require('./home.js')
const Homestead = require('./homestead.js')
const Enterprise = require('./enterprise.js')
const Expedition = require('./expedition.js')
const Seafaring = require('./seafaring.js')

const state = day => ({day, end: -1, energy: 6, bag: [0, 0, 0], bread: 0})
const save = value => JSON.parse(JSON.stringify(value))
const farm = () => {
    const a = Arch.start(Home)
    a.home.coins = 500
    return a
}

test('P140 every crop keeps the expected quality, yield and soil cost at harvest', () => {
    for (const crop of Homestead.crops.keys()) {
        const a = farm()
        const s = state(5)
        const cases = [
            [0, false, false, 0], [1, false, false, 0], [2, false, false, 1], [3, false, false, 2],
            [0, true, false, 1], [0, false, true, 1], [0, true, true, 2], [3, true, true, 2],
        ]
        // Beds 0, 2 and 4 cover the three soil types. A first harvest costs 12 soil,
        // whereas consecutive harvests of the same crop cost twice as much.
        for (const [growth, flowerFeed, meal, grade] of cases) {
            for (const bed of [0, 2, 4]) {
                const h = a.homestead = Homestead.start()
                h.day = s.day
                h.last[bed] = flowerFeed ? crop : -1
                h.soil[bed] = meal ? 11 : 70
                h.meal = meal ? [s.day, 2] : [s.day - 1, 2]
                h.beds[bed] = [crop, 0, 0, flowerFeed ? 3 : 0, 0, growth]
                assert.equal(Homestead.act(a, s, 'harvest', bed), false)
                h.beds[bed][1] = 9
                assert.ok(Homestead.act(a, s, 'harvest', bed))
                const restored = save(a.homestead)
                assert.ok(Homestead.valid(restored, s.day))
                const expected = [0, 0, 0]
                expected[grade] = crop % 3 === bed / 2 ? 3 : 2
                assert.deepEqual(restored.store.slice(crop * 3, crop * 3 + 3), expected)
                assert.equal(restored.soil[bed], meal ? 0 : flowerFeed ? 46 : 58)
                assert.equal(restored.beds[bed], null)
            }
        }
    }

    // Night 5 has the same quality roll in all these fixtures. Only fertile,
    // watered beds get the increase. A plant at maximum potential stays there.
    for (const [soil, water, quality, expected] of [
        [69, 1, 1, 1], [70, 1, 1, 2], [100, 1, 3, 3], [100, 0, 1, 0],
    ]) {
        const h = Homestead.start()
        h.day = 5
        h.soil[0] = soil
        h.beds[0] = [4, 0, water, 0, 0, quality]
        assert.equal(Homestead.settle(h, 6).beds[0][5], expected)
    }
})

test('P143 all 24 crops grow in the greenhouse through each season boundary', () => {
    for (const first of [28, 56, 84, 112]) {
        for (const crop of Homestead.crops.keys()) {
            const green = farm()
            const plain = farm()
            const s = state(first)
            assert.ok(Enterprise.act(green, s, 'build', 0))
            assert.equal(Enterprise.act(green, s, 'build', 0), false)
            assert.ok(Homestead.act(green, s, 'plant', 0, crop))
            assert.ok(Homestead.act(plain, s, 'plant', 0, crop))
            // Planting waters once. There is no manual watering on either plot.
            let harvested = false
            for (let day = first + 1; day <= first + 7; day++) {
                s.day = day
                assert.ok(Enterprise.wake(green, s))
                assert.equal(Enterprise.wake(green, s), false)
                assert.deepEqual(green.homestead.beds[0].slice(2, 5), [1, 0, 0])
                green.homestead = save(green.homestead)
                green.enterprise = save(green.enterprise)
                assert.ok(Homestead.valid(green.homestead, day))
                assert.ok(Enterprise.valid(green.enterprise, day))
                assert.equal(Homestead.act(plain, s, 'harvest', 0), false)
                if (Homestead.act(green, s, 'harvest', 0)) {
                    assert.ok(day >= first + 2)
                    const amount = green.homestead.store.slice(crop * 3, crop * 3 + 3).reduce((a, b) => a + b)
                    assert.equal(amount, crop % 3 === 0 ? 3 : 2)
                    harvested = true
                    break
                }
            }
            assert.ok(harvested, [first, crop])
        }
    }
})

test('P161 fixed wind, current, and changing waves produce separate movement effects', () => {
    const boat = {crew: [], hull: 0}
    const steps = [
        [20, 20, 0, 6], [60, 20, 1, 5], [60, 60, 2, 4],
    ]
    for (const [x, y, wave, east] of steps) {
        const d = {...Expedition.start(), x, y}
        assert.deepEqual(Expedition.sea(d, 4), {wind: 0, current: 1, wave})
        const next = Expedition.sail(d, 1, 0, 4, boat)
        assert.deepEqual([next.x - x, next.y - y], [east, 1])
        assert.ok(Expedition.valid(save(next)))
    }
    const d = {...Expedition.start(), x: 60, y: 60}
    const next = Expedition.sail(d, 1, 0, 4, {crew: [], hull: 2})
    assert.deepEqual([next.x - d.x, next.y - d.y], [7, 1])
    assert.deepEqual(Expedition.sail(d, 0, 0, 4, boat), d)
    assert.deepEqual(Expedition.sea(d, 5), {wind: 1, current: 2, wave: 3})
    const rough = Expedition.sail(d, 1, 0, 5, boat)
    assert.deepEqual([rough.x - d.x, rough.y - d.y], [2, 1])
})

test('P173 mine exit refuses incomplete switches; lamp adds ore at both yield rates', () => {
    for (const [region, multiplier] of [[1, 2], [5, 1]]) {
        const [x, y] = Expedition.regions[region].pos
        const landed = Expedition.change({...Expedition.start(), x, y, ore: 100}, 'land')
        const entry = Expedition.change(landed, 'mine')
        assert.equal(Expedition.change(entry, 'descend'), null)
        let equipped = landed
        for (let rank = 0; rank < 3; rank++) {
            equipped = Expedition.change(equipped, 'upgrade', 3)
            assert.ok(equipped)
        }
        for (const [setup, yieldPerFloor] of [[landed, 2], [equipped, 5]]) {
            const inMine = Expedition.change(setup, 'mine')
            const before = save(inMine)
            before.mine.p = 90
            before.mine.lit = 2
            assert.ok(Expedition.valid(before))
            assert.equal(Expedition.change(before, 'descend'), null)
            before.mine.lit = 3
            const next = Expedition.change(before, 'descend')
            assert.equal(next.ore - before.ore, yieldPerFloor * multiplier)
            assert.equal(next.mine.floor, 2)
            assert.equal(next.mine.lit, 0)
            assert.ok(Expedition.valid(save(next)))
        }
    }
})

test('P162 harbor shipyard hull and remote parts travel together after reload', () => {
    const a = farm()
    const s = state(4)
    s.bag[2] = 50
    a.home.coins = 4600
    for (let level = 0; level < 4; level++) assert.ok(Seafaring.act(a, s, 'hull'))
    assert.equal(Seafaring.act(a, s, 'hull'), false)
    assert.deepEqual([a.home.coins, s.bag[2]], [1300, 15])
    const calm = {...Expedition.start(), x: 20, y: 20, ore: 100}
    a.expedition = calm
    for (const part of [0, 1, 2]) {
        for (let level = 0; level < 3; level++) {
            a.expedition = Expedition.change(a.expedition, 'upgrade', part)
            assert.ok(a.expedition)
        }
    }
    const {seafaring: hull, expedition: equipped} = save(a)
    assert.ok(Seafaring.valid(hull, s.day))
    assert.ok(Expedition.valid(equipped))
    const x = (d, boat) => Expedition.sail(d, 1, 0, s.day, boat).x
    const stock = Seafaring.start()
    assert.equal(x(calm, stock), 26)
    assert.equal(x(calm, hull), 27)
    assert.equal(x(equipped, stock), 31)
    assert.equal(x(equipped, hull), 32)
    const [islandX, islandY] = Expedition.regions[0].pos
    const landed = Expedition.change({...equipped, x: islandX, y: islandY}, 'land')
    assert.equal(Expedition.change(landed, 'dive').dive.air, 90)
})

test('P168 all six large marine species can be photographed only at the target tile', () => {
    const names = new Set()
    for (const [region, {pos: [x, y], large}] of Expedition.regions.entries()) {
        names.add(large)
        let d = Expedition.change({...Expedition.start(), x, y}, 'land')
        d = Expedition.change(d, 'dive')
        assert.deepEqual([d.dive.x, d.dive.y], [6, 0])
        assert.equal(Expedition.change(d, 'photo'), null)
        for (let step = 0; step < 4; step++) d = Expedition.change(d, 'step', 1, 0)
        for (let step = 0; step < 5; step++) d = Expedition.change(d, 'step', 0, 1)
        d = Expedition.change(d, 'photo')
        assert.equal(d.species, 1 << (region * 2 + 1))
        assert.equal(d.ore, 2)
        d = save(d)
        assert.ok(Expedition.valid(d))
        assert.equal(Expedition.change(d, 'photo'), null)
        assert.equal(Expedition.change(d, 'surface').species, d.species)
    }
    assert.equal(names.size, 6)
})
