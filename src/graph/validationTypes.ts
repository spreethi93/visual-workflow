export type ValidationError = {
  id: string
  message: string
  nodeId?: string
  edgeId?: string
}

export type ValidationResult = {
  isValid: boolean
  errors: ValidationError[]
}
