<template>
  <!-- Fullscreen overlay for route editing -->
  <div class="fixed inset-0 hidden z-[9999] flex flex-row bg-[#111827] text-white">
    <!-- Left controls -->
    <div class="w-72 p-3 border-r border-white/10 flex flex-col gap-3 text-xs">
      <h2 class="text-sm font-gilroy-bold mb-1">GTAV Route Editor</h2>
      <p class="text-white/60 mb-2">
        Click on the map to create nodes. Nodes are connected in the order you add them.
      </p>

      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-white/70">Nodes: {{ nodes.length }}</span>
          <button
            class="px-2 py-1 bg-red-600 hover:bg-red-700 text-[11px] font-gilroy-bold uppercase"
            @click="clearAll"
          >
            Clear all
          </button>
        </div>
        <button
          class="w-full px-2 py-1 bg-blue-600 hover:bg-blue-700 text-[11px] font-gilroy-bold uppercase"
          @click="undoLast"
          :disabled="nodes.length === 0"
        >
          Undo last node
        </button>
        <button
          class="w-full px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-[11px] font-gilroy-bold uppercase"
          @click="exportJson"
          :disabled="nodes.length === 0"
        >
          Save / Export JSON
        </button>
      </div>

      <div class="mt-3">
        <h3 class="text-[11px] font-gilroy-bold mb-1">Nodes (in order)</h3>
        <div class="max-h-64 overflow-y-auto space-y-1 pr-1">
          <div
            v-for="n in nodes"
            :key="n.id"
            class="px-2 py-1 bg-[#1f2937] text-[11px] flex justify-between items-center"
          >
            <span>N{{ n.id }}</span>
            <span class="text-white/50">X: {{ n.gameX.toFixed(1) }}, Y: {{ n.gameY.toFixed(1) }}</span>
          </div>
        </div>
      </div>

      <div class="mt-3 text-[11px] text-white/50">
        <p>- Left click on the map to add a node (for graph building/export).</p>
        <p>- Right click once to set route START, second right click to set route END and draw the route.</p>
        <p>- Nodes are connected sequentially for route edges (for export JSON above).</p>
        <p>- "Save / Export JSON" opens a window with the JSON.</p>
      </div>
    </div>

    <!-- Map -->
    <div class="flex-1 h-full">
      <GTAVMapTest
        :markers="allMarkers"
        :routes="allRoutes"
        @map-click-game="onMapClickGame"
        @map-context-game="onMapRightClickGame"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import GTAVMapTest from './GTAVMapTest.vue'

interface RouteNode {
  id: number
  gameX: number
  gameY: number
}

const nodes = ref<RouteNode[]>([])
let nextId = 1

