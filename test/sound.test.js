import test from 'node:test'
import assert from 'node:assert/strict'

// Enough of a browser to hear with.
const param = () => ({ value: 0, setValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} })
const started = []
const part = () => {
  const node = { connect: (to) => to, start: (at) => started.push(at), stop() {}, disconnect() {} }
  for (const name of ['frequency', 'gain', 'pan', 'delayTime', 'Q', 'detune', 'playbackRate', 'threshold', 'ratio', 'knee', 'attack', 'release']) node[name] = param()
  return node
}
globalThis.AudioContext = class {
  constructor() {
    this.state = 'running'
    this.currentTime = 10
    this.sampleRate = 100
    this.destination = part()
    globalThis.heard = this
    return new Proxy(this, {
      get: (own, key) =>
        key in own ? own[key] : key === 'createBuffer' ? (n, long) => ({ getChannelData: () => new Float32Array(long) }) : /^create/.test(String(key)) ? part : key === 'resume' || key === 'suspend' ? async () => {} : undefined,
    })
  }
}
const { ambience, audio, everywhere, play } = await import('../src/sound.js')

test('There is not a room in it that stops the night because the sound is on', async () => {
  await audio(true)
  assert.ok(everywhere.length > 60)
  for (const room of everywhere) assert.doesNotThrow(() => ambience(room, 1, { x: 0 }), room)
})

test('The room keeps quiet for a tune, and goes on counting after it', () => {
  const ticks = () => {
    started.length = 0
    ambience('saloon', 1, { x: 0 })
    return started.length
  }
  ambience('saloon', 1, { x: 0 })
  heard.currentTime = 20
  assert.ok(ticks() > 0)
  play([[440, 0, 4, 0.04]], true)
  heard.currentTime = 22
  assert.equal(ticks(), 0)
  play([])
  heard.currentTime = 22.6
  assert.ok(ticks() > 0)
})
