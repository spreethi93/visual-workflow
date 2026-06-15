# Visual Workflow

A React-based visual workflow editor built with React Flow. The MVP supports draggable workflow nodes, valid node-to-node connections, save-time validation, and multiple saved workflows persisted in browser `localStorage`.

## 1. How To Run The Application

1. Install dependencies:

```sh
npm install
```

2. Start the application:

```sh
npm run dev
```

3. Open the app:

```text
http://localhost:3002/
```

Useful checks:

```sh
npm run build
npm run lint
npm run test
```

## 2. Architecture Overview

The app is split into UI composition, editor state, graph/domain logic, registry configuration, persistence, and React Flow canvas rendering.

```mermaid
flowchart TD
  App["App.tsx"] --> EditorProvider["WorkflowEditorProvider"]
  EditorProvider --> WorkflowEditor["WorkflowEditor"]

  subgraph uiBoundary [UI Boundary]
    WorkflowEditor --> Sidebar["sidebar/WorkflowSidebar"]
    WorkflowEditor --> Toolbar["toolbar/EditorToolbar"]
    WorkflowEditor --> Canvas["canvas/WorkflowCanvas"]
    WorkflowEditor --> Palette["palette/NodePalette"]
    WorkflowEditor --> Panels["panels/ValidationPanel"]
    WorkflowEditor --> Modals["modals/NodeConfigModal"]
    Canvas --> NodeViews["nodes/*"]
  end

  subgraph stateBoundary [State Boundary]
    EditorProvider --> EditorState["Editor state and actions"]
    EditorState --> History["Undo redo history"]
  end

  subgraph domainBoundary [Domain Boundary]
    EditorProvider --> GraphModel["graph/model"]
    EditorProvider --> Registry["registry/nodeRegistry"]
    EditorProvider --> Validation["validation/*"]
    EditorProvider --> Serialization["serialization/workflowSerializer"]
  end

  subgraph persistenceBoundary [Persistence Boundary]
    Serialization --> Storage["storage/workflowStorage"]
    Storage --> LocalStorage["Browser localStorage"]
  end

  subgraph canvasBoundary [Canvas Boundary]
    Canvas --> ReactFlow["React Flow"]
    ReactFlow --> Coordinates["React Flow coordinate system"]
    ReactFlow --> Edges["SmoothStep edges"]
  end
```

Subsystem folders:

- `src/components/`: editor UI. `WorkflowEditor.tsx` stays at the root; the rest is grouped by role.
- `src/components/canvas/`: React Flow canvas wrapper.
- `src/components/modals/`: modal components.
- `src/components/nodes/`: custom React Flow node renderers and node controls.
- `src/components/palette/`: draggable node palette.
- `src/components/panels/`: validation/error panels.
- `src/components/sidebar/`: saved workflow sidebar.
- `src/components/toolbar/`: editor actions such as save, undo, and redo.
- `src/context/`: workflow editor provider.
- `src/graph/`: graph model, history, validation result types, and graph helpers.
- `src/hooks/`: reusable hooks, including `useWorkflowEditor` and `useWorkflowHistory`.
- `src/registry/`: node type registry and registry types.
- `src/serialization/`: workflow JSON serialization/deserialization.
- `src/storage/`: localStorage adapter.
- `src/validation/`: graph validation and connection rules.
- `src/types/`: shared exported UI/component types.

## 3. Node Type Extensibility Strategy

Node types are configured through `src/registry/nodeRegistry.ts`.

Each node definition owns:

- node `type`
- label and palette description
- React Flow component
- palette styling class
- source and target handle ids
- incoming/outgoing connection limits
- required branch handles
- condition expression type, when applicable
- modal copy for configurable nodes
- start-node, single-instance, and required-count behavior
- registry-driven validation metadata

The registry feeds:

- `NodePalette`, so the palette does not keep a separate node list.
- `WorkflowCanvas`, through React Flow `nodeTypes`.
- `WorkflowEditorContext`, for default labels and single-instance checks.
- `connectionRules`, for live edge validation.
- `validateWorkflow`, for save-time validation.

To add a normal future node type:

