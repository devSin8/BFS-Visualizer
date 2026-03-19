# BFS Visualizer (React + TypeScript + Tailwind + React Flow)

An interactive Breadth-First Search (BFS) visualizer with:
- Graph editor (add nodes, add edges, directed/undirected)
- Step-by-step BFS traversal engine (queue, visited, parent mapping)
- Animated visualization (current node, queue/visited colors, traversal highlight)
- Dynamic BFS tree panel that expands as BFS discovers nodes
- Controls: Play/Pause, Step Back/Forward, Reset, Speed slider
- Save/Load graph (localStorage) + Example graph

## Folder Structure
```
bfs-visualizer/
  src/
    bfs/
      bfsEngine.ts        # BFS step generator
      types.ts            # Types for steps/model
    components/
      GraphEditor/GraphEditor.tsx     # React Flow graph + add-node/add-edge UI
      BFSControls/BFSControls.tsx      # Run BFS + playback controls + speed
      ExplanationPanel/ExplanationPanel.tsx  # Step explanation, queue, visited
      BFSTreeView/BFSTreeView.tsx     # Expanding BFS tree diagram
      Legend/Legend.tsx              # Color legend
      DarkModeToggle/DarkModeToggle.tsx
    examples/examples.ts
    store/useBfsStore.ts             # Zustand store (graph + steps + playback)
    App.tsx
    main.tsx
    index.css                        # Tailwind base + BFS edge pulse animation
  index.html
  tailwind.config.js
  postcss.config.cjs
  vite.config.ts
```

## Setup
From `aiapp/bfs-visualizer`:
```bash
npm install
npm run dev -- --port 5173
```

Open `http://localhost:5173`.

## How to Use
1. Click **Load Example** (optional).
2. Add nodes by choosing **Add Node**, then click the canvas.
3. Add edges by choosing **Add Edge**:
   - click a source node, then click a target node
   - optional weight is stored and shown on the edge
4. Choose **Start Node**
5. Click **Run BFS**
6. Use **Play/Pause**, **Back/Forward**, and **Speed** to step through the algorithm.
7. The right-bottom panel shows the BFS tree expanding over time.

## Save/Load
- **Save** stores the current graph in `localStorage`.
- **Load** restores it (and clears any previous BFS steps).

