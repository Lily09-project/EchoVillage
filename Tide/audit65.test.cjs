'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const Arch = require('./arch.js')
const Home = require('./home.js')
const Fields = require('./fields.js')
const Sanctuary = require('./sanctuary.js')
const Chronicle = require('./chronicle.js')
const Townsfolk = require('./townsfolk.js')
const Expedition = require('./expedition.js')
const Seafaring = require('./seafaring.js')
const Happenings = require('./happenings.js')
const Diary = require('./diary.js')
const Wildlife = require('./wildlife.js')

const clone = value => JSON.parse(JSON.stringify(value))
const yard = () => ({sanctuary: Sanctuary.start(), fields: Fields.start(), home: {coins: 400}})
const dayState = day => ({day, end: -1, energy: 6, bag: [50, 50, 50], bread: 20})
const roundTrip = (state, predicate) => {
    const restored = clone(state)
    assert.ok(predicate(restored))
    return restored
}

test('P99 habitat, season and daylight select the existing harbor wildlife', () => {
    assert.equal(Wildlife.resident(0, 0, 'garden', 0, false), 'butterfly')
    assert.equal(Wildlife.resident(0, 0, 'garden', 0, true), 'firefly')
    const habitats = new Map()
    for (const terrain of ['sand', 'pine', 'river', 'road']) {
        const species = new Set()
        for (let x = 0; x < 30; x++) {
            for (let y = 0; y < 30; y++) {
                species.add(Wildlife.resident(x, y, terrain, 0, false))
                if (terrain === 'pine') {
                    assert.notEqual(Wildlife.resident(x, y, terrain, 3, false), 'squirrel')
                }
            }
        }
        habitats.set(terrain, species)
    }
    assert.ok(habitats.get('sand').has('gull'))
    assert.ok(habitats.get('pine').has('squirrel'))
    assert.ok(!habitats.get('river').has('gull'))
    assert.deepEqual([...habitats.get('road')], [null])
})

test('P125 yard props stay on legal cells and survive a save round trip', () => {
    const a = yard()
    for (const [cell, item] of [[170, 901], [177, 902], [171, 903], [91, 904]]) {
        assert.ok(Sanctuary.act(a, 1, 'place', 0, cell, item), [cell, item])
    }
    assert.equal(Sanctuary.walk(a.sanctuary, 0, 178, -1), 177)
    assert.equal(Sanctuary.walk(a.sanctuary, 0, 170, 1), 170)
    assert.equal(Sanctuary.act(a, 1, 'place', 0, 92, 903), false)
    assert.equal(Sanctuary.act(a, 1, 'place', 0, 127, 901), false)
    const d = roundTrip(a.sanctuary, value => Sanctuary.valid(value, 1, a.fields.owned))
    assert.deepEqual(d.plan.items.slice(1).map(([, cell, id]) => [cell, id]), [
        [170, 901], [177, 902], [171, 903], [91, 904],
    ])
})

test('P131 P132 P137 every resident has contrasting preferences and a valid daily state', () => {
    const a = Arch.start(Home)
    for (let day = 1; day <= 28; day++) {
        const before = a.chronicle.wallet.slice()
        assert.ok(Chronicle.wake(a, dayState(day)))
        for (let id = 0; id < 100; id++) {
            const profile = Chronicle.profile(a, day, id)
            assert.ok(profile.trait && profile.h && profile.need && profile.mood)
            assert.notEqual(profile.like, profile.avoid)
            assert.equal(profile.schedule.length, 3)
            assert.ok(profile.cash >= 0 && profile.cash <= 40)
            if (profile.off) {
                assert.equal(profile.schedule[0], '睡到自然醒')
                assert.ok(profile.cash <= before[id])
            } else {
                assert.ok(profile.schedule.some(task => task.endsWith('值班')))
            }
        }
        a.chronicle = roundTrip(a.chronicle, value => Chronicle.valid(value, day))
    }
})

