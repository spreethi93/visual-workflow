import type { NodeTypes } from '@xyflow/react'
import type { WorkflowNodeType } from '../graph'
import { ActionNode } from '../components/nodes/ActionNode'
import { ConditionNode } from '../components/nodes/ConditionNode'
import { MergeNode } from '../components/nodes/MergeNode'
import { TriggerNode } from '../components/nodes/TriggerNode'
import type { WorkflowNodeDefinition } from './nodeRegistry.types'

export const workflowNodeDefinitions = [
  {
    type: 'trigger',
    label: 'Trigger',
    description: 'Starts the workflow',
    component: TriggerNode,
    paletteClassName: 'trigger',
    isStart: true,
    singleInstance: true,
    requiredCount: 1,
    allowIncoming: false,
    sourceHandles: ['out'],
    targetHandles: [],
    minOutgoing: 1,
    maxOutgoing: 1,
  },
  {
    type: 'action',
    label: 'Action',
    description: 'Runs a configured step',
    component: ActionNode,
    paletteClassName: 'action',
    configurable: true,
    configTitle: 'Configure action',
    configLabel: 'Action text',
    configPlaceholder: 'e.g. Send notification email',
    requireConfigText: true,
    sourceHandles: ['out'],
    targetHandles: ['in'],
    minIncoming: 1,
    maxIncoming: 1,
    maxOutgoing: 1,
  },
  {
    type: 'condition',
    label: 'Condition',
    description: 'Splits into true or false',
    component: ConditionNode,
    paletteClassName: 'condition',
    configurable: true,
    configTitle: 'Configure condition',
    configLabel: 'Condition text',
    configPlaceholder: 'e.g. return true ? true : false;',
    requireConfigText: true,
    configExpressionType: 'booleanTernary',
    sourceHandles: ['true', 'false'],
    targetHandles: ['in'],
    minIncoming: 1,
    maxIncoming: 1,
    requiredSourceHandles: ['true', 'false'],
    uniqueSourceHandles: true,
  },
  {
    type: 'merge',
    label: 'Merge',
    description: 'Joins two branches',
    component: MergeNode,
    paletteClassName: 'merge',
    sourceHandles: ['out'],
    targetHandles: ['branch-a', 'branch-b'],
    minIncoming: 2,
    maxIncoming: 2,
    maxOutgoing: 1,
    uniqueTargetHandles: true,
  },
] satisfies WorkflowNodeDefinition[]

export const workflowNodeRegistry = Object.fromEntries(
  workflowNodeDefinitions.map((definition) => [definition.type, definition]),
) as Record<string, WorkflowNodeDefinition>

export const workflowNodeTypes = Object.fromEntries(
  workflowNodeDefinitions.map((definition) => [definition.type, definition.component]),
) satisfies NodeTypes

export function getWorkflowNodeDefinition(type: WorkflowNodeType) {
  return workflowNodeRegistry[type]
}

export function isConfigurableNodeType(type: WorkflowNodeType) {
  return Boolean(getWorkflowNodeDefinition(type)?.configurable)
}
