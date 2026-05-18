/**
 * ScoreInput unit tests — increment/decrement/caps/optional mode
 * Spec ref: test-criteria.md §MATCH-3, §TEST-1
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ScoreInput from '@/components/ScoreInput.vue'

function mountInput(props: {
  scoreA?: number | null
  scoreB?: number | null
  optional?: boolean
  disabled?: boolean
}) {
  return mount(ScoreInput, {
    props: {
      scoreA: props.scoreA ?? null,
      scoreB: props.scoreB ?? null,
      optional: props.optional ?? false,
      disabled: props.disabled ?? false,
    },
  })
}

describe('ScoreInput', () => {
  // ── Increment ─────────────────────────────────────────────────────────────

  it('emits update:scoreA with incremented value', async () => {
    const wrapper = mountInput({ scoreA: 5, scoreB: 3 })
    // '+' button for A is the 3rd button (index 2): decA, input, incA | decB, input, incB
    // aria-label="Aumenta punteggio" buttons — first one is for team A
    const incButtons = wrapper.findAll('button[aria-label="Aumenta punteggio"]')
    await incButtons[0].trigger('click')
    const emitted = wrapper.emitted('update:scoreA')
    expect(emitted).toBeTruthy()
    expect(emitted![0]).toEqual([6])
  })

  it('emits update:scoreB with incremented value', async () => {
    const wrapper = mountInput({ scoreA: 2, scoreB: 3 })
    const incButtons = wrapper.findAll('button[aria-label="Aumenta punteggio"]')
    await incButtons[1].trigger('click')
    const emitted = wrapper.emitted('update:scoreB')
    expect(emitted).toBeTruthy()
    expect(emitted![0]).toEqual([4])
  })

  // ── Decrement ─────────────────────────────────────────────────────────────

  it('emits update:scoreA with decremented value', async () => {
    const wrapper = mountInput({ scoreA: 5, scoreB: 3 })
    const decButtons = wrapper.findAll('button[aria-label="Riduci punteggio"]')
    await decButtons[0].trigger('click')
    const emitted = wrapper.emitted('update:scoreA')
    expect(emitted).toBeTruthy()
    expect(emitted![0]).toEqual([4])
  })

  it('does not go below 0 — decrement button is disabled at 0', () => {
    const wrapper = mountInput({ scoreA: 0, scoreB: 5 })
    const decButtons = wrapper.findAll('button[aria-label="Riduci punteggio"]')
    // Button should be disabled at 0
    expect(decButtons[0].attributes('disabled')).toBeDefined()
  })

  it('does not emit update:scoreA below 0 when forced', async () => {
    const wrapper = mountInput({ scoreA: 0, scoreB: 5 })
    const decButtons = wrapper.findAll('button[aria-label="Riduci punteggio"]')
    // Disabled button shouldn't fire, but even if clicked value is clamped
    await decButtons[0].trigger('click')
    const emitted = wrapper.emitted('update:scoreA')
    // Either not emitted, or emitted with 0, never -1
    if (emitted) {
      expect(emitted[0][0]).toBeGreaterThanOrEqual(0)
    }
  })

  // ── Score cap at 20 ───────────────────────────────────────────────────────

  it('increment button is disabled at max score (20)', () => {
    const wrapper = mountInput({ scoreA: 20, scoreB: 5 })
    const incButtons = wrapper.findAll('button[aria-label="Aumenta punteggio"]')
    expect(incButtons[0].attributes('disabled')).toBeDefined()
  })

  it('does not emit above 20 when forced', async () => {
    const wrapper = mountInput({ scoreA: 20, scoreB: 5 })
    const incButtons = wrapper.findAll('button[aria-label="Aumenta punteggio"]')
    await incButtons[0].trigger('click')
    const emitted = wrapper.emitted('update:scoreA')
    if (emitted) {
      expect(emitted[0][0]).toBeLessThanOrEqual(20)
    }
  })

  // ── Optional mode ─────────────────────────────────────────────────────────

  it('shows no validation error with optional=true and both scores null', () => {
    const wrapper = mountInput({ scoreA: null, scoreB: null, optional: true })
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })

  it('shows validation error with optional=false and null score', () => {
    const wrapper = mountInput({ scoreA: null, scoreB: null, optional: false })
    expect(wrapper.find('[role="alert"]').exists()).toBe(true)
  })

  // ── Disabled state ────────────────────────────────────────────────────────

  it('all buttons are disabled when disabled=true', () => {
    const wrapper = mountInput({ scoreA: 5, scoreB: 3, disabled: true })
    const buttons = wrapper.findAll('button')
    buttons.forEach(btn => {
      expect(btn.attributes('disabled')).toBeDefined()
    })
  })

  it('inputs are disabled when disabled=true', () => {
    const wrapper = mountInput({ scoreA: 5, scoreB: 3, disabled: true })
    const inputs = wrapper.findAll('input')
    inputs.forEach(input => {
      expect(input.attributes('disabled')).toBeDefined()
    })
  })

  // ── Display values ────────────────────────────────────────────────────────

  it('displays scoreA value in input', () => {
    const wrapper = mountInput({ scoreA: 7, scoreB: 2 })
    const inputs = wrapper.findAll('input')
    expect(inputs[0].element.value).toBe('7')
  })

  it('displays empty string for null score', () => {
    const wrapper = mountInput({ scoreA: null, scoreB: null, optional: true })
    const inputs = wrapper.findAll('input')
    expect(inputs[0].element.value).toBe('')
  })

  // ── Input event ───────────────────────────────────────────────────────────

  it('emits update:scoreA on manual input', async () => {
    const wrapper = mountInput({ scoreA: 5, scoreB: 3 })
    const inputs = wrapper.findAll('input')
    await inputs[0].setValue('8')
    await inputs[0].trigger('input')
    const emitted = wrapper.emitted('update:scoreA')
    expect(emitted).toBeTruthy()
  })
})
