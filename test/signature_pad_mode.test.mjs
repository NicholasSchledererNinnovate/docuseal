import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import { syncSignaturePadMode } from '../app/javascript/submission_form/signature_pad_mode.mjs'

const validationSource = await readFile(
  new URL('../app/javascript/submission_form/validate_signature.js', import.meta.url),
  'utf8'
)
const { isValidSignatureCanvas } = await import(
  `data:text/javascript,${encodeURIComponent(validationSource)}`
)

function padFixture () {
  return {
    active: true,
    strokes: [],
    off () { this.active = false },
    on () { this.active = true },
    // Real SignaturePad exposes clear(); the fixture has to as well, or the
    // typed-mode path throws before it can be asserted on.
    clear () { this.strokes = [] },
    pointerDown (point) {
      if (this.active) this.strokes.push([point])
    }
  }
}

test('typed mode ignores clicks on the rendered signature preview', () => {
  const pad = padFixture()

  syncSignaturePadMode(pad, true)
  pad.pointerDown({ x: 10, y: 10 })

  assert.equal(pad.active, false)
  assert.deepEqual(pad.strokes, [])
})

test('entering typed mode discards strokes already recorded on the canvas', () => {
  // The actual defect behind #446: pad.off() stops new strokes but leaves earlier
  // ones in pad.toData(), and the "too small or simple" validator reads that
  // regardless of the current mode. A signer who so much as clicked the canvas
  // before switching to Type was rejected. Clearing on the way in is the fix.
  const pad = padFixture()

  pad.pointerDown({ x: 10, y: 10 })
  assert.deepEqual(pad.strokes, [[{ x: 10, y: 10 }]])

  syncSignaturePadMode(pad, true)

  assert.equal(pad.active, false)
  assert.deepEqual(pad.strokes, [])
})

test('switching back to draw mode restores stroke recording', () => {
  const pad = padFixture()

  syncSignaturePadMode(pad, true)
  syncSignaturePadMode(pad, false)
  pad.pointerDown({ x: 10, y: 10 })

  assert.equal(pad.active, true)
  assert.deepEqual(pad.strokes, [[{ x: 10, y: 10 }]])
})

test('small or straight drawn signatures remain invalid', () => {
  assert.equal(isValidSignatureCanvas([{ points: [{ x: 1, y: 1 }] }]), false)
  assert.equal(isValidSignatureCanvas([{
    points: [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 20 },
      { x: 30, y: 30 }
    ]
  }]), false)
})

test('a curved drawn signature remains valid', () => {
  assert.equal(isValidSignatureCanvas([{
    points: [
      { x: 0, y: 0 },
      { x: 8, y: 22 },
      { x: 18, y: -8 },
      { x: 28, y: 18 },
      { x: 40, y: 0 }
    ]
  }]), true)
})
