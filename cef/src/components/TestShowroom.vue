<template>
  <div
    class="w-screen h-screen !font-montserrat fixed top-0 left-0 flex items-center justify-center overflow-hidden bg-radient-circle-c from-transparent to-black pointer-events-auto">
    <div class="w-[1920px] h-[1080px] relative shrink-0 flex flex-row items-center origin-center"
         :style="{ transform: `scale(${showroomScale})` }">
    <!-- Left side -->
    <!-- vertical bar -->
    <div
      style="background-color: rgba(0, 0, 0, 0.22); background-image: repeating-linear-gradient(45deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 2px, transparent 2px, transparent 10px);"
      class="w-20 shrink-0 h-full bg-gradient-to-r from-black/20 to-transparent mr-8 overflow-hidden relative">
      <div class="absolute left-1/2 top-1/2 w-[1080px] h-20 -translate-x-1/2 -translate-y-1/2 -rotate-90 origin-center">
        <div class="h-full w-full flex flex-row items-center justify-between px-3">
          <div class="flex flex-row items-center bg-red-500/0 gap-4 opacity-20 shrink-0">
            <div class="w-[11px] h-[108px] rotate-[30deg] bg-white"></div>
            <div class="w-[11px] h-[108px] rotate-[30deg] bg-white"></div>
            <div class="w-[11px] h-[108px] rotate-[30deg] bg-white"></div>
          </div>
          <div class="w-[648px] h-full flex items-center justify-center gap-12 bg-purple-400/0 shrink-0">
            <!-- v-for 4 times -->
            <span v-for="i in 4" :key="i"
              class="text-white/20 text-center items-center font-montserrat font-extrabold">AUTOSHOP</span>
          </div>
          <div class="flex flex-row bg-blue-400/0 items-center gap-4 opacity-20 shrink-0">
            <div class="w-[11px] h-[108px] rotate-[30deg] bg-white"></div>
            <div class="w-[11px] h-[108px] rotate-[30deg] bg-white"></div>
            <div class="w-[11px] h-[108px] rotate-[30deg] bg-white"></div>
          </div>
        </div>
      </div>
    </div>
    <!-- Decorative diagonal lines and AUTOSHOP text -->

    <div class="w-[518px] shrink-0 py-8 pb-44 h-full bg-red-500/0 flex flex-col z-20">
      <div class="flex items-center justify-between">
        <span class="text-[#ff3251] font-montserrat uppercase tracking-tighter text-6xl font-extrabold">{{ shopTitle
          }}</span>
        <button class="w-10 h-10 text-white/70 hover:text-white text-xl" @click="closeShop">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <span class="text-white/50 ml-2 max-w-[30rem] font-montserrat tracking-tighter text-xl font-normal">Vizioneaza,
        testeaza si cumpara masina visurilor tale</span>

      <div class="w-[384px] mt-4 h-[518px] bg-black/0 flex overflow-visible">
        <div
          class="w-20 text-2xl flex flex-col items-center overflow-y-scroll overflow-x-visible py-2 gap-2 relative z-30">
          <button v-for="(tab, index) in leftPanelTabs" :key="`${tab.category || 'all'}-${index}`"
            class="min-w-20 min-h-20 bg-black/50 relative group flex items-center justify-center text-white/70 hover:text-black hover:bg-[#ff3251] transition-colors"
            :class="selectedLeftTab === index ? 'bg-red-500 !text-black' : ''"
            @mouseenter="hoveredCategoryIndex = index" @mouseleave="hoveredCategoryIndex = -1"
            @click="selectedLeftTab = index">
            <i :class="tab.icon"></i>
            <span v-if="hoveredCategoryIndex === index"
              class="absolute left-[calc(100%+8px)] top-1/2 -translate-y-1/2 z-50 whitespace-nowrap bg-black/90 border border-white/20 px-2 py-1 text-xs text-white pointer-events-none">
              {{ tab.label }}
            </span>
          </button>
        </div>

        <div class="flex-1 flex mt-2 ml-3 flex-col min-w-0">
          <div class="">
            <div class="mb-2 flex items-center justify-between border border-white/10 bg-black/35 px-3 py-1.5">
              <span class="text-[11px] text-white/55 uppercase tracking-wide">Current Category</span>
              <span class="text-xs font-semibold text-white/85">{{ currentCategoryLabel }}</span>
            </div>
            <div class="h-10 bg-black/60 border border-white/10 flex items-center px-3">
              <i class="fa-solid fa-magnifying-glass text-xs text-white/40 mr-2"></i>
              <input v-model="searchQuery" type="text" placeholder="Search car by name"
                class="w-full bg-transparent text-sm text-white/80 outline-none" />
            </div>

          </div>

          <div class="flex-1 overflow-y-auto p-2 pb-2 -ml-1 mb-4">
            <div v-if="selectedVehicle" class="w-full bg-black/0 text-left">
              <div class="space-y-3">
                <div class="border border-white/15 bg-black/35 px-3 py-2.5">
                  <div class="flex items-center">
                    <div class="text-sm text-white/75">Stock</div>
                    <div class="ml-auto text-sm"
                      :class="selectedVehicle.outOfStock ? 'text-red-400' : 'text-lime-300'">
                      {{ selectedVehicle.outOfStock ? 'Out of stock' : `${selectedVehicle.stock} available` }}
                    </div>
                  </div>
                </div>

                <div class="border border-white/15 bg-black/35 px-3 py-2.5">
                  <div class="flex items-center">
                    <div class="text-sm text-white/75">Max. Speed</div>
                    <div class="ml-auto text-sm text-white/90">{{ selectedVehicle.maxSpeed }} KM/H</div>
                  </div>
                  <div class="mt-2 flex items-center gap-2">
                    <span v-for="segment in 10" :key="`selected-speed-${segment}`" class="h-2 w-4"
                      :class="segment <= selectedVehicle.speedScore ? 'bg-[#7dff47]' : 'bg-white/15'"></span>
                  </div>
                </div>

                <div class="border border-white/15 bg-black/35 px-3 py-2.5">
                  <div class="flex items-center">
                    <div class="text-sm text-white/75">Road Grip</div>
                    <div class="ml-auto text-sm text-white/90">{{ selectedVehicle.handlingScore }}/10</div>
                  </div>
                  <div class="mt-2 flex items-center gap-2">
                    <span v-for="segment in 10" :key="`selected-grip-${segment}`" class="h-2 w-4"
                      :class="segment <= selectedVehicle.handlingScore ? 'bg-[#7dff47]' : 'bg-white/15'"></span>
                  </div>
                </div>

                <div class="border border-white/15 bg-black/35 px-3 py-2.5">
                  <div class="flex items-center">
                    <div class="text-sm text-white/75">Acceleration</div>
                    <div class="ml-auto text-sm text-white/90">{{ selectedVehicle.accelScore }}/10</div>
                  </div>
                  <div class="mt-2 flex items-center gap-2">
                    <span v-for="segment in 10" :key="`selected-accel-${segment}`" class="h-2 w-4"
                      :class="segment <= selectedVehicle.accelScore ? 'bg-[#7dff47]' : 'bg-white/15'"></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="w-[480px] mt-4 border-t border-white/10 p-4 bg-black/45 flex flex-col items-start relative z-30">
        <div class="text-sm text-white/85 self-start">Select color</div>
        <div class="text-xs text-white/50 mb-3 self-start">From color box</div>
        <div class="flex items-center justify-start gap-2.5 mb-4 w-full self-start">
          <button v-for="swatch in colorSwatches" :key="swatch" class="w-7 h-7 border"
            :class="selectedColor === swatch ? 'border-white scale-110' : 'border-black/60'"
            :style="{ backgroundColor: swatch }" @click="selectedColor = swatch"></button>
        </div>

        <div class="h-14 w-full bg-[#7dff47]/20 border border-[#7dff47]/45 flex items-center justify-between px-4 mb-4">
          <div class="flex items-center gap-3 text-sm text-white/85">
            <span class="w-7 h-7 flex items-center justify-center bg-[#7dff47]/25 text-[#7dff47] text-base">$</span>
            <span>Pret total</span>
          </div>
          <span class="text-xl font-semibold text-[#7dff47]">{{ selectedVehicle?.priceLabel || '$0' }}</span>
        </div>

        <div class="grid grid-cols-3 gap-3 w-full">
          <button
            class="h-12 bg-white/10 text-sm font-semibold text-white/85 hover:bg-lime-400 hover:text-black transition-colors"
            :disabled="selectedVehicle?.outOfStock"
            :class="selectedVehicle?.outOfStock ? 'opacity-50 cursor-not-allowed hover:bg-white/10 hover:text-white/85' : ''"
            @click="buySelected('cash')">Pay by Cash</button>
          <button
            class="h-12 bg-white/10 text-sm font-semibold text-white/85 hover:bg-red-400 hover:text-black transition-colors"
            :disabled="selectedVehicle?.outOfStock"
            :class="selectedVehicle?.outOfStock ? 'opacity-50 cursor-not-allowed hover:bg-white/10 hover:text-white/85' : ''"
            @click="buySelected('bank')">Pay by Card</button>
          <button
            class="h-12 bg-white/10 text-sm font-semibold text-white/85 hover:bg-sky-400 hover:text-black transition-colors"
            @click="startTestDrive">Test Drive</button>
        </div>
      </div>
    </div>
    <div class="absolute left-0 right-0 bottom-0 z-20 flex flex-col items-start justify-start px-2 pb-2 pointer-events-none">
      <div class="flex flex-row ml-[94px] overflow-y-hidden w-[1738px] bg-red-500/0 overflow-x-auto items-end gap-3 pointer-events-auto">
        <div v-for="vehicle in filteredVehicles" :key="vehicle.model || vehicle.name"
          style="background-color: rgba(0, 0, 0, 0.6); background-image: repeating-linear-gradient(45deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 2px, transparent 2px, transparent 10px);"
          class="flex w-[259px] shrink-0 relative h-[108px] flex-col items-start justify-between bg-black/60 px-3 py-2 cursor-pointer transition-all"
          :class="selectedVehicle?.name === vehicle.name ? 'border border-red-500 rounded-2xl' : 'hover:bg-black/80'"
          @click="selectedVehicleName = vehicle.name">
          <img :src="vehicle.image" alt="Vehicle Image"
            class="w-28 !select-none h-28 absolute m-auto inset-0 grayscale object-contain rounded">
          <div>
            <div class="text-base font-semibold text-white">{{ vehicle.name }}</div>
          </div>
          <div class="flex flex-row w-full items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="text-sm text-white/70">{{ vehicle.category }}</div>
              <span class="text-[10px] px-1.5 py-0.5 border"
                :class="vehicle.outOfStock ? 'text-red-400 border-red-500/40 bg-red-500/10' : 'text-lime-300 border-lime-500/40 bg-lime-500/10'">
                {{ vehicle.outOfStock ? 'OUT' : `STOCK ${vehicle.stock}` }}
              </span>
            </div>
            <div class="text-base font-bold text-[#ff3251]">{{ vehicle.priceLabel }}</div>

          </div>

        </div>
      </div>
      <div class="w-[1857px] bg-black/30 mt-2 -mb-3 ml-[94px] h-12 origin-center pointer-events-auto">
        <div class="h-full w-full flex flex-row items-center justify-between px-3">
          <div class="flex flex-row items-center bg-red-500/0 gap-4 opacity-20 shrink-0">

          </div>
          <div class="w-[60vh] h-full flex items-center justify-center gap-12 bg-purple-400/0 shrink-0">
            <!-- v-for 4 times -->
            <span v-for="i in 1" :key="i"
              class="text-white/20 text-center items-center font-montserrat font-extrabold text-lg">SHIFT + SCROLL
              PENTRU A VIZUALIZA</span>
          </div>
          <div class="flex flex-row bg-blue-400/0 items-center gap-4 opacity-20 shrink-0">

          </div>
        </div>
      </div>
    </div>
    <div
      class="absolute top-0 right-0 z-10 w-20 h-full bg-gradient-to-l from-black/20 to-transparent overflow-hidden pointer-events-none">
      <div class="absolute left-1/2 top-1/2 w-[1080px] h-20 -translate-x-1/2 -translate-y-1/2 rotate-90 origin-center">
        <div class="h-full w-full flex flex-row items-center justify-between px-3">
          <div class="flex flex-row items-center bg-red-500/0 gap-4 opacity-20 shrink-0">
            <div class="w-[11px] h-[108px] rotate-[30deg] bg-white"></div>
            <div class="w-[11px] h-[108px] rotate-[30deg] bg-white"></div>
            <div class="w-[11px] h-[108px] rotate-[30deg] bg-white"></div>
          </div>
          <div class="w-[648px] h-full flex items-center justify-center gap-12 bg-purple-400/0 shrink-0">
            <!-- v-for 4 times -->
            <span v-for="i in 4" :key="i"
              class="text-white/20 text-center items-center font-montserrat font-extrabold">AUTOSHOP</span>
          </div>
          <div class="flex flex-row bg-blue-400/0 items-center gap-4 opacity-20 shrink-0">
            <div class="w-[11px] h-[108px] rotate-[30deg] bg-white"></div>
            <div class="w-[11px] h-[108px] rotate-[30deg] bg-white"></div>
            <div class="w-[11px] h-[108px] rotate-[30deg] bg-white"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[883px] h-[453px]"
      @mousedown="startRotateDrag"></div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

