'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const Arch = require('./arch.js')
const Home = require('./home.js')
const Tide = require('./rules.js')
const Enterprise = require('./enterprise.js')
const Reserve = require('./reserve.js')
const Townsfolk = require('./townsfolk.js')

function load(a, s) {
    const raw = JSON.stringify({version: Arch.format, rev: 1, arch: a, base: s})
    const restored = Arch.read(raw, Tide, Home)
    assert.ok(restored, 'fixture must be a valid full save')
    return restored.arch
}

test('P156 a rerouted shipment stays intact until the destination can pay', () => {
    let a = Arch.start(Home)
    const s = {...Tide.start(), day: 6, bag: [8, 8, 8]}
    for (let i=0; i<12; i++) Arch.visit(a, i)
    assert.ok(Arch.freight(a, s, 'load', 0))
    assert.ok(Arch.freight(a, s, 'redirect', 9))
    assert.ok(!Arch.freight(a, s, 'redirect', 9))
    assert.ok(!Arch.freight(a, s, 'deliver', 6))
    a.chest = [['b0', Reserve.capacity]]
    a.home.coins = 1e12 - 23
    assert.equal(Arch.freight(a, s, 'deliver', 9), false)
    a = load(a, s)
    assert.deepEqual(a.cargo, [0, 9, 2])
    a.home.coins--
    assert.equal(Arch.freight(a, s, 'deliver', 9), 24)
    assert.equal(Arch.freight(a, s, 'deliver', 9), false)
    assert.deepEqual(a.chest, [['b0', Reserve.capacity]])
    assert.equal(s.bag[0], 6)
    assert.equal(load(a, s).cargo, null)
})

test('P156 P158 ten shop contracts reconcile and recover from a blocked payout', () => {
    for (let day=1; day<=10; day++) {
        let a = Arch.start(Home)
        const s = {...Tide.start(), day}
        a.home.coins = 5000
        const shop = (day*7+3)%10
        assert.ok(Enterprise.act(a, s, 'open', shop))
        for (let n=0; n<4; n++) assert.ok(Enterprise.act(a, s, 'buy', shop))
        assert.ok(Enterprise.act(a, s, 'dispatch', shop))
        assert.equal(a.home.coins, 5000-a.enterprise.cost)
        assert.equal(a.enterprise.stock[shop], 0)
        const payout = (10+shop*2)*7 + 10
        s.day++
        assert.ok(Enterprise.wake(a, s))
        assert.equal(a.enterprise.income, 0)
        s.day++
        a.home.coins = 1e12-payout+1
        assert.ok(Enterprise.wake(a, s))
        assert.deepEqual(a.enterprise.cargo, [day, shop])
        assert.equal(a.enterprise.contracts, 0)
        a = load(a, s)
        a.home.coins--
        s.day++
        assert.ok(Enterprise.wake(a, s))
        assert.equal(a.home.coins, 1e12)
        assert.deepEqual(a.enterprise.log.at(-1), [s.day,shop,1,payout])
        assert.equal(a.enterprise.income, payout)
        assert.equal(a.enterprise.contracts, 1)
        assert.equal(a.enterprise.cargo, null)
        assert.equal(Enterprise.wake(a, s), false)
        assert.equal(load(a, s).enterprise.income, payout)
    }
})

test('P133 P135 all residents retain first contact and latest gift; news stays one hop', () => {
    for (const id of Townsfolk.people.keys()) {
        let a = Arch.start(Home)
        const s = {...Tide.start(), day: 1, bag: [12,12,12], bread: 12}
        const favorite = Townsfolk.favourite(id)
        const other = (favorite+1)%4
        const neighbor = id-id%5+(id+1)%5
        const neighborOfNeighbor = id-id%5+(id+2)%5
        assert.ok(Townsfolk.act(a, s, 'talk', id))
        assert.ok(Townsfolk.act(a, s, 'gift', id, favorite))
        assert.ok(!Townsfolk.act(a, s, 'gift', id, other))
        assert.equal(Townsfolk.rumour(a.townsfolk, neighbor, 1), null)
        s.day = 2
        assert.ok(Townsfolk.act(a, s, 'gift', id, other))
        a = load(a, s)
        assert.equal(Townsfolk.rumour(a.townsfolk, neighbor, 2)?.from, id)
        assert.equal(Townsfolk.rumour(a.townsfolk, neighborOfNeighbor, 2), null)
        assert.ok(Townsfolk.act(a, s, 'talk', neighbor))
        assert.equal(Townsfolk.rumour(a.townsfolk, neighbor, 2), null)
        assert.equal(Townsfolk.rumour(a.townsfolk, neighborOfNeighbor, 3), null)
        assert.equal(Townsfolk.rumour(a.townsfolk, neighbor, 3), null)
        s.day = 112
        a = load(a, s)
        assert.match(Townsfolk.recall(a.townsfolk, id, s.day), /第 1 天第一次聊天.*第 2 天收到/)
    }
})

test('P150 a stocked sale changes its shop quote and leaves the other shop unchanged', () => {
    const day=1
    const shop=0
    const s={...Tide.start(), day}
    const a=Arch.start(Home)
    a.home.coins=3000
    for (let i=0; i<2; i++) assert.ok(Enterprise.act(a, s, 'open', i))
    for (let n=0; n<12; n++) {
        assert.ok(Enterprise.act(a, s, 'buy', shop))
        assert.ok(Enterprise.act(a, s, 'stock', shop))
    }
    const other = Enterprise.quote(a.enterprise,1,day)
    assert.equal(Enterprise.quote(a.enterprise,shop,day), 14)
    assert.equal(Enterprise.demand(a.enterprise,shop,day), 3)
    const coins=a.home.coins
    assert.ok(Enterprise.act(a,s,'sell',shop))
    assert.equal(a.home.coins-coins,42)
    assert.deepEqual([a.enterprise.sold[shop],a.enterprise.shelf[shop]],[3,9])
    const saved=load(a,s)
    assert.equal(Enterprise.quote(saved.enterprise,shop,day),13)
    assert.equal(Enterprise.demand(saved.enterprise,shop,day),3)
    assert.equal(Enterprise.quote(saved.enterprise,1,day),other)
    assert.equal(Enterprise.act(a,s,'sell',shop),false)
    assert.notEqual(Enterprise.quote(saved.enterprise,shop,8),Enterprise.quote(saved.enterprise,shop,15))
})
