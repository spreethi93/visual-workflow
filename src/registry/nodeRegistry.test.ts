import { describe, expect, it, vi } from 'vitest'
import type { WorkflowNodeDefinition } from './nodeRegistry.types'
import {
  getWorkflowNodeDefinition,
  isConfigurableNodeType,
  workflowNodeDefinitions,
  workflowNodeTypes,
} from './nodeRegistry'

describe('nodeRegistry', () => {
  it('exposes every registered node to React Flow nodeTypes', () => {
    workflowNodeDefinitions.forEach((definition) => {
      expect(workflowNodeTypes[definition.type]).toBe(definition.component)
    })
  })

  it('returns registry metadata by type', () => {
    expect(getWorkflowNodeDefinition('condition')).toMatchObject({
      type: 'condition',
      sourceHandles: ['true', 'false'],
      requiredSourceHandles: ['true', 'false'],
    })
  })

  it('detects configurable node types from registry metadata', () => {
    expect(isConfigurableNodeType('action')).toBe(true)
    expect(isConfigurableNodeType('trigger')).toBe(false)
  })

  it('supports future node definitions through the same metadata contract', () => {
    const FutureNode = vi.fn(() => null)
    const futureDefinition = {
      type: 'delay',
      label: 'Delay',
      description: 'Waits before continuing',
      component: FutureNode,
      paletteClassName: 'delay',
      configurable: true,
      configTitle: 'Configure delay',
      configLabel: 'Delay duration',
      sourceHandles: ['out'],
      targetHandles: ['in'],
      minIncoming: 1,
      maxIncoming: 1,
      maxOutgoing: 1,
      requireConfigText: true,
    } satisfies WorkflowNodeDefinition

    expect(futureDefinition).toMatchObject({
      type: 'delay',
      sourceHandles: ['out'],
      targetHandles: ['in'],
    })
  })
})
