import assert from 'node:assert/strict'
import { test } from 'node:test'
import { subscribeToProjectReturn } from '../src/project-navigation.ts'

test('leaving and restoring Connect clears the project dialog and its Opening state', () => {
  const browser = new EventTarget()
  let state = { dialog: 'v-drive' as string | null, busy: true, error: 'old error' }
  const unsubscribe = subscribeToProjectReturn(browser, () => {
    state = { dialog: null, busy: false, error: '' }
  })
  browser.dispatchEvent(new Event('pagehide'))
  assert.deepEqual(state, { dialog: null, busy: false, error: '' })
  state = { dialog: 'solar-energy', busy: true, error: 'restored state' }
  browser.dispatchEvent(new Event('pageshow'))
  assert.deepEqual(state, { dialog: null, busy: false, error: '' })
  unsubscribe()
  state.busy = true
  browser.dispatchEvent(new Event('pageshow'))
  assert.equal(state.busy, true, 'unmounted pages must remove their listeners')
})