1. Create the visual component in `src/components/nodes/`.
2. Add one definition in `src/registry/nodeRegistry.ts`.
3. Add styling only if the node needs custom visuals.

Core canvas rendering should not need to change for standard node additions.

## 4. State Management

The app uses React Context for editor state.

`WorkflowEditorProvider` owns:

- saved workflow list
- selected workflow id
- workflow name
- graph nodes and edges
- viewport
- validation errors
- currently selected configurable node
- undo/redo history

React Flow node and edge changes are stored in the provider and applied through:

- `applyNodeChanges()`
- `applyEdgeChanges()`

Components consume state/actions through `useWorkflowEditor()`. This keeps `App.tsx` small and keeps editor actions centralized.

Undo/redo stack state is delegated to `useWorkflowHistory()`, so the editor provider coordinates workflow actions without owning the low-level history algorithm.

Key actions exposed by the provider:

- create/select workflow
- add/delete/move node
- add/remove connection
- save workflow
- open/close node config modal
- save node config
- update viewport
- undo/redo

## 5. Undo Redo Approach

Undo/redo is split into two layers:

- `src/graph/history.ts`: pure stack operations for `past` and `future`.
- `src/hooks/useWorkflowHistory.ts`: React hook that records graph snapshots, handles grouped changes, and exposes `undo()` / `redo()`.

```mermaid
flowchart TD
  Change["Graph change"] --> Record["Record current graph"]
  Record --> Mutate["Apply change"]
  Mutate --> Current["Current graph"]

  Current --> Undo["Undo"]
  Undo --> RestorePast["Restore previous graph"]
  RestorePast --> Future["Move current graph to redo stack"]

  Future --> Redo["Redo"]
  Redo --> RestoreFuture["Restore next graph"]
```

The model is intentionally snapshot based. Before a graph-changing operation, the current `WorkflowGraph` is copied into the undo stack. Undo restores the last snapshot and places the current graph in the redo stack. Redo does the reverse.

History is recorded for:

- adding a node
- deleting a node
- moving a node
- adding a connection
- removing a connection
- changing node configuration in the modal

Special grouping rules:

- Node movement is one history entry: capture on drag start, commit on drag stop.
- Node deletion and React Flow's cascading edge deletion are grouped into one history entry.
- Any new graph change clears the redo stack.

## 6. Graph Validation Algorithm

Validation runs on save in `src/validation/validateWorkflow.ts`. Invalid workflows are not persisted.

```mermaid
flowchart TD
  SaveClick["User selects Save workflow"] --> RunValidator["Run validateWorkflow"]
  RunValidator --> RequiredCounts["Check required node counts from registry"]
  RequiredCounts --> DuplicateEdges["Check duplicate edges"]
  DuplicateEdges --> CycleCheck["Run DFS cycle detection"]
  CycleCheck --> BuildReachability["Find registry-defined start node"]
  BuildReachability --> ReachabilityCheck["Traverse reachable nodes from start"]
  ReachabilityCheck --> NodeRules["Apply registry node rules"]

  subgraph nodeRuleChecks [Registry Node Rule Checks]
    NodeRules --> ConfigText["Required config text"]
    NodeRules --> IncomingLimits["Incoming min and max"]
    NodeRules --> OutgoingLimits["Outgoing min and max"]
    NodeRules --> RequiredHandles["Required source handles"]
    NodeRules --> IncomingAllowed["Incoming allowed or blocked"]
  end

  ConfigText --> CollectErrors["Collect validation errors"]
  IncomingLimits --> CollectErrors
  OutgoingLimits --> CollectErrors
  RequiredHandles --> CollectErrors
  IncomingAllowed --> CollectErrors
  CycleCheck --> CollectErrors
  DuplicateEdges --> CollectErrors
  RequiredCounts --> CollectErrors
  ReachabilityCheck --> CollectErrors

  CollectErrors --> HasErrors{"Any errors?"}
  HasErrors -->|"Yes"| ShowPanel["Show errors in ValidationPanel"]
  HasErrors -->|"No"| Persist["Persist workflow to localStorage"]
```

The validator:

