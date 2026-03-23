<template>
  <div class="w-full h-full relative">
    <div
      ref="mapContainer"
      class="absolute w-full h-full inset-0 z-0"
      @mousedown.stop
      @touchstart.stop.passive
      @pointerdown.stop
      @wheel.stop
    ></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

/* ============================
 * Types
 * ============================ */
export interface MarkerData {
  id?: string
  gameX: number
  gameY: number
  label?: string
  color?: string       // rgba(...) | rgb(...) | #rrggbb
  blipId?: number
}

export interface RouteData {
  id: string
  points: { gameX: number; gameY: number }[]
  color?: string
}

/* ============================
 * Props
 * ============================ */
const props = withDefaults(defineProps<{
  markers?: MarkerData[]
  focusOnMarker?: string
  routes?: RouteData[]
}>(), {
  markers: () => [],
  focusOnMarker: undefined,
  routes: () => []
})

/* ============================
 * Refs / globals
 * ============================ */
const mapContainer = ref<HTMLDivElement | null>(null)
let map: L.Map | null = null
const markerLayer = L.layerGroup()
const markerMap = new Map<string, L.Marker>()
const routeLayer = L.layerGroup()
const routeMap = new Map<string, L.Polyline>()

// Emit map click events so parent components can react
const emit = defineEmits<{
  (e: 'map-click', latLng: L.LatLng): void
  (e: 'map-click-game', payload: { gameX: number; gameY: number }): void
  (e: 'map-context', latLng: L.LatLng): void
  (e: 'map-context-game', payload: { gameX: number; gameY: number }): void
}>()

/* ============================
 * Simple-LiveMap style CRS & direct mapping
 * ============================ */
// These constants are taken from Simple-LiveMap's CustomCRS implementation
// so that GTA world coordinates (x, y) line up with the atlas.
const centerX = 117.3
const centerY = 172.8
const scaleX = 0.02072
const scaleY = 0.0205

// Global offset between GTA world coords and the atlas coords.
// Derived from calibration so blips line up visually.
// X: small horizontal shift, Y: vertical shift.
const OFFSET_X = -0.55
const OFFSET_Y = 20.61

// Size of the full atlas image in pixels
const ATLAS_SIZE = 8192

// Toggle for in-map debugging / calibration UI
const DEBUG = false

// Custom CRS matching Simple-LiveMap
const CustomCRS = L.extend({}, L.CRS.Simple, {
  projection: L.Projection.LonLat,
  scale(zoom: number) {
    return Math.pow(2, zoom)
  },
  zoom(sc: number) {
    return Math.log(sc) / 0.6931471805599453
  },
  distance(pos1: L.LatLng, pos2: L.LatLng) {
    const xDiff = pos2.lng - pos1.lng
    const yDiff = pos2.lat - pos1.lat
    return Math.sqrt(xDiff * xDiff + yDiff * yDiff)
  },
  transformation: new L.Transformation(scaleX, centerX, -scaleY, centerY),
  infinite: true
})

// With this CRS, we map game coordinates with a small global offset
// so they line up with the atlas:
//   lat = gameY + OFFSET_Y, lng = gameX + OFFSET_X
function gameToLatLng(x: number, y: number): [number, number] {
  return [y + OFFSET_Y, x + OFFSET_X]
}

function latLngToGame(lat: number, lng: number): [number, number] {
  return [lng - OFFSET_X, lat - OFFSET_Y]
}

/* ============================
 * Color parsing
 * ============================ */
function parseColor(color = '#ffffff'): [number, number, number, number] {
  if (color.startsWith('#')) {
    const hex = color.replace('#', '')
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
      1
    ]
  }

  const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/)
  if (m) {
    return [
      +m[1],
      +m[2],
      +m[3],
      m[4] ? +m[4] : 1
    ]
  }

  return [255, 255, 255, 1]
}

/* ============================
 * Canvas recolor cache
 * ============================ */
const iconCache = new Map<string, L.Icon>()

