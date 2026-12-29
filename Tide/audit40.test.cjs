'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const Arch = require('./arch.js')
const Home = require('./home.js')
const Rules = require('./rules.js')
const Chronicle = require('./chronicle.js')
const Harbor = require('./harbor.js')
const Townsfolk = require('./townsfolk.js')

function reload(arch, base) {
    const raw = JSON.stringify({version: Arch.format, rev: 1, arch, base})
    const state = Arch.read(raw, Rules, Home)
    assert.ok(state, 'scenario must pass the complete save validator')
    return state.arch
}

test('P196 all six ordered two-policy combinations persist distinct harbor outcomes', () => {
    for (const first of [0, 1, 2]) {
        for (const second of [0, 1, 2].filter(i => i !== first)) {
            let a = Arch.start(Home)
            const s = {...Rules.start(), bag: [4, 0, 0]}
            a.townsfolk.heart.fill(20)
            const expected = [0, 0, 0]
            for (const [day, policy] of [[1, first], [29, second]]) {
                s.day = day
                assert.ok(Chronicle.act(a, s, 'vote', policy))
                assert.equal(a.chronicle.votes.at(-1)[2 + policy], 101)
                expected[policy]++
                assert.deepEqual(a.chronicle.routes, expected)
                assert.equal(Chronicle.act(a, s, 'vote', (policy + 1) % 3), false)
                a = reload(a, s)
            }

            s.day = 42
            let coins = a.home.coins
            assert.ok(Chronicle.act(a, s, 'ship'))
            assert.equal(a.home.coins - coins, 7 + 2 * expected[1])
            coins = a.home.coins
            assert.ok(Chronicle.act(a, s, 'market', 0))
            assert.equal(a.home.coins - coins, 12 + 2 * expected[2])
            assert.equal(s.bag[0], 3)
            assert.equal(Chronicle.act(a, s, 'market', 0), false)

            s.day = 43
            s.energy = 6
            assert.ok(Chronicle.wake(a, s))
            assert.equal(a.chronicle.damage, 3 - expected[0])
            assert.equal(Chronicle.act(a, s, 'ship'), false)
            a = reload(a, s)
            for (let count = 0; count < 3 - expected[0]; count++) {
                assert.ok(Chronicle.act(a, s, 'repair'))
            }
            assert.equal(Chronicle.act(a, s, 'repair'), false)
            assert.ok(Chronicle.act(a, s, 'ship'))
            assert.equal(Chronicle.act(a, s, 'ship'), false)
            assert.deepEqual(reload(a, s).chronicle.routes, expected)
        }
    }
})

test('P213 all 100 residents retain distinct reachable positions across a full year', () => {
    const town = Townsfolk.start()
    const daily = new Set()
    for (let day = 1; day <= 112; day++) {
        const positions = []
        for (const shift of [0, 1, 2]) {
            const residents = Townsfolk.crowd(town, day, shift, Harbor.walk)
            assert.equal(residents.length, 100)
            assert.deepEqual(residents.map(r => r.i).sort((a,b) => a-b), Array.from({length: 100}, (_, i) => i))
            assert.equal(new Set(residents.map(r => r.x + ',' + r.y)).size, 100)
            assert.ok(residents.every(r => Harbor.walk(r.x, r.y)))
            positions.push(residents.map(r => [r.x, r.y]))
        }
        assert.notDeepEqual(positions[0], positions[2])
        daily.add(JSON.stringify(positions))
    }
    assert.ok(daily.size >= 4)
})
