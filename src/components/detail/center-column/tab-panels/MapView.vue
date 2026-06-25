<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import markerIconUrl from 'leaflet/dist/images/marker-icon.png'
import markerIcon2xUrl from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadowUrl from 'leaflet/dist/images/marker-shadow.png'

// Fix default icon paths broken by Vite bundler
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconUrl: markerIconUrl,
  iconRetinaUrl: markerIcon2xUrl,
  shadowUrl: markerShadowUrl,
})

const props = defineProps({
  address: { type: String, default: '' },
})

const mapEl = ref(null)
const mapMode = ref('street') // 'street' | 'satellite'
const loading = ref(false)
const error = ref(false)

let map = null
let streetLayer = null
let satelliteLayer = null
let marker = null

async function nominatim(query) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`
  const res = await fetch(url, { headers: { 'Accept-Language': 'en' } })
  if (!res.ok) throw new Error('nominatim error')
  const data = await res.json()
  return data[0] ?? null
}

async function geocode(address) {
  // formatAddress produces newline-separated lines; build fallback queries
  const lines = address.split('\n').map(l => l.trim()).filter(Boolean)

  const queries = [
    lines.join(', '),          // full address
    lines.slice(1).join(', '), // skip street line
    lines.slice(-2).join(', '),// last two lines (region + country)
    lines[lines.length - 1],   // country only (last resort)
  ]

  for (const q of queries) {
    if (!q) continue
    const hit = await nominatim(q)
    if (hit) return { lat: parseFloat(hit.lat), lng: parseFloat(hit.lon) }
  }
  throw new Error('no results for any query')
}

function buildMap(coords) {
  if (!mapEl.value) return

  if (map) {
    map.setView([coords.lat, coords.lng], 14)
    marker?.setLatLng([coords.lat, coords.lng])
    return
  }

  map = L.map(mapEl.value, { zoomControl: true, attributionControl: true }).setView(
    [coords.lat, coords.lng],
    14,
  )

  streetLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  })

  satelliteLayer = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    {
      maxZoom: 18,
      attribution: 'Tiles © <a href="https://www.esri.com">Esri</a>',
    },
  )

  streetLayer.addTo(map)
  marker = L.marker([coords.lat, coords.lng]).addTo(map)
}

async function loadMap() {
  if (!props.address) return
  loading.value = true
  error.value = false
  try {
    const coords = await geocode(props.address)
    buildMap(coords)
  } catch (err) {
    console.error('[MapView] loadMap failed:', err)
    error.value = true
  } finally {
    loading.value = false
  }
}

function toggleMode() {
  if (!map || !streetLayer || !satelliteLayer) return
  if (mapMode.value === 'street') {
    map.removeLayer(streetLayer)
    satelliteLayer.addTo(map)
    mapMode.value = 'satellite'
  } else {
    map.removeLayer(satelliteLayer)
    streetLayer.addTo(map)
    mapMode.value = 'street'
  }
}

onMounted(loadMap)

watch(
  () => props.address,
  (val, old) => { if (val !== old) loadMap() },
)

onBeforeUnmount(() => {
  map?.remove()
  map = null
})
</script>

<template>
  <div class="mv-wrap">
    <!-- Loading -->
    <div v-if="loading" class="mv-state">
      <i class="pi pi-spin pi-spinner mv-state-icon" />
      <span>Loading map…</span>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="mv-state mv-state--error">
      <i class="pi pi-map-marker mv-state-icon" />
      <span>Could not load map for this address</span>
    </div>

    <!-- Map container (kept in DOM so Leaflet can size itself) -->
    <div ref="mapEl" class="mv-map" :class="{ 'mv-hidden': loading || error }" />

    <!-- Street / satellite toggle -->
    <button
      v-if="!loading && !error"
      class="mv-toggle"
      :title="mapMode === 'street' ? 'Switch to Satellite' : 'Switch to Street'"
      @click.stop="toggleMode"
    >
      <i :class="mapMode === 'street' ? 'pi pi-globe' : 'pi pi-map'" />
      {{ mapMode === 'street' ? 'Satellite' : 'Street' }}
    </button>
  </div>
</template>

<style scoped>
.mv-wrap {
  position: relative;
  width: 100%;
  height: 220px;
  overflow: hidden;
  background: #f1f5f9;
}

.mv-map {
  width: 100%;
  height: 100%;
}

.mv-hidden {
  visibility: hidden;
  pointer-events: none;
}

.mv-state {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 13px;
  color: var(--crm-text-muted, #64748b);
  background: #f1f5f9;
  z-index: 10;
}

.mv-state-icon {
  font-size: 20px;
  color: var(--crm-accent, #6366f1);
}

.mv-toggle {
  position: absolute;
  bottom: 28px;
  right: 8px;
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  font-size: 12px;
  font-weight: 600;
  color: #1e293b;
  background: #fff;
  border: 1px solid rgba(0, 0, 0, 0.15);
  border-radius: 6px;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
  transition: background 0.15s;
}

.mv-toggle:hover {
  background: #f8fafc;
}

.mv-toggle .pi {
  font-size: 12px;
}
</style>