// Hard-coded graph from your JSON (nodes + edges)
const graphNodes = [
  { id: 1, x: -111.962, y: -257.5 },
  { id: 2, x: -84.814, y: -117.256 },
  { id: 3, x: -50.126, y: 24.512 },
  { id: 4, x: 126.334, y: -37.988 },
  { id: 5, x: 76.564, y: -185.854 },
  { id: 6, x: 28.301, y: -298.659 },
  { id: 7, x: 194.203, y: -358.11 },
  { id: 8, x: 233.417, y: -233.11 },
  { id: 9, x: 272.63, y: -106.586 },
  { id: 10, x: 399.319, y: -132.5 },
  { id: 11, x: 357.09, y: -281.89 },
  { id: 12, x: 320.893, y: -394.695 },
  { id: 13, x: 245.482, y: -637.073 },
  { id: 14, x: 109.744, y: -585.244 },
  { id: 15, x: -48.617, y: -544.086 },
  { id: 16, x: -182.848, y: -486.159 },
  { id: 17, x: -262.783, y: -672.134 },
  { id: 18, x: -122.519, y: -723.964 },
  { id: 19, x: 41.875, y: -778.842 },
  { id: 20, x: 171.58, y: -826.098 },
  { id: 21, x: 357.09, y: -681.281 },
  { id: 22, x: 277.155, y: -874.878 },
  { id: 23, x: 400.828, y: -873.354 },
  { id: 24, x: 403.844, y: -685.854 },
  { id: 25, x: 495.844, y: -690.427 },
  { id: 26, x: 500.369, y: -850.488 },
  { id: 27, x: 494.336, y: -966.342 },
  { id: 28, x: 405.352, y: -972.439 },
  { id: 29, x: 228.892, y: -1051.708 },
  { id: 30, x: 112.76, y: -1009.025 },
  { id: 31, x: -21.47, y: -957.195 },
  { id: 32, x: -176.815, y: -903.842 },
  { id: 33, x: -273.34, y: -865.732 },
  { id: 34, x: -265.799, y: -1155.366 },
  { id: 35, x: -95.372, y: -1150.793 },
  { id: 36, x: 58.465, y: -1140.122 },
  { id: 37, x: 221.351, y: -1140.122 },
  { id: 38, x: 230.4, y: -1323.049 },
  { id: 39, x: 105.219, y: -1379.451 },
  { id: 40, x: -113.47, y: -1379.451 },
  { id: 41, x: -214.52, y: -1449.573 },
  { id: 42, x: 337.483, y: -1348.964 },
  { id: 43, x: 498.861, y: -1277.317 },
  { id: 44, x: 535.058, y: -1452.622 },
  { id: 45, x: 470.205, y: -1451.098 },
  { id: 46, x: 322.401, y: -1533.415 },
  { id: 47, x: 248.499, y: -1455.671 },
  { id: 48, x: 67.514, y: -1522.744 },
  { id: 49, x: -116.487, y: -1542.561 },
  { id: 50, x: -127.044, y: -1752.927 },
  { id: 51, x: -24.486, y: -1624.878 },
  { id: 52, x: 58.465, y: -1687.378 },
  { id: 53, x: 183.646, y: -1608.11 },
  { id: 54, x: 289.22, y: -1695 },
  { id: 55, x: 161.023, y: -1781.89 },
  { id: 56, x: 66.006, y: -1909.939 },
  { id: 57, x: -632.293, y: -672.134 },
  { id: 58, x: -635.309, y: -384.025 },
  { id: 59, x: -691.113, y: -231.586 },
  { id: 60, x: -784.621, y: -70 },
  { id: 61, x: -274.848, y: -190.427 },
  { id: 62, x: -255.242, y: -56.281 },
  { id: 63, x: -240.159, y: -403.842 }
]

const graphEdges = [
  { from: 1, to: 2 },
  { from: 2, to: 3 },
  { from: 3, to: 4 },
  { from: 4, to: 5 },
  { from: 5, to: 6 },
  { from: 6, to: 7 },
  { from: 7, to: 8 },
  { from: 8, to: 9 },
  { from: 9, to: 10 },
  { from: 10, to: 11 },
  { from: 11, to: 12 },
  { from: 12, to: 13 },
  { from: 13, to: 14 },
  { from: 14, to: 15 },
  { from: 15, to: 16 },
  { from: 16, to: 17 },
  { from: 17, to: 18 },
  { from: 18, to: 19 },
  { from: 19, to: 20 },
  { from: 20, to: 21 },
  { from: 21, to: 22 },
  { from: 22, to: 23 },
  { from: 23, to: 24 },
  { from: 24, to: 25 },
  { from: 25, to: 26 },
  { from: 26, to: 27 },
  { from: 27, to: 28 },
  { from: 28, to: 29 },
  { from: 29, to: 30 },
  { from: 30, to: 31 },
  { from: 31, to: 32 },
  { from: 32, to: 33 },
  { from: 33, to: 34 },
  { from: 34, to: 35 },
  { from: 35, to: 36 },
  { from: 36, to: 37 },
  { from: 37, to: 38 },
  { from: 38, to: 39 },
  { from: 39, to: 40 },
  { from: 40, to: 41 },
  { from: 41, to: 42 },
  { from: 42, to: 43 },
  { from: 43, to: 44 },
  { from: 44, to: 45 },
  { from: 45, to: 46 },
  { from: 46, to: 47 },
  { from: 47, to: 48 },
  { from: 48, to: 49 },
  { from: 49, to: 50 },
  { from: 50, to: 51 },
  { from: 51, to: 52 },
  { from: 52, to: 53 },
  { from: 53, to: 54 },
  { from: 54, to: 55 },
  { from: 55, to: 56 },
  { from: 56, to: 57 },
  { from: 57, to: 58 },
  { from: 58, to: 59 },
  { from: 59, to: 60 },
  { from: 60, to: 61 },
  { from: 61, to: 62 },
  { from: 62, to: 63 }
]

