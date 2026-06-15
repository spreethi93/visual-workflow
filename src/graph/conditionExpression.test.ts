import { describe, expect, it } from 'vitest'
import { evaluateConditionExpression } from './conditionExpression'

describe('evaluateConditionExpression', () => {
  it('evaluates a return-style boolean ternary expression', () => {
    expect(evaluateConditionExpression('return true ? true : false;')).toEqual({
      isValid: true,
      value: true,
    })
  })

  it('evaluates the false branch of a boolean ternary expression', () => {
    expect(evaluateConditionExpression('return false ? true : false;')).toEqual({
      isValid: true,
      value: false,
    })
  })

  it('allows expression text without return and semicolon', () => {
    expect(evaluateConditionExpression('false ? false : true')).toEqual({
      isValid: true,
      value: true,
    })
  })

  it('rejects non-boolean ternary expressions', () => {
    expect(evaluateConditionExpression('return true ? "yes" : "no";')).toEqual(
      expect.objectContaining({
        isValid: false,
      }),
    )
  })
})
