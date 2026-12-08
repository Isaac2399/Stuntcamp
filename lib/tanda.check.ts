import assert from "node:assert/strict"
import { settle } from "./tanda.ts"

const full = settle(2300, 50, 1000)
assert.equal(full.mode, "utilidad")
assert.equal(full.profit, 6)
assert.equal(full.payout, 56)
assert.equal(full.farmerProfit, 180)
assert.equal(full.farmerFromSale, 1180)
assert.equal(full.releasedNow, 20)
assert.equal(full.heldForLater, 30)

const twenty = settle(2300, 20, 1000)
assert.equal(twenty.profit, 2.4)
assert.equal(twenty.payout, 22.4)

const thirty = settle(2300, 30, 1000)
assert.equal(thirty.profit, 3.6)
assert.equal(thirty.payout, 33.6)

const partial = settle(2300, 50, 400)
assert.equal(partial.profit, 6)
assert.equal(partial.investorProfitPool, 48)
assert.equal(partial.farmerProfit, 252)

const short = settle(1600, 50, 1000)
assert.equal(short.mode, "contingencia")
assert.equal(short.profit, 0)
assert.equal(short.payout, 40)

const even = settle(2000, 50, 1000)
assert.equal(even.mode, "contingencia")
assert.equal(even.payout, 50)

console.log("tanda checks ok")