// Build adjacency list (undirected graph)
const nodeById = new Map<number, { id: number; x: number; y: number }>()
graphNodes.forEach(n => nodeById.set(n.id, n))

const adjacency = new Map<number, number[]>()
graphEdges.forEach(e => {
  if (!adjacency.has(e.from)) adjacency.set(e.from, [])
  if (!adjacency.has(e.to)) adjacency.set(e.to, [])
  adjacency.get(e.from)!.push(e.to)
  adjacency.get(e.to)!.push(e.from)
})

function onMapClickGame(payload: { gameX: number; gameY: number }) {
  nodes.value.push({
    id: nextId++,
    gameX: payload.gameX,
    gameY: payload.gameY
  })
}

const graphMarkers = computed(() => {
  return graphNodes.map((n) => ({
    id: `graph-node-${n.id}`,
    gameX: n.x,
    gameY: n.y,
    label: `G${n.id}`,
    color: '#38bdf8', // sky blue for graph nodes
    blipId: 1
  }))
})

const nodeMarkers = computed(() => {
  return nodes.value.map((n) => ({
    id: `route-node-${n.id}`,
    gameX: n.gameX,
    gameY: n.gameY,
    label: `N${n.id}`,
    color: '#facc15', // yellow for user-created nodes
    blipId: 1
  }))
})

const allMarkers = computed(() => {
  return [...graphMarkers.value, ...nodeMarkers.value]
})

const routeStartId = ref<number | null>(null)
const routeEndId = ref<number | null>(null)
const routePathNodes = ref<{ id: number; x: number; y: number }[]>([])

function distance(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.sqrt(dx * dx + dy * dy)
}

function findNearestNode(gameX: number, gameY: number): { id: number; x: number; y: number } | null {
  let best: { id: number; x: number; y: number } | null = null
  let bestDist = Infinity

  nodeById.forEach(n => {
    const d = distance({ x: gameX, y: gameY }, n)
    if (d < bestDist) {
      bestDist = d
      best = n
    }
  })

  return best
}

function computeRoute(startId: number, endId: number) {
  if (startId === endId) {
    // Same node for start/end: treat as no route to avoid invisible 1-point line
    routePathNodes.value = []
    console.log('[ROUTE] Start and end are the same node, no route drawn')
    return
  }

  const dist = new Map<number, number>()
  const prev = new Map<number, number | null>()
  const visited = new Set<number>()

  nodeById.forEach((_, id) => {
    dist.set(id, Infinity)
    prev.set(id, null)
  })

  dist.set(startId, 0)

  while (true) {
    let u: number | null = null
    let best = Infinity

    dist.forEach((d, id) => {
      if (!visited.has(id) && d < best) {
        best = d
        u = id
      }
    })

    if (u === null || u === endId) break

    visited.add(u)

    const neighbors = adjacency.get(u) || []
    const uNode = nodeById.get(u)
    if (!uNode) continue

    for (const v of neighbors) {
      if (visited.has(v)) continue
      const vNode = nodeById.get(v)
      if (!vNode) continue
      const alt = (dist.get(u) || Infinity) + distance(uNode, vNode)
      if (alt < (dist.get(v) || Infinity)) {
        dist.set(v, alt)
        prev.set(v, u)
      }
    }
  }

  const path: { id: number; x: number; y: number }[] = []
  let current: number | null = endId
  while (current !== null) {
    const n = nodeById.get(current)
    if (!n) break
    path.push(n)
    current = prev.get(current) ?? null
  }

  routePathNodes.value = path.reverse()
  console.log('[ROUTE] Computed path node IDs:', routePathNodes.value.map(n => n.id))
}