const windowWidth = ref(window.innerWidth)
const windowHeight = ref(window.innerHeight)

const updateWindowDimensions = () => {
  windowWidth.value = window.innerWidth
  windowHeight.value = window.innerHeight
}

const showroomScale = computed(() => {
  return Math.min(windowWidth.value / 1920, windowHeight.value / 1080)
})

const props = defineProps({
  initialData: {
    type: [String, Object],
    default: null,
  },
  initialMoney: {
    type: Object,
    default: () => ({ cash: 0, bank: 0 }),
  },
  initialAdminLevel: {
    type: Number,
    default: 0,
  },
  openNonce: {
    type: Number,
    default: 0,
  },
  shopMode: {
    type: String,
    default: 'normal',
  },
})

const emit = defineEmits(['request-close'])

const mp = window.mp

const shopTitle = ref('VEHICLE SHOP')
const currentShopName = ref('VEHICLE SHOP')
const vehicles = ref([])
const playerMoney = ref({ cash: 0, bank: 0 })
const adminLevel = ref(0)
const selectedLeftTab = ref(0)
const hoveredCategoryIndex = ref(-1)
const selectedVehicleName = ref('')
const searchQuery = ref('')
const colorSwatches = ref(['#ff2eb8', '#7a3cff', '#34d3ff', '#66ff4d', '#ffe43f', '#ff3a2f', '#050505'])
const selectedColor = ref(colorSwatches.value[0])

