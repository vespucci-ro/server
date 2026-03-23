<template>
	<div class="w-[1000px] h-[1000px] fixed top-0 left-0">
		<div ref="mapContainer" class="w-full h-full"></div>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Marker {
	gameX: number;
	gameY: number;
	label?: string;
	color?: string;
}

interface Props {
	initialMarkers?: Marker[];
}

const props = defineProps<Props>();

const mapContainer = ref<HTMLDivElement>();
let map: L.Map | null = null;
const markers: L.Marker[] = [];

// GTA V Custom CRS - Calibrated coordinate transformation
// Calibration points:
//   game(0, 0) = pixel(3797, 5536)
//   game(1070.07, -770.27) = pixel(4464, 6033)
// Calculated scale: X = 0.6233, Y = 0.6452 pixels per game unit
const GTAV_CRS = L.extend({}, L.CRS.Simple, {
	transformation: new L.Transformation(
		0.6233,   // scale X (pixels per game unit)
		3797,     // offset X (where game X=0 is on image)
		-0.6452,  // scale Y (negative for Y-flip)
		5536      // offset Y (where game Y=0 is on image)
	)
});

onMounted(() => {
	if (!mapContainer.value) return;

	// Initialize the map
	map = L.map(mapContainer.value, {
		crs: GTAV_CRS,
		center: [0, 0],
		zoom: 2,
		minZoom: 1,
		maxZoom: 6,
		attributionControl: false,
		zoomControl: true
	});

	// Add the image overlay
	const bounds = L.latLngBounds([[-6000, -6000], [6000, 6000]]);
	L.imageOverlay('/assets/gtavmap.webp', bounds).addTo(map);

	// Set view
	map.setView([0, 0], 2);
	map.fitBounds(bounds);

	// Add initial markers
	const defaultMarkers = props.initialMarkers || [
		{ gameX: 0, gameY: 0, label: 'Center', color: '#22c55e' },
		{ gameX: -1000, gameY: 1000, label: 'Test 1', color: '#3b82f6' },
		{ gameX: 500, gameY: -500, label: 'Test 2', color: '#a855f7' },
		{ gameX: 1066.61, gameY: -760.78, label: 'Custom Location', color: '#f59e0b' },
		{ gameX: 1070.07, gameY: -770.27, label: 'Your Position', color: '#ff0000' },
		{ gameX: -207.66, gameY: -456.34, label: 'New Location', color: '#8b5cf6' }
	];

	defaultMarkers.forEach(m => addMarker(m.gameX, m.gameY, m.label, m.color));
});

onUnmounted(() => {
	if (map) {
		map.remove();
		map = null;
	}
});

function addMarker(gameX: number, gameY: number, label?: string, color?: string) {
	if (!map) return;

	// Create custom icon
	const iconHtml = `
		<svg viewBox="0 0 24 24" width="32" height="32" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));">
			<path fill="${color || '#ef4444'}" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
		</svg>
	`;

	const customIcon = L.divIcon({
		html: iconHtml,
		className: 'custom-marker',
		iconSize: [32, 32],
		iconAnchor: [16, 32],
		popupAnchor: [0, -32]
	});

	const marker = L.marker([gameY, gameX], { icon: customIcon, draggable: true })
		.addTo(map);

	if (label) {
		marker.bindPopup(`<div style="font-family: monospace; font-size: 12px;">
			<strong style="color: ${color || '#ef4444'}">${label}</strong><br/>
			Game: (${gameX.toFixed(2)}, ${gameY.toFixed(2)})
		</div>`);
	}

	// Update position on drag
	marker.on('dragend', () => {
		const pos = marker.getLatLng();
		console.log(`${label || 'Marker'} moved to: game(${pos.lng.toFixed(2)}, ${pos.lat.toFixed(2)})`);
	});

	markers.push(marker);
}

defineExpose({
	addMarker,
	clearMarkers: () => {
		markers.forEach(m => m.remove());
		markers.length = 0;
	}
});
</script>

<style>
/* Fix Leaflet default marker images */
.custom-marker {
	background: none !important;
	border: none !important;
}

/* Make sure map controls are visible */
:deep(.leaflet-control-zoom) {
	border: 2px solid rgba(0,0,0,0.2);
	border-radius: 4px;
}

:deep(.leaflet-control-zoom a) {
	background-color: rgba(0, 0, 0, 0.75);
	color: white;
	width: 40px;
	height: 40px;
	line-height: 40px;
	font-size: 20px;
}

:deep(.leaflet-control-zoom a:hover) {
	background-color: rgba(0, 0, 0, 0.9);
}
</style>