1. Applies required node counts from the registry, such as exactly one start node.
2. Detects duplicate edges using a source/source-handle/target/target-handle key.
3. Detects cycles with depth-first search:
   - builds an adjacency map from nodes and edges
   - tracks `visiting` nodes for the current DFS path
   - tracks `visited` nodes already proven acyclic
   - reports a cycle if DFS reaches a node already in `visiting`
4. Checks reachability from the registry-defined start node:
   - traverses outgoing edges from the start node
   - every node must be reachable
5. Applies registry-defined node rules:
   - required config text
   - boolean ternary condition expression evaluation
   - min/max incoming connections
   - min/max outgoing connections
   - required source handles, such as `true` and `false`
   - no incoming connections for start-only nodes

Connection-level validation also runs while the user draws edges in `src/validation/connectionRules.ts`, so invalid edges do not snap or persist. It uses the same registry metadata for handle validity and connection limits.

## 7. Canvas Rendering Approach And Coordinate System

The canvas is rendered with `@xyflow/react` in `components/canvas/WorkflowCanvas.tsx`.

React Flow takes care of:

- zooming and panning
- rendering nodes and edges
- dragging nodes
- recalculating edge positions when nodes move
- connection drag interactions
- snapping connections to valid handles
- minimap, background, and controls
- coordinate transforms between screen space and canvas/flow space

The app customizes React Flow by providing:

- custom node components from the node registry
- explicit source and target handles
- `ConnectionMode.Strict` so connections start/end only on compatible handles
- `ConnectionLineType.SmoothStep` and `type: 'smoothstep'` for curved/stepped edges
- `isValidConnection` to reject invalid graph connections before an edge is created

When a node is dropped from the palette, the browser pointer location is converted into React Flow coordinates using `screenToFlowPosition()`. After that, React Flow owns node positioning, edge routing, zoom, pan, and viewport math.

Current node handle model:

- Trigger: one output handle, `out`
- Action: one input `in`, one output `out`
- Condition: one input `in`, two outputs `true` and `false`
- Merge: two inputs `branch-a` and `branch-b`, one output `out`

Condition nodes currently support simple boolean ternary expressions, for example:

```js
return true ? true : false;
```

The evaluator is intentionally narrow: it parses boolean literals in a ternary shape and does not execute arbitrary JavaScript.

## 8. Key Design Tradeoffs And Decisions

- React Flow is used for canvas primitives instead of building graph interactions from scratch.
- The node registry is the source of truth for node metadata, rendering components, handles, and common validation constraints.
- Workflows are saved as versioned JSON through `workflowSerializer`, while `workflowStorage` only handles localStorage.
- Undo/redo uses full graph snapshots for simplicity and predictable restores. 
- Save-time validation blocks invalid workflows. Live connection validation prevents invalid edges while drawing.
- Condition expression evaluation is intentionally limited to boolean ternary literals to avoid arbitrary code execution.
- The current graph model still uses React Flow node/edge types directly, which keeps integration simple but couples the domain model to React Flow.
- Unit tests focus on graph validation, serialization, registry extensibility, and history behavior rather than rendering tests.

## 9. Assumptions Made

- Browser `localStorage` is enough for the MVP; no backend is required yet.
- Multiple workflows are stored in the same browser under a single localStorage key.
- Workflows must be valid before save; incomplete drafts are not persisted.
- Only one Trigger node is allowed per workflow.
- Cycles are not allowed.
- Action and Condition nodes require text configuration before save.
- Condition text is assumed to be a boolean ternary expression such as `return true ? true : false;`.
- Merge nodes require exactly two incoming branches.
- Run simulation is a deferred enhancement.
- The current node config modal intentionally uses a simple text box for Action and Condition nodes.

## 10. Known Limitations

- There is no backend, authentication, sharing, or cross-browser persistence.
- There is no workflow execution engine yet; the Run simulation is still pending.
- Action and Condition configuration are plain text fields for now.
- The graph model is coupled to React Flow types.
- There is no import/export UI for workflow JSON yet.
- There is no workflow rename/delete management beyond editing and saving the current workflow name.
- Undo/redo history is in memory only and resets when switching workflows or refreshing the page.
- Condition expressions do not support variables, comparisons, nested expressions, or arbitrary JavaScript yet.
- Tests do not currently cover browser rendering interactions with React Flow.