const categoryIcon = (category) => {
  const normalized = String(category || '').toLowerCase()
  if (normalized.includes('bike') || normalized.includes('moto')) return 'fa-solid fa-motorcycle'
  if (normalized.includes('suv') || normalized.includes('truck')) return 'fa-solid fa-truck-monster'
  if (normalized.includes('electric')) return 'fa-solid fa-bolt'
  if (normalized.includes('classic')) return 'fa-solid fa-car'
  return 'fa-solid fa-car-side'
}

const toMoney = (value) => {
  const num = Number(value || 0)
  return `$${num.toLocaleString('en-US')}`
}

const toScore = (value, min, max) => {
  const num = Number(value || 0)
  if (!Number.isFinite(num)) return 5
  const normalized = (num - min) / Math.max(1, (max - min))
  return Math.max(1, Math.min(10, Math.round(normalized * 10)))
}

const normalizeVehicle = (vehicle) => {
  const speed = Number(vehicle.maxSpeed || vehicle.speed || vehicle.topSpeedKph || 120)
  const accel = Number(vehicle.acceleration ?? vehicle.acc ?? 0.2)
  const handling = Number(vehicle.roadGrip ?? vehicle.handling ?? 2.0)
  const parsedStock = Number.parseInt(String(vehicle.stock), 10)
  const stock = Number.isFinite(parsedStock) && parsedStock >= 0 ? parsedStock : 20
  return {
    ...vehicle,
    model: vehicle.model || vehicle.name,
    name: vehicle.name || vehicle.model || 'Unknown',
    category: vehicle.category || 'Sports Cars',
    image: vehicle.image || `/assets/vimages/${vehicle.model}.jpg`,
    price: Number(vehicle.price || 0),
    priceLabel: toMoney(vehicle.price || 0),
    maxSpeed: Math.round(speed),
    acceleration: accel,
    roadGrip: handling,
    speedScore: toScore(speed, 80, 420),
    accelScore: toScore(accel, 0.08, 0.65),
    handlingScore: toScore(handling, 1.0, 5.5),
    stock,
    outOfStock: stock <= 0,
  }
}