test('P164 rescue calls appear on eligible days and cannot pay a second time after reload', () => {
    const arch = Arch.start(Home)
    const eligible = []
    const quiet = []
    for (let day = 1; day <= 112; day++) {
        (Seafaring.distress(arch.seafaring, day) ? eligible : quiet).push(day)
    }
    assert.ok(eligible.length > 1 && quiet.length > 1)
    for (const day of eligible) {
        const state = dayState(day)
        assert.ok(Seafaring.act(arch, state, 'rescue', 0))
        arch.seafaring = roundTrip(arch.seafaring, value => Seafaring.valid(value, day))
        assert.equal(Seafaring.distress(arch.seafaring, day), false)
        assert.equal(Seafaring.act(arch, state, 'rescue', 0), false)
    }
})

function change(d, action, ...args) {
    const next = Expedition.change(d, action, ...args)
    assert.ok(next, action)
    return next
}

test('P167 all six wreck routes unlock and work after a save round trip', () => {
    for (const [i, {pos: [x, y]}] of Expedition.regions.entries()) {
        let d = change({...Expedition.start(), x, y}, 'land')
        assert.equal(Expedition.change(d, 'shortcut'), null)
        d = change(d, 'rescue')
        d = change(d, 'dive')
        for (let step = 0; step < 6; step++) d = change(d, 'step', 0, 1)
        d = change(d, 'treasure')
        assert.equal(Expedition.change(d, 'treasure'), null)
        d = roundTrip(change(d, 'surface'), Expedition.valid)
        assert.equal(Expedition.near(change(d, 'shortcut')), (i + 3) % 6)
    }
})

test('P171 cave reentry changes the seed and restores the same map from save', () => {
    for (const {pos: [x, y]} of Expedition.regions) {
        let d = change({...Expedition.start(), x, y}, 'land')
        const layouts = new Set()
        for (let attempt = 0; attempt < 8; attempt++) {
            const initial = change(d, 'mine')
            assert.notEqual(initial.seed, d.seed)
            const cave = Expedition.cave(initial.mine)
            layouts.add(JSON.stringify(cave))
            const restored = roundTrip(initial, Expedition.valid)
            assert.deepEqual(Expedition.cave(restored.mine), cave)
            assert.equal(new Set(cave.order).size, 3)
            assert.ok([...cave.order, 0, 90].every(cell => cave.walk.includes(cell)))
            d = change(restored, 'leave')
        }
        assert.ok(layouts.size > 1)
    }
})

test('P173 existing upgrades charge correctly and oxygen, armor and weapon change stats', () => {
    let d = {...Expedition.start(), ore: 999, x: 46, y: 120}
    for (let part = 0; part < 6; part++) {
        for (let rank = 0; rank < 3; rank++) {
            const next = change(d, 'upgrade', part)
            assert.equal(next.ore, d.ore - 3 * (rank + 1))
            assert.equal(next.parts[part], rank + 1)
            d = next
        }
        assert.equal(Expedition.change(d, 'upgrade', part), null)
    }
    assert.equal(Expedition.fight(d).hp, 24)
    assert.equal(Expedition.fight(d).attack, 4)
    assert.equal(change(change(d, 'land'), 'dive').dive.air, 90)
    assert.ok(Expedition.valid(clone(d)))
})

test('P186 all 540 display cells accept valid specimens, retain the hall and reject overlap', () => {
    const a = yard()
    a.sanctuary.found = [[0, 1, 0], [180, 1, 0]]
    assert.ok(Sanctuary.act(a, 1, 'show', 180, 539))
    for (let cell = 0; cell < 539; cell++) {
        assert.ok(Sanctuary.act(a, 1, 'show', 0, cell))
        assert.deepEqual(a.sanctuary.displays.find(row => row[0] === 0), [0, cell])
    }
    assert.equal(Sanctuary.act(a, 1, 'show', 0, 539), false)
    assert.equal(Sanctuary.act(a, 1, 'show', 0, 540), false)
    assert.ok(Sanctuary.act(a, 1, 'hide', 180))
    assert.ok(Sanctuary.act(a, 1, 'show', 0, 539))
    assert.deepEqual(roundTrip(a.sanctuary, value => Sanctuary.valid(value, 1)).displays, [[0, 539]])
})

