'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const Arch = require('./arch.js')
const Enterprise = require('./enterprise.js')
const Home = require('./home.js')
const Rules = require('./rules.js')

const limit = 1e12
const clone = value => JSON.parse(JSON.stringify(value))
function reload(arch, base) {
    const saved = Arch.read(JSON.stringify({version:Arch.format, rev:1, arch, base}), Rules, Home)
    assert.ok(saved, 'valid full save')
    return saved.arch
}

test('P158 payroll does not post if an automatic sale cannot post its income', () => {
    let a = Arch.start(Home)
    const s = Rules.start()
    a.home.coins = 250
    for (const op of ['open', 'buy', 'stock']) assert.ok(Enterprise.act(a, s, op, 0))
    assert.ok(Enterprise.act(a, s, 'shift', 0, 1))

    a.enterprise.income = limit
    a = reload(a, s)
    const before = clone(a.enterprise)
    const balance = a.home.coins
    s.day = 2
    assert.ok(Enterprise.wake(a, s))
    assert.equal(a.enterprise.last, 2)
    assert.equal(a.home.coins, balance)
    assert.deepEqual(a.enterprise, {...before, last:2})

    s.day = 3
    const price = Enterprise.quote(a.enterprise, 0, s.day)
    a.enterprise.income = limit-price
    assert.ok(Enterprise.wake(a, s))
    assert.equal(a.home.coins, balance+price-5)
    assert.deepEqual(a.enterprise.log.slice(-2), [[3,0,0,5],[3,0,1,price]])
    assert.equal(a.enterprise.income, limit)
    assert.equal(a.enterprise.shelf[0], 0)
    assert.deepEqual(reload(a, s).enterprise, a.enterprise)
})

test('P158 rolling off older entries keeps the lifetime balance and the latest 28 items', () => {
    const a = Arch.start(Home)
    const s = Rules.start()
    a.home.coins = 3000
    assert.ok(Enterprise.act(a, s, 'open', 1))
    const initial = [1, 1, 0, 40]
    const ledger = [initial]
    for (let n=0; n<16; n++) {
        s.day = n+1
        assert.ok(Enterprise.act(a, s, 'buy', 1))
        ledger.push([s.day, 1, 0, 12])
        assert.ok(Enterprise.act(a, s, 'stock', 1))
        const price = Enterprise.quote(a.enterprise, 1, s.day)
        assert.ok(Enterprise.act(a, s, 'sell', 1))
        ledger.push([s.day, 1, 1, price])
        assert.equal(Enterprise.act(a, s, 'sell', 1), false)
        assert.deepEqual(a.enterprise.log, ledger.slice(-28))
    }
    const sum = kind => ledger.reduce((total, entry) => total+(entry[2]===kind?entry[3]:0),0)
    const actual = reload(a, s)
    assert.equal(actual.enterprise.cost, sum(0))
    assert.equal(actual.enterprise.income, sum(1))
    assert.equal(actual.home.coins, 3000+sum(1)-sum(0))
    assert.equal(actual.enterprise.log.length, 28)
    assert.deepEqual(actual.enterprise.log, ledger.slice(-28))
})

test('P149 nine assistant harvests fall short and ten qualify at the year boundary', () => {
    for (const plots of [9,10]) {
        let a = Arch.start(Home)
        const s = {...Rules.start(), day:105}
        a.home.coins = 1000
        assert.ok(Enterprise.act(a, s, 'build', 0))
        assert.ok(Enterprise.act(a, s, 'assistant', 0))
        for (let n=0; n<plots; n++) assert.ok(Enterprise.act(a, s, 'plant', 0))
        for (let day=106; day<112; day++) {
            s.day = day
            assert.ok(Enterprise.wake(a, s))
            assert.equal(a.enterprise.award, 0)
        }
        assert.equal(a.enterprise.harvest, plots)
        a = reload(a, s)
        const before = a.home.coins
        s.day = 112
        assert.ok(Enterprise.wake(a, s))
        const qualified = plots === 10
        assert.equal(a.enterprise.award, Number(qualified))
        assert.equal(a.home.coins, before+(qualified?80:0))
        assert.equal(Enterprise.wake(a, s), false)
        assert.equal(reload(a, s).enterprise.award, Number(qualified))
    }
})

test('P159 settled contracts raise reputation while the sale multiplier caps at fifteen', () => {
    let a = Arch.start(Home)
    const s = Rules.start()
    a.home.coins = 12000
    for (let i=0; i<10; i++) assert.ok(Enterprise.act(a, s, 'open', i))
    const atFixedDate = []
    const quote = () => Enterprise.quote(a.enterprise, 9, 1)
    atFixedDate.push(quote())
    for (let cycle=0; cycle<16; cycle++) {
        s.day = 3*cycle+1
        const shop = (s.day*7+3)%10
        for (let n=0; n<4; n++) assert.ok(Enterprise.act(a, s, 'buy', shop))
        assert.ok(Enterprise.act(a, s, 'dispatch', shop))
        assert.equal(a.enterprise.contracts, cycle)
        s.day += 2
        assert.ok(Enterprise.wake(a, s))
        assert.equal(a.enterprise.contracts, cycle+1)
        assert.equal(a.enterprise.cargo, null)
        a = reload(a, s)
        atFixedDate.push(quote())
    }
    assert.ok(atFixedDate.slice(1).every((price,i) => price>=atFixedDate[i]))
    assert.ok(atFixedDate[15]>atFixedDate[0])
    assert.equal(atFixedDate[15], atFixedDate[16])
})
