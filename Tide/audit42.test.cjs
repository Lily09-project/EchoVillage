'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const Arch = require('./arch.js')
const Home = require('./home.js')
const Rules = require('./rules.js')
const Shores = require('./shores.js')
const Chronicle = require('./chronicle.js')
const Sanctuary = require('./sanctuary.js')
const Seafaring = require('./seafaring.js')
const Expedition = require('./expedition.js')

function restore(arch, base) {
    const restored = Arch.read(JSON.stringify({version: Arch.format, rev: 1, arch, base}), Rules, Home)
    assert.ok(restored)
    return restored.arch
}

test('P92 coral beaches, dry ground and open water have separate tide boundaries', () => {
    const map = Shores.land(3)
    const state = Shores.state(3)
    const probes = [[14, 27], [14, 28], [10, 27]]
    assert.deepEqual(probes.map(point => map.at(...point)), ['s', ':', ' '])
    for (const [time, low] of [[0, true], [9.499, true], [9.5, false], [15.999, false], [16, true], [25.5, false]]) {
        state.t = time
        assert.equal(Shores.lowTide(time), low)
        assert.deepEqual(probes.map(([x, y]) => Shores.walk(map, state, x, y)), [low, true, false])
    }
})

test('P132 current needs change after help, survive same-day reload and reset next day', () => {
    let a = Arch.start(Home)
    const s = {...Rules.start(), day: 30}
    assert.ok(Chronicle.wake(a, s))
    const hungry = 45
    a.chronicle.wallet[hungry] = 0
    assert.equal(Chronicle.profile(a, s.day, hungry).mood, '疲倦')
    assert.equal(Chronicle.profile(a, s.day, hungry).need, '想吃點東西')
    const daily = a.home.coins
    assert.ok(Chronicle.act(a, s, 'help', hungry, 0))
    const ready = () => Chronicle.profile(a, s.day, hungry)
    assert.equal(ready().mood, '安心')
    assert.equal(ready().need, '心願已達成')
    assert.equal(ready().cash, 3)
    assert.equal(a.home.coins, daily)
    assert.equal(s.energy, 5)
    assert.equal(a.townsfolk.heart[hungry], 2)
    assert.equal(Chronicle.act(a, s, 'help', hungry, 0), false)
    a = restore(a, s)
    assert.equal(ready().mood, '安心')
    s.day++
    assert.ok(Chronicle.wake(a, s))
    assert.notEqual(ready().mood, '安心')
    assert.deepEqual(a.chronicle.help, [30, hungry])
    assert.ok(Chronicle.act(a, s, 'help', hungry, 0))
    assert.equal(ready().mood, '安心')
})

test('P182 each training level affects only the active companion', () => {
    const a = Arch.start(Home)
    a.home.coins = 100
    const s = Rules.start()
    assert.equal(Sanctuary.act(a, 1, 'train', 0), false)
    assert.ok(Sanctuary.act(a, 1, 'adopt', 0))
    const specimens = []
    for (let level = 0; level <= 5; level++) {
        s.day = level+1
        if (level > 0) assert.ok(Sanctuary.act(a, s.day, 'train', 0))
        if (level > 0) assert.equal(Sanctuary.act(a, s.day, 'train', 0), false)
        a.sanctuary = restore(a, s).sanctuary
        const same = structuredClone(a)
        assert.ok(Sanctuary.act(same, s.day, 'follow', -1))
        for (const yard of [same, a]) {
            const prior = new Set(yard.sanctuary.found.map(row => row[0]))
            assert.ok(Sanctuary.act(yard, s.day, 'survey', 0, level))
            specimens.push(yard.sanctuary.found.filter(row => !prior.has(row[0])).length)
        }
    }
    assert.deepEqual(specimens, [1,1, 1,1, 1,1, 1,2, 1,2, 1,2])
    s.day++
    assert.equal(Sanctuary.act(a, s.day, 'train', 0), false)
    assert.deepEqual(a.sanctuary.pets[0], [0, 5, 6])
})

test('P163 distinct crew members change distinct outcomes in existing expeditions', () => {
    const a = Arch.start(Home)
    a.home.coins = 9000
    const s = {...Rules.start(), bag: [0, 0, 100]}
    for (let n=0; n<4; n++) assert.ok(Seafaring.act(a, s, 'hull'))
    for (const member of [0, 3, 4, 8]) assert.ok(Seafaring.act(a, s, 'hire', member))
    assert.equal(Seafaring.act(a, s, 'hire', 8), false)
    const crew = restore(a, s).seafaring.crew
    assert.deepEqual(crew, [0,3,4,8])
    const ship = {hull: 0, crew: []}
    let sea = {...Expedition.start(), x: 60, y: 60}
    assert.deepEqual(Expedition.sea(sea, 4), {wind:0, current:1, wave:2})
    assert.equal(Expedition.sail(sea, 1, 0, 4, ship).x, 64)
    assert.equal(Expedition.sail(sea, 1, 0, 4, {...ship, crew:[0]}).x, 65)
    assert.equal(Expedition.sail(sea, 1, 0, 4, {...ship, crew:[3]}).x, 65)
    assert.ok(Expedition.sail(sea, -1, 0, 4, {...ship, crew:[4]}).x < Expedition.sail(sea, -1, 0, 4, ship).x)
    const [x,y] = Expedition.regions[0].pos
    sea = Expedition.change({...sea, x, y}, 'land')
    assert.equal(Expedition.change(sea, 'rescue', 0, 0, ship).ore, 3)
    assert.equal(Expedition.change(sea, 'rescue', 0, 0, {...ship, crew:[8]}).ore, 5)
})