const leftPanelTabs = computed(() => {
  const categories = [...new Set(vehicles.value.map((vehicle) => vehicle.category).filter(Boolean))]
  if (categories.length === 0) {
    return [{ icon: 'fa-solid fa-car-side', label: 'All', category: '' }]
  }
  return categories.map((category) => ({
    icon: categoryIcon(category),
    label: category,
    category,
  }))
})

const activePrefix = computed(() => (props.shopMode === 'vip' ? 'VipVehicleShop' : 'VehicleShop'))

const currentCategoryLabel = computed(() => {
  const tab = leftPanelTabs.value[selectedLeftTab.value]
  return tab?.label || 'All'
})

const parseIncomingData = (payload) => {
  if (!payload) return null
  if (typeof payload === 'string') {
    try {
      return JSON.parse(payload)
    } catch (_) {
      return null
    }
  }
  return payload
}

const resetCatalogUiState = () => {
  vehicles.value = []
  selectedLeftTab.value = 0
  selectedVehicleName.value = ''
  hoveredCategoryIndex.value = -1
}

const applyIncomingData = (incomingPayload = props.initialData) => {
  const parsed = parseIncomingData(incomingPayload)
  if (!parsed) return false

  shopTitle.value = String(parsed.name || 'VEHICLE SHOP').toUpperCase()
  currentShopName.value = String(parsed.name || 'VEHICLE SHOP')
  vehicles.value = (parsed.vehicles || []).map(normalizeVehicle)
  selectedLeftTab.value = 0

  if (!vehicles.value.find((vehicle) => vehicle.name === selectedVehicleName.value)) {
    selectedVehicleName.value = vehicles.value[0]?.name || ''
  }

  return true
}

