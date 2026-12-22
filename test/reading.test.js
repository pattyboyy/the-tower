import test from 'node:test'
import assert from 'node:assert/strict'
import { canRead, flapWords, lines, reading, settled } from '../src/reading.js'

const night = (facts = {}, extra = {}) => ({ minutes: 82, facts: { night: 'side-door', ...facts }, knows: {}, people: {}, ...extra })
const signed = (facts = {}, extra = {}) =>
  night({ nightKeys: 'signe', signeOutside: true, ...facts }, { people: { sidedoor: { visited: ['open', 'written'] } }, ...extra })
const hers = (p) => reading(p).filter((x) => x.who === 'Signe Lindholm').map((x) => x.text)
const order = (p, stop) => hers(p).find((t) => t.startsWith('“Order ' + stop + '.'))

test('The book is read at midnight only if he went out by the side door and she is in', () => {
  assert.equal(canRead(signed()), true, 'she came in and signed')
  assert.equal(canRead(night({ nightKeys: 'signe', signeOutside: true }, { people: { sidedoor: { visited: ['open'] } } })), true, 'she is in from the moment it opens')
  assert.equal(canRead(night({ nightKeys: 'signe' })), true, 'she was behind him in the lobby')
  assert.equal(canRead(night({ nightKeys: 'elias' })), false, 'she is on the bench, and then on the boat')
  assert.equal(canRead(night({ nightKeys: 'signe', signeOutside: true })), false, 'she went round and he opened on nobody')
  assert.equal(canRead(signed({ night: 'roofs' })), false)
  assert.equal(canRead(signed({ night: 'came-down' })), false)
})

test('Fifteen lines, in the book’s order, and the round was walked properly', () => {
  assert.deepEqual(
    lines.map(([stop]) => stop),
    ['1440', '1001', '318', '87', '54', '12', '10', '8', '6', '4', '3', '2', 'G', 'B1', 'B7'],
  )
  const said = hers(signed())
  assert.equal(said.length, 17)
  assert.match(said.at(-1), /The round was walked properly\. Relief appeared 23:40\./)
  assert.ok(hers(signed()).every((t) => t.startsWith('“') && t.endsWith('”')))
})

test('She is exact about what he said through the flap', () => {
  for (const [why, words] of Object.entries(flapWords)) assert.ok(order(signed({ why }), 'G').includes('‘' + words + '’'), why)
  assert.match(order(signed({ why: 'none' }), 'G'), /first thing in this book he did not copy/)
  assert.match(order(night({ nightKeys: 'signe' }), 'G'), /on nobody\. I was in already/)
  assert.ok(!/Relief appeared/.test(hers(night({ nightKeys: 'signe' })).at(-1)))
  const early = signed({}, { minutes: 76 })
  assert.match(order(early, 'G'), /at 23:33/)
})

test('What he did with each order is read back, and where she cannot help it she says so', () => {
  const p = signed({ books: 'closed', pledge: 'returned', hire: 'liv', notices: 'live', sunrise: 'notice', pear: 'relief' }, { desk: ['pear'] })
  assert.match(order(p, '1440'), /closed its books.*watch in a drawer, it is going/)
  assert.match(order(p, '54'), /That was my daughter/)
  assert.match(order(p, '10'), /You are hearing one/)
  assert.match(order(p, '1001'), /It was not my idea/)
  assert.match(order(p, 'B7'), /I have eaten it/)
  assert.match(order(signed({ pear: 'relief' }), 'B7'), /He took it with him/)
  assert.match(order(signed(), '4'), /Not touched.*still kindling/)
  assert.match(order(signed({ bell: 'silenced' }, { knows: { chair: true } }), '12'), /did not attend\. The bell did not ring.*walked round it/)
})

test('Arithmetic counts what was in his hand', () => {
  assert.equal(settled(signed()), 2, 'G he opened, and 12 he did not attend')
  const p = signed({ books: 'kept', steam: 'tenants', view: 'struck', parcel: 'returned' })
  assert.equal(settled(p), 6)
  assert.match(reading(p).find((x) => x.who === 'Arithmetic').text, /^Six of fifteen in your hand/)
})