async function getColoredIcon(blipId: number, color: string): Promise<L.Icon> {
  const key = `${blipId}_${color}`
  if (iconCache.has(key)) return iconCache.get(key)!

  const [r, g, b, a] = parseColor(color)
  const src = `/assets/maptiles/mapblips/Blip_${blipId}.webp`

  const img = new Image()
  img.src = src
  await img.decode()

  const canvas = document.createElement('canvas')
  canvas.width = img.width
  canvas.height = img.height
  const ctx = canvas.getContext('2d')!

  // Step 1: Draw original image
  ctx.drawImage(img, 0, 0)

  // Step 2: Create a solid colored layer
  ctx.globalCompositeOperation = 'source-atop'
  ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a})`
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Step 3: Apply multiply to preserve shading
  ctx.globalCompositeOperation = 'multiply'
  ctx.drawImage(img, 0, 0)

  // Step 4: Reset
  ctx.globalCompositeOperation = 'source-over'

  const icon = L.icon({
    iconUrl: canvas.toDataURL(),
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  })

  iconCache.set(key, icon)
  return icon
}




/* ============================
 * Marker creation
 * ============================ */
async function addGameMarker(data: MarkerData) {
  if (!map) return

  const markerId = data.id || `${data.gameX}_${data.gameY}`

  // Special handling: ensure only one tracked-vehicle marker at a time
  // (IDs are like "trackedveh-<plate>")
  if (markerId.startsWith('trackedveh-')) {
    markerMap.forEach((existingMarker, existingId) => {
      if (existingId.startsWith('trackedveh-')) {
        existingMarker.remove()
        markerMap.delete(existingId)
      }
    })
  }

  // Remove existing marker if it exists
  if (markerMap.has(markerId)) {
    markerMap.get(markerId)!.remove()
  }

  const [lat, lng] = gameToLatLng(data.gameX, data.gameY)
  const icon = await getColoredIcon(data.blipId ?? 93, data.color ?? '#ffffff')

  const marker = L.marker([lat, lng], {
    icon,
    draggable: DEBUG
  })

  // Right-click on any marker should behave like right-click on the map
  // so route editors can use markers to pick start/end points.
  marker.on('contextmenu', () => {
    const pos = marker.getLatLng()
    const [gx, gy] = latLngToGame(pos.lat, pos.lng)

    emit('map-context', pos)
    emit('map-context-game', { gameX: gx, gameY: gy })

    if (DEBUG) {
      L.popup()
        .setLatLng(pos)
        .setContent(`
          <div style="font-family: monospace; font-size: 10px;">
            <strong>${data.label || 'Marker'}</strong><br/>
            BlipId: ${data.blipId || 93}<br/>
            Color: ${data.color || '#ffffff'}<br/>
            <hr style="margin: 4px 0;"/>
            Current Lat/Lng:<br/>
            ${pos.lat.toFixed(6)}, ${pos.lng.toFixed(6)}<br/>
            Calculated Game:<br/>
            X: ${gx.toFixed(3)}, Y: ${gy.toFixed(3)}
          </div>
        `)
        .openOn(map!)
    }
  })

  if (DEBUG) {
    // Show debug info on regular click
    if (data.label) {
      const [gx, gy] = latLngToGame(lat, lng)
      marker.bindPopup(`
        <div style="font-family: monospace; font-size: 11px; line-height: 1.4;">
          <strong style="color: #3b82f6;">${data.label}</strong><br/>
          <hr style="margin: 4px 0; border: 0; border-top: 1px solid #ccc;"/>
          <strong>Original Game Coords:</strong><br/>
          X: <span style="color: #22c55e;">${data.gameX.toFixed(3)}</span><br/>
          Y: <span style="color: #22c55e;">${data.gameY.toFixed(3)}</span><br/>
          <hr style="margin: 4px 0; border: 0; border-top: 1px solid #ccc;"/>
          <strong>Converted Map Coords:</strong><br/>
          Lat: <span style="color: #f59e0b;">${lat.toFixed(6)}</span><br/>
          Lng: <span style="color: #f59e0b;">${lng.toFixed(6)}</span><br/>
          <hr style="margin: 4px 0; border: 0; border-top: 1px solid #ccc;"/>
          <strong>Reverse Calculated:</strong><br/>
          X: <span style="color: #ef4444;">${gx.toFixed(3)}</span><br/>
          Y: <span style="color: #ef4444;">${gy.toFixed(3)}</span><br/>
          <hr style="margin: 4px 0; border: 0; border-top: 1px solid #ccc;"/>
          <strong>Delta:</strong><br/>
          ΔX: <span style="color: #8b5cf6;">${(gx - data.gameX).toFixed(3)}</span><br/>
          ΔY: <span style="color: #8b5cf6;">${(gy - data.gameY).toFixed(3)}</span><br/>
          <hr style="margin: 4px 0; border: 0; border-top: 1px solid #ccc;"/>
          <em style="color: #64748b; font-size: 10px;">Drag marker to correct position</em>
        </div>
      `)
    }

    // Update popup on drag end
    marker.on('dragend', () => {
      const pos = marker.getLatLng()
      const [newGx, newGy] = latLngToGame(pos.lat, pos.lng)
      marker.setPopupContent(`
        <div style="font-family: monospace; font-size: 11px; line-height: 1.4;">
          <strong style="color: #3b82f6;">${data.label || 'Marker'}</strong><br/>
          <hr style="margin: 4px 0; border: 0; border-top: 1px solid #ccc;"/>
          <strong>DRAGGED Position:</strong><br/>
          <strong>New Map Coords:</strong><br/>
          Lat: <span style="color: #10b981;">${pos.lat.toFixed(6)}</span><br/>
          Lng: <span style="color: #10b981;">${pos.lng.toFixed(6)}</span><br/>
          <hr style="margin: 4px 0; border: 0; border-top: 1px solid #ccc;"/>
          <strong>Calculated Game Coords:</strong><br/>
          X: <span style="color: #10b981;">${newGx.toFixed(3)}</span><br/>
          Y: <span style="color: #10b981;">${newGy.toFixed(3)}</span><br/>
          <hr style="margin: 4px 0; border: 0; border-top: 1px solid #ccc;"/>
          <strong>Original Game Coords:</strong><br/>
          X: <span style="color: #64748b;">${data.gameX.toFixed(3)}</span><br/>
          Y: <span style="color: #64748b;">${data.gameY.toFixed(3)}</span><br/>
          <hr style="margin: 4px 0; border: 0; border-top: 1px solid #ccc;"/>
          <strong>Calibration Data:</strong><br/>
          <textarea readonly style="width: 100%; font-size: 9px; font-family: monospace; background: #1e293b; color: #e2e8f0; border: none; padding: 4px;" rows="3">{ gameX: ${data.gameX.toFixed(3)}, gameY: ${data.gameY.toFixed(3)}, lat: ${pos.lat.toFixed(6)}, lng: ${pos.lng.toFixed(6)} }</textarea>
          <em style="color: #64748b; font-size: 10px;">Copy calibration data above</em>
        </div>
      `)
      marker.openPopup()
      console.log(`[MAP CALIBRATION] Marker dragged:`)
      console.log(`  Original: X=${data.gameX}, Y=${data.gameY}`)
      console.log(`  New Lat/Lng: ${pos.lat}, ${pos.lng}`)
      console.log(`  Calculated: X=${newGx}, Y=${newGy}`)
      console.log(`  Calibration object: { gameX: ${data.gameX}, gameY: ${data.gameY}, lat: ${pos.lat}, lng: ${pos.lng} }`)
    })

  }

  // In normal mode show a simple info popup with the label
  if (!DEBUG && data.label) {
    marker.bindPopup(`
      <div style="font-size: 11px; line-height: 1.4;">
        <strong>${data.label}</strong>
      </div>
    `)
  }

  marker.addTo(markerLayer)
  markerMap.set(markerId, marker)

  return marker
}

function clearRoutes() {
  routeMap.forEach(r => r.remove())
  routeMap.clear()
}

function drawRoutes(routes: RouteData[]) {
  if (!map) return

  clearRoutes()

  const allLatLngs: L.LatLng[] = []

  for (const route of routes) {
    if (!route.points || route.points.length === 0) continue
    const latlngs = route.points.map(p => {
      const [lat, lng] = gameToLatLng(p.gameX, p.gameY)
      return L.latLng(lat, lng)
    })

    if (latlngs.length > 0) {
      allLatLngs.push(...latlngs)
    }

    const polyline = L.polyline(latlngs, {
      color: route.color || '#22c55e',
      weight: 3
    })

    polyline.addTo(routeLayer)
    routeMap.set(route.id, polyline)
  }

  // Auto-zoom to the current routes so they are visible
  if (allLatLngs.length > 1) {
    const bounds = L.latLngBounds(allLatLngs)
    map.fitBounds(bounds, { padding: [40, 40] })
  }
}

function clearMarkers() {
  markerMap.forEach(m => m.remove())
  markerMap.clear()
}

function focusOnMarkerById(markerId: string) {
  const marker = markerMap.get(markerId)
  if (marker && map) {
    map.setView(marker.getLatLng(), 5, { animate: true })
    marker.openPopup()
  }
}

/* ============================
 * Lifecycle
 * ============================ */
onMounted(async () => {
  if (!mapContainer.value) return

  map = L.map(mapContainer.value, {
    crs: CustomCRS,
    minZoom: 2,
    maxZoom: 5,
    zoom: 2,
    zoomControl: true,
    attributionControl: false,
    dragging: true,
    scrollWheelZoom: true
  })

  const maxZoom = map.getMaxZoom()
  const southWest = map.unproject([0, ATLAS_SIZE], maxZoom)
  const northEast = map.unproject([ATLAS_SIZE, 0], maxZoom)
  const atlasBounds = new L.LatLngBounds(southWest, northEast)

  // Do NOT setMaxBounds — it snaps the map back when panning near edges

  L.tileLayer('/assets/mdtpolitie/atlas/{z}/{x}/{y}.webp', {
    minZoom: 0,
    maxZoom: 5,
    tileSize: 256,
    bounds: atlasBounds,
    noWrap: true
  }).addTo(map)

  markerLayer.addTo(map)
  routeLayer.addTo(map)

  // Set a sensible initial center (GTA V map center) to avoid showing the ocean while we wait for layout
  const [initLat, initLng] = gameToLatLng(-500, 0)
  map.setView([initLat, initLng], 2, { animate: false })

  // Forward click events to parent with both lat/lng and game coords
  map.on('click', (e: L.LeafletMouseEvent) => {
    emit('map-click', e.latlng)
    const [gx, gy] = latLngToGame(e.latlng.lat, e.latlng.lng)
    emit('map-click-game', { gameX: gx, gameY: gy })
  })

  // Right-click context events
  map.on('contextmenu', (e: L.LeafletMouseEvent) => {
    emit('map-context', e.latlng)
    const [gx, gy] = latLngToGame(e.latlng.lat, e.latlng.lng)
    emit('map-context-game', { gameX: gx, gameY: gy })
  })

  // After Vue renders the container with proper dimensions, fit the full atlas
  await nextTick()
  map.invalidateSize()
  const maxZ = map.getMaxZoom()
  const sw = map.unproject([0, ATLAS_SIZE], maxZ)
  const ne = map.unproject([ATLAS_SIZE, 0], maxZ)
  map.fitBounds(new L.LatLngBounds(sw, ne), { animate: false })

  // Draw initial markers
  for (const markerData of props.markers) {
    await addGameMarker(markerData)
  }

  // Draw initial routes if any
  if (props.routes && props.routes.length > 0) {
    drawRoutes(props.routes)
  }

  // Focus on marker if specified
  if (props.focusOnMarker) {
    focusOnMarkerById(props.focusOnMarker)
  }
})

onUnmounted(() => {
  map?.remove()
  map = null
})

// Watch for marker changes
watch(() => props.markers, async (newMarkers) => {
  clearMarkers()
  for (const markerData of newMarkers) {
    await addGameMarker(markerData)
  }
}, { deep: true })

// Watch for route changes
watch(() => props.routes, (newRoutes) => {
  if (!map) return
  drawRoutes(newRoutes || [])
}, { deep: true })

// Watch for focus changes
watch(() => props.focusOnMarker, (markerId) => {
  if (markerId) {
    focusOnMarkerById(markerId)
  }
})

/* ============================
 * Public API
 * ============================ */
defineExpose({
  addGameMarker,
  clearMarkers,
  focusOnMarker: focusOnMarkerById
})
</script>

<style>
.leaflet-container {
  background: #0fa8d2;
  z-index: 0 !important;
  touch-action: none;
}

.leaflet-control-zoom {
  z-index: 1 !important;
}

.leaflet-control-zoom a {
  background: rgba(0, 0, 0, 0.8);
  color: white;
}

.leaflet-popup {
  z-index: 2 !important;
}
</style>