function onMapRightClickGame(payload: { gameX: number; gameY: number }) {
  const nearest = findNearestNode(payload.gameX, payload.gameY)
  if (!nearest) return

  if (routeStartId.value === null) {
    routeStartId.value = nearest.id
    routeEndId.value = null
    routePathNodes.value = []
    console.log('[ROUTE] Start set to node', nearest.id)
  } else if (routeEndId.value === null) {
    routeEndId.value = nearest.id
    console.log('[ROUTE] End set to node', nearest.id)
    computeRoute(routeStartId.value, routeEndId.value)
  } else {
    // Restart: new start
    routeStartId.value = nearest.id
    routeEndId.value = null
    routePathNodes.value = []
    console.log('[ROUTE] Restart, new start at node', nearest.id)
  }
}

const routeLines = computed(() => {
  if (!routePathNodes.value || routePathNodes.value.length === 0) return []
  return [
    {
      id: 'current-route',
      points: routePathNodes.value.map((n) => ({ gameX: n.x, gameY: n.y })),
      color: '#22c55e'
    }
  ]
})

// Visualize the custom nodes you add (left-clicks) as an orange route
const customRouteLines = computed(() => {
  if (!nodes.value || nodes.value.length < 2) return []
  return [
    {
      id: 'custom-nodes-route',
      points: nodes.value.map((n) => ({ gameX: n.gameX, gameY: n.gameY })),
      color: '#f97316' // orange
    }
  ]
})

// Static visualization of the whole graph as grey edges
const graphRoutes = computed(() => {
  return graphEdges
    .map((e, idx) => {
      const from = nodeById.get(e.from)
      const to = nodeById.get(e.to)
      if (!from || !to) return null
      return {
        id: `graph-edge-${idx}-${e.from}-${e.to}`,
        points: [
          { gameX: from.x, gameY: from.y },
          { gameX: to.x, gameY: to.y }
        ],
        color: '#4b5563'
      }
    })
    .filter((x): x is { id: string; points: { gameX: number; gameY: number }[]; color: string } => x !== null)
})

// Combine static graph edges + active route
const allRoutes = computed(() => {
  return [
    ...graphRoutes.value,
    ...routeLines.value,
    ...customRouteLines.value
  ]
})

function clearAll() {
  nodes.value = []
  nextId = 1
}

function undoLast() {
  if (nodes.value.length === 0) return
  nodes.value.pop()
}

function exportJson() {
  const exportData = {
    nodes: nodes.value.map((n) => ({
      id: n.id,
      x: Number(n.gameX.toFixed(3)),
      y: Number(n.gameY.toFixed(3))
    })),
    edges: nodes.value.length > 1
      ? nodes.value.slice(0, -1).map((n, idx) => ({
          from: nodes.value[idx].id,
          to: nodes.value[idx + 1].id
        }))
      : []
  }

  const json = JSON.stringify(exportData, null, 2)

  console.log(JSON.stringify(exportData, null, 2))

  const win = window.open('', '_blank', 'width=800,height=600')
  if (!win) return

  win.document.write(`
    <html>
      <head>
        <title>GTAV Route JSON</title>
        <style>
          body { margin: 0; padding: 12px; background: #020617; color: #e5e7eb; font-family: monospace; }
          h1 { font-size: 14px; margin-bottom: 8px; }
          textarea { width: 100%; height: calc(100vh - 60px); background: #020617; color: #e5e7eb; border: 1px solid #4b5563; padding: 8px; box-sizing: border-box; }
        </style>
      </head>
      <body>
        <h1>GTAV Route JSON (copy below)</h1>
        <textarea readonly>${json.replace(/</g, '&lt;')}</textarea>
      </body>
    </html>
  `)
  win.document.close()
}
</script>