const applyMoneyData = (cashOrObject, bankValue) => {
  if (typeof cashOrObject === 'object' && cashOrObject !== null) {
    playerMoney.value = {
      cash: Number(cashOrObject.cash || 0),
      bank: Number(cashOrObject.bank || 0),
    }
    return
  }

  playerMoney.value = {
    cash: Number(cashOrObject || 0),
    bank: Number(bankValue || 0),
  }
}

const applyAdminLevel = (level) => {
  adminLevel.value = Number(level || 0)
}

const filteredVehicles = computed(() => {
  const selectedTab = leftPanelTabs.value[selectedLeftTab.value] || leftPanelTabs.value[0]
  const category = selectedTab?.category
  const q = searchQuery.value.trim().toLowerCase()

  return vehicles.value.filter((vehicle) => {
    const categoryMatch = !category || vehicle.category === category
    if (!categoryMatch) return false
    if (!q) return true
    return vehicle.name.toLowerCase().includes(q)
  })
})

const selectedVehicle = computed(() => {
  const fromFiltered = filteredVehicles.value.find((vehicle) => vehicle.name === selectedVehicleName.value)
  if (fromFiltered) return fromFiltered
  return filteredVehicles.value[0] || vehicles.value[0] || null
})

watch(() => props.initialData, (value) => {
  applyIncomingData(value)
}, { immediate: true })

watch(() => props.openNonce, () => {
  // Fresh open should not inherit any stale list/category state from a previous catalog instance.
  resetCatalogUiState()
  if (applyIncomingData()) return

  // If show arrives slightly before data in CEF event order, retry on next tick.
  setTimeout(() => {
    applyIncomingData()
  }, 0)
})
watch(() => props.initialMoney, (value) => applyMoneyData(value), { immediate: true, deep: true })
watch(() => props.initialAdminLevel, (value) => applyAdminLevel(value), { immediate: true })

