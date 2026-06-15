export type ConditionExpressionResult =
  | {
      isValid: true
      value: boolean
    }
  | {
      isValid: false
      error: string
    }

const booleanTernaryExpressionPattern = /^(?:return\s+)?(true|false)\s*\?\s*(true|false)\s*:\s*(true|false)\s*;?$/i

function parseBooleanLiteral(value: string) {
  return value.toLowerCase() === 'true'
}

export function evaluateConditionExpression(expression: string): ConditionExpressionResult {
  const match = expression.trim().match(booleanTernaryExpressionPattern)

  if (!match) {
    return {
      isValid: false,
      error: 'Condition must be a boolean ternary expression, e.g. return true ? true : false;',
    }
  }

  const condition = parseBooleanLiteral(match[1])
  const trueBranch = parseBooleanLiteral(match[2])
  const falseBranch = parseBooleanLiteral(match[3])

  return {
    isValid: true,
    value: condition ? trueBranch : falseBranch,
  }
}