test('P192 visit all 100 residents and read their distinct life memories after reload', () => {
    const a = Arch.start(Home)
    const encountered = new Set()
    for (let day = 1; day <= 100; day++) {
        const id = Chronicle.guest(day)
        const s = dayState(day)
        assert.ok(Chronicle.act(a, s, 'visit', id))
        assert.equal(Chronicle.act(a, s, 'visit', id), false)
        a.chronicle = roundTrip(a.chronicle, value => Chronicle.valid(value, day))
        assert.match(Chronicle.profile(a, day, id).memory, new RegExp('第 ' + day + ' 天'))
        assert.equal(a.chronicle.memory[id], day)
        encountered.add(id)
    }
    assert.equal(encountered.size, 100)
})

test('P200 next-day forecast matches a complete game year, and resolved headlines do not repeat the action', () => {
    const a = Arch.start(Home)
    const headlines = new Set()
    for (let day = 1; day <= 112; day++) {
        const before = clone(a)
        const paper = Diary.bulletin(a, day)
        assert.deepEqual(Diary.bulletin(a, day), paper)
        assert.deepEqual(a, before)
        assert.equal(paper.tomorrow, Diary.bulletin(a, day + 1).sky)
        assert.equal(paper.sky, Townsfolk.sky(day))
        headlines.add(paper.headline)
        const article = Happenings.open(a.happenings, day)
        if (article < 0) continue
        assert.equal(paper.headline, Happenings.list[article][0])
        const s = dayState(day)
        assert.ok(Happenings.act(a, s, 0))
        a.happenings = roundTrip(a.happenings, value => Happenings.valid(value, day))
        assert.equal(Happenings.act(a, s, 0), false)
        assert.match(Diary.bulletin(a, day).headline, /已解決/)
    }
    assert.ok(headlines.size > 10)
})


test('P156 freight cancellation preserves cargo until two items fit in the bag', () => {
    const a = Arch.start(Home)
    const s = dayState(5)
    for (let id = 0; id < 12; id++) Arch.visit(a, id)
    assert.ok(Arch.freight(a, s, 'load', 0))
    assert.ok(Arch.freight(a, s, 'redirect', 7))
    const cargo = clone(a.cargo)
    s.bag[0] = 1e10 - 1
    assert.equal(Arch.freight(a, s, 'cancel'), false)
    assert.deepEqual(a.cargo, cargo)
    assert.equal(s.bag[0], 1e10 - 1)
    s.bag[0]--
    assert.ok(Arch.freight(a, s, 'cancel'))
    assert.equal(s.bag[0], 1e10)
    assert.equal(Arch.freight(a, s, 'cancel'), false)
})

test('P188 trained pets change the observed albino frequency over a full collection', () => {
    function survey(training) {
        const a = yard()
        if (training) {
            assert.ok(Sanctuary.act(a, 1, 'adopt', 0))
            for (let day = 1; day <= training; day++) assert.ok(Sanctuary.act(a, day, 'train', 0))
        }
        for (const [kind, sites] of Sanctuary.sites.entries()) {
            for (const site of sites.keys()) {
                for (let step = 0; step < 460; step++) {
                    if (!Sanctuary.act(a, 6, 'survey', kind, site)) break
                }
                assert.equal(Sanctuary.act(a, 6, 'survey', kind, site), false)
            }
        }
        assert.equal(a.sanctuary.found.length, 460)
        assert.ok(Sanctuary.valid(clone(a.sanctuary), 6))
        const count = form => a.sanctuary.found.filter(row => row[2] === form).length
        assert.ok(count(1) > 0 && count(2) > 0)
        return count(1)
    }
    assert.ok(survey(5) > survey(0))
})