watch(selectedVehicle, (vehicle) => {
  if (!vehicle || !vehicle.model || !mp) return
  mp.trigger(`${activePrefix.value}:SelectVehicle`, vehicle.model)
}, { immediate: true })

watch(selectedColor, (color) => {
  if (!mp) return
  mp.trigger(`${activePrefix.value}:SelectColor`, color)
})

let isDragging = false
let lastMouseX = 0

const startRotateDrag = (event) => {
  if (event.button !== 0) return
  isDragging = true
  lastMouseX = event.clientX
}

const stopRotateDrag = () => {
  isDragging = false
}

const onRotateDrag = (event) => {
  if (!isDragging || !mp) return
  const deltaX = event.clientX - lastMouseX
  lastMouseX = event.clientX
  if (Math.abs(deltaX) < 1) return
  mp.trigger(`${activePrefix.value}:RotatePreview`, deltaX * 0.35)
}

const closeShop = () => {
  if (mp) {
    mp.trigger(`${activePrefix.value}:Close`)
  }
  emit('request-close')
}

const buySelected = (paymentMethod) => {
  if (!selectedVehicle.value || !mp) return
  mp.trigger(`${activePrefix.value}:BuyVehicle`, JSON.stringify(selectedVehicle.value), paymentMethod, currentShopName.value)
}

const startTestDrive = () => {
  if (!selectedVehicle.value?.model || !mp) return
  mp.trigger(`${activePrefix.value}:TestDriveRequest`, selectedVehicle.value.model)
}

const onKeyDown = (event) => {
  if (event.key === 'Escape') {
    closeShop()
  }
}

const handleCatalogSetData = (data) => {
  if (props.shopMode !== 'normal') return
  if (!data) return
  applyIncomingDataFromEvent(data)
}

const handleCatalogSetMoney = (cash, bank) => {
  if (props.shopMode !== 'normal') return
  applyMoneyData(cash, bank)
}

const handleCatalogSetAdminLevel = (level) => {
  if (props.shopMode !== 'normal') return
  applyAdminLevel(level)
}

const handleVipCatalogSetData = (data) => {
  if (props.shopMode !== 'vip') return
  if (!data) return
  applyIncomingDataFromEvent(data)
}

const handleVipCatalogSetMoney = (cash, bank) => {
  if (props.shopMode !== 'vip') return
  applyMoneyData(cash, bank)
}

const handleVipCatalogSetAdminLevel = (level) => {
  if (props.shopMode !== 'vip') return
  applyAdminLevel(level)
}

const applyIncomingDataFromEvent = (data) => {
  applyIncomingData(data)
}

onMounted(() => {
  if (mp?.events?.add) {
    mp.events.add('VehicleCatalog:SetData', handleCatalogSetData)
    mp.events.add('VehicleCatalog:SetMoney', handleCatalogSetMoney)
    mp.events.add('VehicleCatalog:SetAdminLevel', handleCatalogSetAdminLevel)

    mp.events.add('VipVehicleCatalog:SetData', handleVipCatalogSetData)
    mp.events.add('VipVehicleCatalog:SetMoney', handleVipCatalogSetMoney)
    mp.events.add('VipVehicleCatalog:SetAdminLevel', handleVipCatalogSetAdminLevel)
  }

  window.addEventListener('mousemove', onRotateDrag)
  window.addEventListener('mouseup', stopRotateDrag)
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('resize', updateWindowDimensions)
})

onUnmounted(() => {
  if (mp?.events?.remove) {
    mp.events.remove('VehicleCatalog:SetData', handleCatalogSetData)
    mp.events.remove('VehicleCatalog:SetMoney', handleCatalogSetMoney)
    mp.events.remove('VehicleCatalog:SetAdminLevel', handleCatalogSetAdminLevel)

    mp.events.remove('VipVehicleCatalog:SetData', handleVipCatalogSetData)
    mp.events.remove('VipVehicleCatalog:SetMoney', handleVipCatalogSetMoney)
    mp.events.remove('VipVehicleCatalog:SetAdminLevel', handleVipCatalogSetAdminLevel)
  }

  window.removeEventListener('mousemove', onRotateDrag)
  window.removeEventListener('mouseup', stopRotateDrag)
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('resize', updateWindowDimensions)
})

</script>
