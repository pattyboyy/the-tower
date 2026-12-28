import test from 'node:test'
import assert from 'node:assert/strict'
import { tasks, book } from '../src/tasks.js'
import { things } from '../src/things.js'
import { objects } from '../src/story.js'
import { noticeMark, objectMark, taskMark } from '../src/task-marks.js'

test('Each open task has a distinct ticket with no extra text in the heading', () => {
  const progress = { tasks: Object.fromEntries(tasks.map(({ id }) => [id, 'open'])), facts: {} }
  const marks = book(progress).map(taskMark)
  assert.equal(new Set(marks).size, tasks.length)
  for (const mark of marks) {
    assert.match(mark, /^<svg [^>]*aria-hidden="true"/)
    assert.equal(mark.replace(/<[^>]+>/g, ''), '')
    assert.doesNotMatch(mark, /href=|undefined|NaN/)
  }
})

test('The journal leaves closed and unrecognized tasks unillustrated', () => {
  for (const state of ['done', 'lost', undefined]) {
    for (const { id } of tasks) assert.equal(taskMark({ id, state }), '')
  }
  for (const id of ['unknown', 'constructor', '__proto__']) assert.equal(taskMark({ id, state: 'open' }), '')
})

test('Each journal object has a distinct drawing without adding text to its heading', () => {
  const marks = [...objects, ...things].map(({ id }) => objectMark(id))
  assert.equal(new Set(marks).size, marks.length)
  for (const mark of marks) {
    assert.match(mark, /^<svg [^>]*aria-hidden="true"/)
    assert.match(mark, /<path d="M[MLHVZQATCSmlhvzqatcs0-9 .,-]+"/)
    assert.equal(mark.replace(/<[^>]+>/g, ''), '')
  }
  for (const id of ['unknown', 'constructor', '__proto__']) assert.equal(objectMark(id), '')
})

test('Transcript marks distinguish journal, task and inventory updates without speaking extra text', () => {
  const kinds = ['task', 'task open', 'task done', 'task lost', 'item', 'mind cost', 'good', 'bad']
  const marks = kinds.map(noticeMark)
  assert.equal(new Set(marks).size, kinds.length)
  for (const mark of marks) {
    assert.match(mark, /^<svg aria-hidden="true" focusable="false"/)
    assert.equal(mark.replace(/<[^>]+>/g, ''), '')
    assert.doesNotMatch(mark, /href=|undefined|NaN/)
  }
  assert.equal(noticeMark('mind'), noticeMark('mind cost'))
  for (const kind of ['', 'constructor', '__proto__', 'other']) assert.equal(noticeMark(kind), '')
})
