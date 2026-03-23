<template>
    <div v-if="visible"
        class="w-screen h-screen fixed top-0 left-0 z-[10000] flex font-sans select-none transition-all duration-500"
        :class="isAside ? 'items-center justify-end pointer-events-none' : 'items-center justify-center'">

        <!-- Backdrop Blur -->
        <div v-if="!isAside" class="absolute inset-0 bg-black/60 z-[1]" @click="close"></div>

        <!-- TABLET DEVICE CONTAINER -->
        <div class="relative w-[1100px] h-[750px] z-[10] transition-all duration-500 transform"
            :class="isAside ? 'translate-x-[1060px] cursor-pointer pointer-events-auto' : ''"
            @click="isAside ? isAside = false : null">

            <!-- Outer Rugged Casing (Red/Black) -->
            <div
                class="absolute inset-0 bg-[#1a1a1a] rounded-[30px] border-4 border-[#333] shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden">
                <!-- Red Rubber Bumper Accents -->
                <div class="absolute top-0 left-0 w-32 h-full bg-[#bf2020] rounded-l-[26px] z-[0]"></div>
                <div class="absolute top-0 right-0 w-32 h-full bg-[#bf2020] rounded-r-[26px] z-[0]"></div>
                <!-- Main Body Texture -->
                <div class="absolute inset-[10px] bg-[#222] rounded-[20px] z-[1]"></div>
            </div>

            <!-- Screen Bezel -->
            <div
                class="absolute inset-[24px] bg-[#000] rounded-[14px] z-[2] flex flex-col overflow-hidden border border-white/5">

                <!-- STATUS BAR -->
                <div class="h-8 bg-[#111] w-full flex items-center justify-between px-4 z-[20] border-b border-white/5">
                    <div class="flex items-center gap-3">
                        <button @click.stop="isAside = !isAside"
                            class="text-white/40 hover:text-white transition-colors">
                            <i class="fas" :class="isAside ? 'fa-chevron-left' : 'fa-chevron-right'"></i>
                        </button>
                        <span class="text-white/40 text-xs font-bold uppercase tracking-widest">LAUNCH X-431 PRO
                            v5.0</span>
                    </div>
                    <div class="flex items-center gap-3">
                        <span class="text-white/80 text-xs">14:02 PM</span>
                        <div class="flex gap-1">
                            <i class="fas fa-wifi text-white/60 text-xs"></i>
                            <i class="fas fa-battery-three-quarters text-green-500 text-xs"></i>
                        </div>
                    </div>
                </div>

                <!-- MAIN APP INTERFACE -->
                <div class="flex-1 bg-[#1a1a1a] relative flex flex-col">

                    <!-- App Header -->
                    <div
                        class="h-16 bg-gradient-to-r from-[#cc0000] to-[#990000] flex items-center justify-between px-6 shadow-lg relative z-[10]">
                        <div class="flex items-center gap-3">
                            <div
                                class="w-10 h-10 bg-white rounded-md flex items-center justify-center text-[#990000] text-xl font-bold shadow-sm border border-red-900">
                                <i class="fas fa-car-crash"></i>
                            </div>
                            <div class="flex flex-col">
                                <span
                                    class="text-white font-black italic text-xl leading-none tracking-tighter">DIAGNOSTIC
                                    INTELIGENT</span>
                                <span
                                    class="text-white/60 text-[10px] bg-black/20 px-1 rounded w-fit mt-1">V.24.12.01</span>
                            </div>
                        </div>

                        <!-- Connected Vehicle Status -->
                        <div class="flex items-center gap-4" v-if="vehicleInfo">
                            <div class="text-right">
                                <div class="text-white text-sm font-bold">{{ vehicleInfo.name }}</div>
                                <div class="text-white/50 text-[10px] uppercase font-mono tracking-widest">{{
                                    vehicleInfo.vin }}</div>
                            </div>
                            <div class="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_10px_#4ade80]">
                            </div>
                        </div>
                    </div>

                    <!-- Breadcrumb / Menu Tabs -->
                    <div
                        class="h-12 bg-[#2a2a2a] flex items-center px-6 gap-1 border-b border-black/50 overflow-x-auto">
                        <button @click="currentTab = 'tuning'"
                            :class="currentTab === 'tuning' ? 'border-[#cc0000] bg-white/5 text-white' : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'"
                            class="flex items-center gap-2 px-4 h-full border-b-[3px] text-xs font-bold uppercase transition-colors">
                            <i class="fas fa-tools" :class="currentTab === 'tuning' ? 'text-[#cc0000]' : ''"></i> Tuning
                        </button>
                        <button @click="currentTab = 'datastream'"
                            :class="currentTab === 'datastream' ? 'border-[#cc0000] bg-white/5 text-white' : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'"
                            class="flex items-center gap-2 px-4 h-full border-b-[3px] text-xs font-bold uppercase transition-colors">
                            <i class="fas fa-clipboard-list"
                                :class="currentTab === 'datastream' ? 'text-[#cc0000]' : ''"></i> Flux Date
                        </button>
                        <button @click="currentTab = 'coding'"
                            :class="currentTab === 'coding' ? 'border-[#cc0000] bg-white/5 text-white' : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'"
                            class="flex items-center gap-2 px-4 h-full border-b-[3px] text-xs font-bold uppercase transition-colors">
                            <i class="fas fa-cogs" :class="currentTab === 'coding' ? 'text-[#cc0000]' : ''"></i> Codare
                            ECU
                        </button>
                        <button @click="currentTab = 'report'"
                            :class="currentTab === 'report' ? 'border-[#cc0000] bg-white/5 text-white' : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'"
                            class="flex items-center gap-2 px-4 h-full border-b-[3px] text-xs font-bold uppercase transition-colors">
                            <i class="fas fa-file-invoice" :class="currentTab === 'report' ? 'text-[#cc0000]' : ''"></i>
                            Raport
                        </button>
                        <button @click="currentTab = 'live'"
                            :class="currentTab === 'live' ? 'border-[#cc0000] bg-white/5 text-white' : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'"
                            class="flex items-center gap-2 px-4 h-full border-b-[3px] text-xs font-bold uppercase transition-colors">
                            <i class="fas fa-chart-line" :class="currentTab === 'live' ? 'text-[#cc0000]' : ''"></i>
                            Date Live
                        </button>
                        <button @click="currentTab = 'perf'"
                            :class="currentTab === 'perf' ? 'border-[#cc0000] bg-white/5 text-white' : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'"
                            class="flex items-center gap-2 px-4 h-full border-b-[3px] text-xs font-bold uppercase transition-colors">
                            <i class="fas fa-stopwatch" :class="currentTab === 'perf' ? 'text-[#cc0000]' : ''"></i>
                            Performanță
                        </button>
                        <button @click="currentTab = 'trip'"
                            :class="currentTab === 'trip' ? 'border-[#cc0000] bg-white/5 text-white' : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'"
                            class="flex items-center gap-2 px-4 h-full border-b-[3px] text-xs font-bold uppercase transition-colors">
                            <i class="fas fa-route" :class="currentTab === 'trip' ? 'text-[#cc0000]' : ''"></i> Traseu
                        </button>
                        <button @click="currentTab = 'crash'"
                            :class="currentTab === 'crash' ? 'border-[#cc0000] bg-white/5 text-white' : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'"
                            class="flex items-center gap-2 px-4 h-full border-b-[3px] text-xs font-bold uppercase transition-colors">
                            <i class="fas fa-car-crash" :class="currentTab === 'crash' ? 'text-[#cc0000]' : ''"></i>
                            Accidente
                        </button>
                        <button @click="currentTab = 'dyno'"
                            :class="currentTab === 'dyno' ? 'border-[#cc0000] bg-white/5 text-white' : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'"
                            class="flex items-center gap-2 px-4 h-full border-b-[3px] text-xs font-bold uppercase transition-colors">
                            <i class="fas fa-tachometer-alt" :class="currentTab === 'dyno' ? 'text-[#cc0000]' : ''"></i>
                            Dyno
                        </button>
                        <button @click="currentTab = 'maintenance'"
                            :class="currentTab === 'maintenance' ? 'border-[#cc0000] bg-white/5 text-white' : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'"
                            class="flex items-center gap-2 px-4 h-full border-b-[3px] text-xs font-bold uppercase transition-colors">
                            <i class="fas fa-oil-can" :class="currentTab === 'maintenance' ? 'text-[#cc0000]' : ''"></i>
                            Mentenanță
                        </button>
                        <button @click="currentTab = 'serviceHistory'"
                            :class="currentTab === 'serviceHistory' ? 'border-[#cc0000] bg-white/5 text-white' : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'"
                            class="flex items-center gap-2 px-4 h-full border-b-[3px] text-xs font-bold uppercase transition-colors">
                            <i class="fas fa-history"
                                :class="currentTab === 'serviceHistory' ? 'text-[#cc0000]' : ''"></i>
                            Istoric Service
                        </button>
                    </div>

                    <!-- Layout Content -->
                    <div class="flex-1 p-6 relative overflow-y-auto">
                        <!-- Grid Background Pattern -->
                        <div class="absolute inset-0 opacity-[0.03]"
                            style="background-image: radial-gradient(#fff 1px, transparent 1px); background-size: 20px 20px;">
                        </div>

                        <!-- Tuning (Modifications Grid) -->
                        <div v-if="currentTab === 'tuning'" class="grid grid-cols-4 gap-4 relative z-[1]">

                            <!-- Mod Item -->
                            <div v-for="mod in modifications" :key="mod.name" @click="installMod(mod)"
                                class="bg-[#252525] rounded-lg p-3 border border-white/5 shadow-md hover:border-[#cc0000] hover:bg-[#2a2a2a] transition-all cursor-pointer group flex flex-col h-48 relative overflow-hidden">

                                <!-- Install Status Indicator -->
                                <div class="absolute top-2 right-2 z-[10]">
                                    <div v-if="mod.alreadyInstalled"
                                        class="w-4 h-4 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]"></div>
                                    <div v-else class="w-4 h-4 rounded-full bg-gray-600 border border-gray-500"></div>
                                </div>

                                <!-- Icon/Image Container -->
                                <div
                                    class="flex-1 flex items-center justify-center p-2 bg-black/20 rounded mb-2 border border-black/20 group-hover:border-white/5 transition-colors">
                                    <img :src="mod.img"
                                        class="max-w-full max-h-[80px] object-contain drop-shadow-md group-hover:scale-110 transition-transform duration-300" />
                                </div>

                                <!-- Mod Details -->
                                <div class="flex flex-col gap-1">
                                    <span
                                        class="text-white text-xs font-bold uppercase tracking-wide truncate group-hover:text-[#ff4444] transition-colors">{{
                                            mod.name }}</span>

                                    <div class="flex items-center justify-between mt-1">
                                        <div class="flex flex-col">
                                            <span class="text-gray-500 text-[9px] uppercase">Cost Instaltare</span>
                                            <span :class="mod.alreadyInstalled ? 'text-gray-400' : 'text-green-400'"
                                                class="text-sm font-mono font-bold">
                                                {{ mod.alreadyInstalled ? 'INSTALAT' : '$' + formatPrice(mod.price) }}
                                            </span>
                                        </div>
                                        <button
                                            class="w-8 h-8 rounded bg-[#333] hover:bg-[#cc0000] text-gray-400 hover:text-white flex items-center justify-center transition-colors">
                                            <i
                                                :class="mod.alreadyInstalled ? 'fas fa-check' : 'fas fa-arrow-right'"></i>
                                        </button>
                                    </div>
                                </div>

                            </div>

                            <!-- Add Placeholder Empty Slots to fill grid look -->
                            <div v-for="i in 5" :key="i"
                                class="border border-dashed border-white/10 rounded-lg p-3 flex flex-col items-center justify-center gap-2 opacity-50 hover:opacity-80 transition-opacity cursor-not-allowed">
                                <i class="fas fa-lock text-2xl text-white/20"></i>
                                <span class="text-white/20 text-[10px] font-bold uppercase">Slot Blocat</span>
                            </div>

                        </div>

                        <!-- Data Stream Tab -->
                        <div v-if="currentTab === 'datastream'" class="flex flex-col gap-2 relative z-[1]">
                            <div v-if="vehicleInfo && vehicleInfo.engine" class="grid grid-cols-2 gap-4">
                                <!-- Engine Health -->
                                <div class="bg-[#252525] p-4 rounded-lg border border-white/5">
                                    <div class="flex justify-between items-center mb-2">
                                        <span class="text-white/70 text-sm font-bold uppercase">Stare Motor</span>
                                        <span class="text-white font-mono"
                                            :class="vehicleInfo.engine.engineHealth < 300 ? 'text-red-500' : 'text-green-500'">{{
                                                (vehicleInfo.engine.engineHealth / 10).toFixed(1) }}%</span>
                                    </div>
                                    <div class="w-full h-2 bg-black/40 rounded-full overflow-hidden">
                                        <div class="h-full bg-gradient-to-r from-red-500 to-green-500"
                                            :style="{ width: (vehicleInfo.engine.engineHealth / 10) + '%' }"></div>
                                    </div>
                                </div>

                                <!-- Transmission Health -->
                                <div class="bg-[#252525] p-4 rounded-lg border border-white/5">
                                    <div class="flex justify-between items-center mb-2">
                                        <span class="text-white/70 text-sm font-bold uppercase">Transmisie</span>
                                        <span class="text-white font-mono">{{ (vehicleInfo.engine.transmissionHealth /
                                            10).toFixed(1) }}%</span>
                                    </div>
                                    <div class="w-full h-2 bg-black/40 rounded-full overflow-hidden">
                                        <div class="h-full bg-gradient-to-r from-red-500 to-green-500"
                                            :style="{ width: (vehicleInfo.engine.transmissionHealth / 10) + '%' }">
                                        </div>
                                    </div>
                                </div>

                                <!-- Mileage Stats -->
                                <div
                                    class="bg-[#252525] p-4 rounded-lg border border-white/5 col-span-2 grid grid-cols-3 gap-4">
                                    <div class="flex flex-col">
                                        <span class="text-white/40 text-[10px] uppercase font-bold">Kilometraj
                                            Total</span>
                                        <span class="text-white text-xl font-mono">{{
                                            (vehicleInfo.engine.mileage).toFixed(1) }} km</span>
                                    </div>
                                    <div class="flex flex-col">
                                        <span class="text-white/40 text-[10px] uppercase font-bold">Următorul Schimb
                                            Ulei</span>
                                        <span class="text-white text-xl font-mono"
                                            :class="(5000 - vehicleInfo.engine.mileageSinceLastOilChange) < 500 ? 'text-red-500' : 'text-white'">
                                            {{ (5000 - vehicleInfo.engine.mileageSinceLastOilChange).toFixed(0) }} km
                                        </span>
                                    </div>
                                    <div class="flex flex-col">
                                        <span class="text-white/40 text-[10px] uppercase font-bold">Viață Plăcuțe
                                            Frână</span>
                                        <span class="text-white text-xl font-mono">
                                            {{ Math.max(0, 100 - (vehicleInfo.engine.mileageSinceLastBrakingPadsChange /
                                                20)).toFixed(0) }}%
                                        </span>
                                    </div>
                                </div>

                                <!-- ACTIVE EEPROM ERRORS -->
                                <div class="col-span-2 bg-[#1a1a1a] rounded-lg border border-white/5 overflow-hidden">
                                    <div
                                        class="bg-black/40 px-4 py-2 border-b border-white/5 flex justify-between items-center">
                                        <span
                                            class="text-white/60 text-[10px] uppercase font-black italic tracking-widest">Coduri
                                            Diagnostic Active (EEPROM)</span>
                                        <span
                                            class="px-2 py-0.5 rounded bg-red-500/10 text-red-500 text-[10px] font-bold">{{
                                                activeErrors.length }} ACTIVE</span>
                                    </div>
                                    <div class="p-2 flex flex-col gap-2 max-h-[220px] overflow-y-auto">
                                        <div v-if="activeErrors.length === 0"
                                            class="py-8 flex flex-col items-center justify-center opacity-20">
                                            <i class="fas fa-check-circle text-4xl mb-2"></i>
                                            <span class="text-[10px] uppercase font-bold">Niciun defect găsit</span>
                                        </div>
                                        <div v-for="code in activeErrors" :key="code"
                                            class="bg-[#252525] p-3 rounded border border-white/5 flex justify-between items-center group hover:border-red-500/30 transition-colors">
                                            <div class="flex gap-4 items-center">
                                                <div
                                                    class="bg-red-500/10 text-red-500 font-mono font-bold px-2 py-1 rounded text-xs border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.1)]">
                                                    {{ code }}
                                                </div>
                                                <div class="flex flex-col">
                                                    <span class="text-white text-xs font-bold">{{
                                                        errorLibrary[code]?.name || 'Eroare necunoscută' }}</span>
                                                    <span class="text-white/30 text-[9px] uppercase">{{
                                                        errorLibrary[code]?.desc || 'Nicio descriere disponibilă'
                                                    }}</span>
                                                </div>
                                            </div>
                                            <button @click="fixError(code)"
                                                class="px-3 py-1.5 bg-[#333] hover:bg-green-600 text-white text-[10px] font-bold rounded uppercase transition-all flex items-center gap-2">
                                                <i class="fas fa-tools"></i>
                                                <span>Repară ${{ errorLibrary[code]?.price }}</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Maintenance Tab -->
                        <div v-if="currentTab === 'maintenance'" class="flex flex-col gap-4 relative z-[1]">
                            <div class="grid grid-cols-2 gap-4">
                                <div v-for="item in maintenanceLibrary" :key="item.id"
                                    class="bg-[#252525] p-5 rounded-lg border border-white/5 flex flex-col gap-4 hover:border-[#cc0000]/30 transition-all relative overflow-hidden group">

                                    <i class="fas absolute text-6xl text-white/5 -right-4 -top-2 rotate-12 group-hover:scale-110 transition-transform"
                                        :class="item.type === 'oil' ? 'fa-oil-can' : item.type === 'brakes' ? 'fa-car-side' : 'fa-engine-warning'"></i>

                                    <div class="flex flex-col relative z-10">
                                        <span
                                            class="text-[#cc0000] text-[9px] font-black uppercase tracking-[0.2em] mb-1">Piesă
                                            Schimb</span>
                                        <h3 class="text-white text-lg font-black italic tracking-tight">{{ item.name }}
                                        </h3>
                                    </div>

                                    <div
                                        class="flex items-center justify-between relative z-10 pt-4 border-t border-white/5">
                                        <div class="flex flex-col">
                                            <span class="text-white/40 text-[9px] uppercase">Cost Serviciu</span>
                                            <span class="text-green-400 font-mono font-bold text-xl">${{
                                                item.price.toLocaleString() }}</span>
                                        </div>
                                        <button @click="performMaintenance(item.id)"
                                            class="px-6 py-2.5 bg-[#cc0000] hover:bg-[#ff0000] text-white text-xs font-black uppercase tracking-widest rounded shadow-[0_4px_10px_rgba(204,0,0,0.3)] hover:shadow-[0_6px_20px_rgba(204,0,0,0.5)] transition-all active:scale-95">
                                            Instalează Piesa
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- Pro Tip / Info -->
                            <div
                                class="mt-4 p-4 bg-blue-500/5 border border-blue-500/20 rounded-lg flex gap-4 items-center">
                                <div
                                    class="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                                    <i class="fas fa-info-circle"></i>
                                </div>
                                <div class="flex flex-col">
                                    <span class="text-blue-400 text-[10px] font-black uppercase italic">Sfatul
                                        Mecanicului</span>
                                    <p class="text-white/60 text-[11px] leading-snug">
                                        Schimbarea regulată a uleiului previne frecarea excesivă și prelungește viața
                                        motorului. Plăcuțele de frână ar trebui înlocuite când viața lor scade sub 15%.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <!-- Coding Tab (Hex Memory Mapper) -->
                        <div v-if="currentTab === 'coding'" class="flex flex-col gap-2 relative z-[1] h-full">

                            <!-- LOCKED STATE OVERLAY -->
                            <div v-if="!unlockedModules.includes('coding')"
                                class="w-full h-full flex flex-col items-center justify-center bg-[#1a1a1a] rounded-lg border border-white/5 p-8 text-center relative overflow-hidden">
                                <!-- Background Icon -->
                                <i
                                    class="fas fa-microchip absolute text-[200px] text-white/5 rotate-12 -right-10 -bottom-10 pointer-events-none"></i>

                                <div
                                    class="w-20 h-20 bg-red-900/20 rounded-full flex items-center justify-center mb-4 border border-red-500/50 shadow-[0_0_20px_rgba(220,38,38,0.3)]">
                                    <i class="fas fa-lock text-3xl text-red-500"></i>
                                </div>

                                <h2 class="text-2xl font-black italic text-white mb-2 tracking-tighter">MODUL BLOCAT
                                </h2>
                                <p class="text-gray-400 text-xs max-w-sm mb-8 leading-relaxed">
                                    Modulul de <span class="text-white font-bold">Codare ECU</span> permite accesul
                                    direct la memoria EEPROM, permițând hărți de tuning personalizate și diagnosticare
                                    avansată.
                                </p>

                                <div class="flex flex-col gap-3 w-full max-w-xs z-10">
                                    <div class="flex justify-between items-end border-b border-white/10 pb-2 mb-2">
                                        <span class="text-gray-500 text-[10px] uppercase font-bold">Licență
                                            Software</span>
                                        <span class="text-white font-mono font-bold">$5.000.000</span>
                                    </div>

                                    <button @click="purchaseModule('coding', 5000000)"
                                        class="w-full bg-[#cc0000] hover:bg-[#ff0000] text-white py-3 rounded text-sm font-bold uppercase tracking-widest transition-all shadow-[0_5px_15px_rgba(204,0,0,0.4)] hover:shadow-[0_8px_25px_rgba(255,0,0,0.5)] active:scale-95">
                                        <i class="fas fa-shopping-cart mr-2"></i> Cumpără Licență
                                    </button>
                                </div>
                            </div>

                            <!-- UNLOCKED STATE (Original Content) -->
                            <div v-else
                                class="bg-[#252525] p-3 rounded-lg border border-white/5 h-full flex flex-col overflow-hidden">

                                <!-- Header -->
                                <div class="flex justify-between items-center mb-3 px-2 border-b border-white/5 pb-2">
                                    <div class="flex flex-col">
                                        <span
                                            class="text-[#cc0000] font-mono text-xs font-bold uppercase blink flex items-center gap-2">
                                            <i class="fas fa-memory"></i> MAPPING MEMORIE ECU - MOD TUNING LIVE
                                        </span>
                                        <span class="text-white/20 text-[9px] uppercase font-mono">Acces Direct
                                            EEPROM</span>
                                    </div>
                                    <div class="flex gap-2 items-center">
                                        <div class="flex items-center gap-2 mr-4">
                                            <input type="checkbox" v-model="showDiff" id="diffMode" class="w-3 h-3">
                                            <label for="diffMode"
                                                class="text-[10px] text-white/60 uppercase cursor-pointer">Mod
                                                Comparare</label>
                                        </div>
                                        <button @click="resetMemory"
                                            class="bg-[#333] text-white px-4 py-1 rounded text-[10px] font-bold hover:bg-gray-600 transition-colors uppercase">
                                            Resetare
                                        </button>
                                        <button @click="flashMemory"
                                            class="bg-gradient-to-r from-[#cc0000] to-[#990000] text-white px-6 py-1 rounded text-[10px] font-bold hover:brightness-125 transition-all uppercase shadow-[0_0_15px_rgba(204,0,0,0.3)]">
                                            Flash ECU
                                        </button>
                                    </div>
                                </div>

                                <!-- Main Content Area -->
                                <div class="flex gap-3 flex-1 overflow-hidden">

                                    <!-- Preset Profiles Sidebar -->
                                    <div class="w-40 flex flex-col gap-2">
                                        <div class="text-[10px] text-white/40 uppercase font-bold mb-1">Profiluri</div>
                                        <button v-for="preset in presets.filter(p => p.id !== 'custom')"
                                            :key="preset.id" @click="loadPreset(preset.id)"
                                            :class="currentPreset === preset.id ? 'bg-[#cc0000]/20 border-[#cc0000] text-white' : 'bg-black/40 border-white/5 text-white/60 hover:border-white/20'"
                                            class="w-full text-left p-2 rounded border transition-all text-[10px] font-bold uppercase relative">
                                            <div v-if="currentPreset === preset.id"
                                                class="absolute inset-y-0 left-0 w-1 bg-[#cc0000]"></div>
                                            <div class="flex flex-col">
                                                <span>{{ preset.name }}</span>
                                                <span class="text-[8px] text-white/30 normal-case">{{ preset.desc
                                                    }}</span>
                                            </div>
                                        </button>
                                    </div>

                                    <!-- Memory Grid & Preview -->
                                    <div class="flex-1 flex flex-col gap-3 overflow-hidden">

                                        <!-- Hex Memory Grid -->
                                        <div
                                            class="flex-1 bg-black/60 rounded border border-white/10 p-3 overflow-auto">
                                            <div class="font-mono text-[10px]">
                                                <!-- Header Row -->
                                                <div class="flex gap-1 mb-2 sticky top-0 bg-black/60 pb-1">
                                                    <div class="w-16 text-gray-500">ADDR</div>
                                                    <div v-for="i in 16" :key="i" class="w-6 text-center text-gray-500">
                                                        {{ (i - 1).toString(16).toUpperCase() }}</div>
                                                    <div class="w-32 ml-2 text-gray-500">ASCII</div>
                                                </div>

                                                <!-- Memory Rows -->
                                                <div v-for="(row, rowIdx) in memoryGrid" :key="rowIdx"
                                                    class="flex gap-1 mb-1 hover:bg-white/5 transition-colors">
                                                    <div class="w-16 text-gray-400 select-none">{{ row.address }}</div>
                                                    <input v-for="(byte, byteIdx) in row.bytes" :key="byteIdx"
                                                        v-model="row.bytes[byteIdx]"
                                                        @blur="validateHex($event, rowIdx, byteIdx)"
                                                        @focus="selectByte(rowIdx, byteIdx)" :class="[
                                                            'w-6 text-center bg-black/30 border outline-none transition-all',
                                                            getByteColor(rowIdx, byteIdx),
                                                            showDiff && isChanged(rowIdx, byteIdx) ? 'border-yellow-500 bg-yellow-500/10' : 'border-transparent',
                                                            selectedByte?.row === rowIdx && selectedByte?.byte === byteIdx ? 'border-white bg-[#cc0000] text-white' : ''
                                                        ]" maxlength="2"
                                                        class="rounded text-xs font-bold uppercase focus:border-white focus:bg-[#cc0000] focus:text-white">
                                                    <div class="w-32 ml-2 text-gray-600 select-none font-mono">{{
                                                        row.ascii }}</div>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- Live Parameter Preview -->
                                        <div class="bg-black/40 rounded border border-white/5 p-3">
                                            <div class="text-[10px] text-white/40 uppercase font-bold mb-2">Live Preview
                                            </div>
                                            <div class="grid grid-cols-3 gap-3">
                                                <div v-for="param in liveParams" :key="param.id" class="flex flex-col">
                                                    <div class="flex justify-between items-center mb-1">
                                                        <span class="text-[9px] text-white/60 uppercase">{{ param.name
                                                            }}</span>
                                                        <span :class="[
                                                            'text-xs font-mono font-bold',
                                                            param.change > 0 ? 'text-green-400' : param.change < 0 ? 'text-red-400' : 'text-white/40'
                                                        ]">
                                                            {{ param.change > 0 ? '+' : '' }}{{ param.change }}%
                                                        </span>
                                                    </div>
                                                    <div class="w-full h-1.5 bg-black/40 rounded-full overflow-hidden">
                                                        <div :class="[
                                                            'h-full transition-all duration-300',
                                                            param.change > 0 ? 'bg-gradient-to-r from-green-600 to-green-400' :
                                                                param.change < 0 ? 'bg-gradient-to-r from-red-600 to-red-400' : 'bg-gray-600'
                                                        ]" :style="{ width: Math.abs(param.change) + '%' }"></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                    </div>
                                </div>

                                <!-- Status Bar -->
                                <div
                                    class="mt-2 text-[9px] text-gray-500 px-2 font-mono flex justify-between border-t border-white/5 pt-2">
                                    <span>STATUS ECU: <span class="text-green-500">ONLINE</span> | CHECKSUM: <span
                                            class="text-white/60">0x{{ checksum }}</span></span>
                                    <span class="text-[#cc0000]">{{ changedBytesCount }} BYTES MODIFICAȚI</span>
                                </div>

                            </div>
                        </div>

                        <!-- Report Tab -->
                        <div v-if="currentTab === 'report'" class="flex flex-col gap-2 relative z-[1]">
                            <div class="bg-[#fff] text-black h-full p-8 font-mono text-xs overflow-y-auto shadow-inner">
                                <div class="border-b-2 border-black pb-4 mb-4 flex justify-between items-end">
                                    <div>
                                        <h1 class="text-2xl font-bold">RAPORT STARE VEHICUL</h1>
                                        <span>Scanare Completă Sistem</span>
                                    </div>
                                    <div class="text-right">
                                        <div>Data: {{ new Date().toLocaleDateString() }}</div>
                                        <div>VIN: {{ vehicleInfo ? vehicleInfo.vin : 'N/A' }}</div>
                                    </div>
                                </div>
                                <div class="grid grid-cols-2 gap-8">
                                    <div>
                                        <div class="font-bold mb-2 border-b border-black">STATUS SISTEME</div>
                                        <div class="flex justify-between mb-1"><span>ECM (Engine Control Module)</span>
                                            <span>OK</span>
                                        </div>
                                        <div class="flex justify-between mb-1"><span>TCM (Transmission Control)</span>
                                            <span>OK</span>
                                        </div>
                                        <div class="flex justify-between mb-1"><span>ABS (Brake System)</span>
                                            <span>OK</span>
                                        </div>
                                        <div class="flex justify-between mb-1"><span>SRS (Airbag System)</span>
                                            <span>OK</span>
                                        </div>
                                        <div class="flex justify-between mb-1"><span>BCM (Body Control)</span>
                                            <span>OK</span>
                                        </div>
                                    </div>
                                    <div>
                                        <div class="font-bold mb-2 border-b border-black">MODIFICĂRI INSTALATE</div>
                                        <ul class="list-disc pl-4" v-if="modifications.some(m => m.alreadyInstalled)">
                                            <li v-for="mod in modifications.filter(m => m.alreadyInstalled)"
                                                :key="mod.id">
                                                {{ mod.name }} (INSTALAT)
                                            </li>
                                        </ul>
                                        <div v-else class="italic text-gray-500">Nicio modificare aftermarket detectată.
                                        </div>
                                    </div>
                                </div>
                                <div class="mt-8 pt-4 border-t-2 border-black text-center uppercase font-bold">
                                    SFÂRȘIT RAPORT DIAGNOSTIC LAUNCH X-431
                                </div>
                            </div>
                        </div>

                        <!-- Live Data Tab -->
                        <div v-if="currentTab === 'live'" class="flex flex-col gap-4 relative z-[1]">
                            <div class="grid grid-cols-3 gap-6">
                                <!-- Speed Gauge (Simple CSS/SVG) -->
                                <div
                                    class="bg-[#252525] p-6 rounded-lg border border-white/5 flex flex-col items-center justify-center">
                                    <span class="text-white/40 text-xs font-bold uppercase mb-2">Viteza
                                        Vehiculului</span>
                                    <div class="text-6xl font-black italic text-white tracking-tighter">{{
                                        liveData.speed }}</div>
                                    <span class="text-[#cc0000] font-bold text-sm">KM/H</span>
                                </div>
                                <!-- RPM -->
                                <div
                                    class="bg-[#252525] p-6 rounded-lg border border-white/5 flex flex-col items-center justify-center">
                                    <span class="text-white/40 text-xs font-bold uppercase mb-2">Turație Motor</span>
                                    <div class="text-6xl font-black italic text-white tracking-tighter">{{ liveData.rpm
                                    }}</div>
                                    <span class="text-[#cc0000] font-bold text-sm">RPM</span>
                                </div>
                                <!-- Gear -->
                                <div
                                    class="bg-[#252525] p-6 rounded-lg border border-white/5 flex flex-col items-center justify-center">
                                    <span class="text-white/40 text-xs font-bold uppercase mb-2">Treaptă Viteză</span>
                                    <div class="text-6xl font-black italic text-white tracking-tighter">{{ liveData.gear
                                    }}</div>
                                    <span class="text-[#cc0000] font-bold text-sm">GEAR</span>
                                </div>
                            </div>
                            <div class="bg-[#252525] p-4 rounded-lg border border-white/5">
                                <span class="text-white/40 text-xs font-bold uppercase">Debug Data Stream</span>
                                <div class="font-mono text-green-400 text-xs mt-2 h-32 overflow-hidden relative">
                                    <div class="absolute inset-0 bg-gradient-to-t from-[#252525] to-transparent"></div>
                                    <div v-for="(log, i) in debugLogs" :key="i">{{ log }}</div>
                                </div>
                            </div>
                        </div>

                        <!-- Performance Tab -->
                        <div v-if="currentTab === 'perf'"
                            class="flex flex-col gap-4 relative z-[1] items-center justify-center h-full">
                            <div class="flex flex-col items-center gap-6">
                                <div class="text-8xl font-black text-white italic tracking-tighter tabular-nums">
                                    {{ liveData.perfTime || '0.00' }}<span class="text-4xl text-gray-500">s</span>
                                </div>

                                <button @click="startPerfTest"
                                    class="bg-[#cc0000] hover:bg-[#ff0000] text-white px-12 py-4 rounded-full text-xl font-bold uppercase tracking-widest shadow-[0_0_30px_rgba(204,0,0,0.4)] transition-all active:scale-95">
                                    Start 0-300 Test
                                </button>

                                <div class="grid grid-cols-3 gap-8 mt-8 w-full max-w-2xl">
                                    <div class="bg-black/40 p-4 rounded border border-white/10 text-center">
                                        <div class="text-white/40 text-xs font-bold uppercase mb-1">0 - 100 KM/H</div>
                                        <div class="text-2xl font-mono font-bold"
                                            :class="liveData.perfResult?.t100 > 0 ? 'text-green-400' : 'text-gray-600'">
                                            {{ liveData.perfResult?.t100 ? Number(liveData.perfResult.t100).toFixed(2) :
                                                '--.--' }}s
                                        </div>
                                    </div>
                                    <div class="bg-black/40 p-4 rounded border border-white/10 text-center">
                                        <div class="text-white/40 text-xs font-bold uppercase mb-1">0 - 200 KM/H</div>
                                        <div class="text-2xl font-mono font-bold"
                                            :class="liveData.perfResult?.t200 > 0 ? 'text-green-400' : 'text-gray-600'">
                                            {{ liveData.perfResult?.t200 ? Number(liveData.perfResult.t200).toFixed(2) :
                                                '--.--' }}s
                                        </div>
                                    </div>
                                    <div class="bg-black/40 p-4 rounded border border-white/10 text-center">
                                        <div class="text-white/40 text-xs font-bold uppercase mb-1">0 - 300 KM/H</div>
                                        <div class="text-2xl font-mono font-bold"
                                            :class="liveData.perfResult?.t300 > 0 ? 'text-green-400' : 'text-gray-600'">
                                            {{ liveData.perfResult?.t300 ? Number(liveData.perfResult.t300).toFixed(2) :
                                                '--.--' }}s
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Trip Computer Tab -->
                        <div v-if="currentTab === 'trip'" class="flex flex-col gap-4 relative z-[1]">
                            <div class="grid grid-cols-2 gap-6">
                                <!-- Trip A -->
                                <div class="bg-[#252525] p-6 rounded-lg border border-white/5">
                                    <div class="flex justify-between items-center mb-4">
                                        <h3 class="text-white font-bold uppercase text-sm">Trip A</h3>
                                        <button @click="resetTrip('tripA')"
                                            class="text-xs text-red-500 hover:text-red-400">
                                            <i class="fas fa-redo"></i> Reset
                                        </button>
                                    </div>
                                    <div class="space-y-3">
                                        <div class="flex justify-between">
                                            <span class="text-white/40 text-xs">Distance</span>
                                            <span class="text-white font-mono">{{ tripData.tripA.distance.toFixed(2) }}
                                                km</span>
                                        </div>
                                        <div class="flex justify-between">
                                            <span class="text-white/40 text-xs">Time</span>
                                            <span class="text-white font-mono">{{ formatTime(tripData.tripA.time)
                                                }}</span>
                                        </div>
                                        <div class="flex justify-between">
                                            <span class="text-white/40 text-xs">Avg Speed</span>
                                            <span class="text-white font-mono">{{ tripData.tripA.avgSpeed.toFixed(1) }}
                                                km/h</span>
                                        </div>
                                        <div class="flex justify-between">
                                            <span class="text-white/40 text-xs">Max Speed</span>
                                            <span class="text-[#cc0000] font-mono font-bold">{{
                                                tripData.tripA.maxSpeed.toFixed(1) }} km/h</span>
                                        </div>
                                    </div>
                                </div>

                                <!-- Trip B -->
                                <div class="bg-[#252525] p-6 rounded-lg border border-white/5">
                                    <div class="flex justify-between items-center mb-4">
                                        <h3 class="text-white font-bold uppercase text-sm">Trip B</h3>
                                        <button @click="resetTrip('tripB')"
                                            class="text-xs text-red-500 hover:text-red-400">
                                            <i class="fas fa-redo"></i> Reset
                                        </button>
                                    </div>
                                    <div class="space-y-3">
                                        <div class="flex justify-between">
                                            <span class="text-white/40 text-xs">Distance</span>
                                            <span class="text-white font-mono">{{ tripData.tripB.distance.toFixed(2) }}
                                                km</span>
                                        </div>
                                        <div class="flex justify-between">
                                            <span class="text-white/40 text-xs">Time</span>
                                            <span class="text-white font-mono">{{ formatTime(tripData.tripB.time)
                                                }}</span>
                                        </div>
                                        <div class="flex justify-between">
                                            <span class="text-white/40 text-xs">Avg Speed</span>
                                            <span class="text-white font-mono">{{ tripData.tripB.avgSpeed.toFixed(1) }}
                                                km/h</span>
                                        </div>
                                        <div class="flex justify-between">
                                            <span class="text-white/40 text-xs">Max Speed</span>
                                            <span class="text-[#cc0000] font-mono font-bold">{{
                                                tripData.tripB.maxSpeed.toFixed(1) }} km/h</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Crash Log Tab -->
                        <div v-if="currentTab === 'crash'" class="flex flex-col gap-4 relative z-[1]">
                            <div v-if="crashHistory.length === 0" class="text-center text-white/40 py-12">
                                <i class="fas fa-check-circle text-6xl mb-4 text-green-500/30"></i>
                                <p>No crashes recorded. Drive safely!</p>
                            </div>
                            <div v-else class="space-y-3">
                                <div v-for="(crash, i) in crashHistory" :key="i"
                                    class="bg-[#252525] p-4 rounded-lg border border-white/5 hover:border-red-500/30 transition-colors">
                                    <div class="flex justify-between items-start">
                                        <div class="flex-1">
                                            <div class="flex items-center gap-2 mb-2">
                                                <span :class="[
                                                    'px-2 py-1 rounded text-xs font-bold uppercase',
                                                    crash.severity === 'severe' ? 'bg-red-900/50 text-red-400' :
                                                        crash.severity === 'moderate' ? 'bg-orange-900/50 text-orange-400' :
                                                            'bg-yellow-900/50 text-yellow-400'
                                                ]">{{ crash.severity }}</span>
                                                <span class="text-white/60 text-xs">{{ new
                                                    Date(crash.timestamp).toLocaleString() }}</span>
                                            </div>
                                            <div class="grid grid-cols-2 gap-2 text-sm">
                                                <div>
                                                    <span class="text-white/40">Impact Speed:</span>
                                                    <span class="text-white font-mono ml-2">{{ crash.speed.toFixed(1) }}
                                                        km/h</span>
                                                </div>
                                                <div>
                                                    <span class="text-white/40">Location:</span>
                                                    <span class="text-white/60 font-mono ml-2 text-xs">{{ crash.location
                                                        }}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Dyno Mode Tab -->
                        <div v-if="currentTab === 'dyno'" class="flex flex-col gap-4 relative z-[1]">
                            <div class="bg-[#252525] p-6 rounded-lg border border-white/5">
                                <div class="flex justify-between items-center mb-6">
                                    <h3 class="text-white font-bold uppercase">Dynamometer</h3>
                                    <button @click="startDyno" v-if="!dynoActive"
                                        class="bg-[#cc0000] hover:bg-[#ff0000] text-white px-6 py-2 rounded text-sm font-bold uppercase transition-all">
                                        <i class="fas fa-play mr-2"></i> Start Dyno Run
                                    </button>
                                    <button @click="stopDyno" v-else
                                        class="bg-red-900 hover:bg-red-800 text-white px-6 py-2 rounded text-sm font-bold uppercase transition-all animate-pulse">
                                        <i class="fas fa-stop mr-2"></i> Stop
                                    </button>
                                </div>

                                <!-- Live Dyno Data -->
                                <div v-if="dynoActive" class="grid grid-cols-2 gap-6 mb-6">
                                    <div class="text-center">
                                        <div class="text-white/40 text-xs mb-2">Current Power</div>
                                        <div class="text-5xl font-black text-[#cc0000]">{{ dynoData.currentHP.toFixed(0)
                                            }}</div>
                                        <div class="text-white/60 text-sm">HP</div>
                                    </div>
                                    <div class="text-center">
                                        <div class="text-white/40 text-xs mb-2">Current Torque</div>
                                        <div class="text-5xl font-black text-[#cc0000]">{{
                                            dynoData.currentTorque.toFixed(0) }}</div>
                                        <div class="text-white/60 text-sm">Nm</div>
                                    </div>
                                </div>

                                <!-- Peak Results -->
                                <div class="grid grid-cols-2 gap-4 mb-6">
                                    <div class="bg-black/40 p-4 rounded border border-white/10">
                                        <div class="text-white/40 text-xs mb-1">Peak Horsepower</div>
                                        <div class="text-2xl font-bold text-green-400">{{ dynoData.peakHP.toFixed(0) }}
                                            HP</div>
                                    </div>
                                    <div class="bg-black/40 p-4 rounded border border-white/10">
                                        <div class="text-white/40 text-xs mb-1">Peak Torque</div>
                                        <div class="text-2xl font-bold text-green-400">{{ dynoData.peakTorque.toFixed(0)
                                            }} Nm</div>
                                    </div>
                                </div>
                            </div>

                            <!-- Dyno History -->
                            <div class="bg-[#252525] p-6 rounded-lg border border-white/5">
                                <h3 class="text-white font-bold uppercase text-sm mb-4">Previous Runs</h3>
                                <div v-if="dynoResults.length === 0" class="text-center text-white/40 py-6">
                                    No dyno runs recorded yet.
                                </div>
                                <div v-else class="space-y-2">
                                    <div v-for="(result, i) in dynoResults" :key="i"
                                        class="flex justify-between items-center bg-black/40 p-3 rounded border border-white/5">
                                        <div>
                                            <span class="text-white/60 text-xs">{{ new
                                                Date(result.timestamp).toLocaleString() }}</span>
                                            <span class="text-[#cc0000] text-xs ml-3 uppercase">{{ result.preset
                                                }}</span>
                                        </div>
                                        <div class="flex gap-4 font-mono text-sm">
                                            <span class="text-white">{{ result.peakHP }} HP</span>
                                            <span class="text-white/60">{{ result.peakTorque }} Nm</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Service History Tab -->
                        <div v-if="currentTab === 'serviceHistory'" class="flex flex-col gap-4 relative z-[1]">
                            <div class="bg-[#252525] p-6 rounded-lg border border-white/5">
                                <h3 class="text-white font-bold uppercase text-sm mb-4">Istoric Service Vehicul</h3>
                                <div class="overflow-y-auto max-h-[450px]">
                                    <table class="w-full text-left text-xs">
                                        <thead class="sticky top-0 bg-[#252525]">
                                            <tr class="border-b border-white/10">
                                                <th class="p-2 uppercase font-bold text-white/40">Tip</th>
                                                <th class="p-2 uppercase font-bold text-white/40">Descriere</th>
                                                <th class="p-2 uppercase font-bold text-white/40">Data</th>
                                                <th class="p-2 uppercase font-bold text-white/40 text-right">Cost</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr v-if="serviceHistory.length === 0">
                                                <td colspan="4" class="text-center p-8 text-white/40">Niciun istoric de
                                                    service disponibil.</td>
                                            </tr>
                                            <tr v-for="(item, index) in serviceHistory" :key="index"
                                                class="border-b border-white/5">
                                                <td class="p-3">
                                                    <span :class="{
                                                        'bg-blue-500/20 text-blue-400': item.type === 'Mentenanta',
                                                        'bg-yellow-500/20 text-yellow-400': item.type === 'Codare',
                                                        'bg-red-500/20 text-red-400': item.type === 'Eroare Rezolvata',
                                                        'bg-gray-500/20 text-gray-400': item.type === 'Eroare Aparuta',
                                                    }" class="px-2 py-1 rounded text-xs font-bold">
                                                        {{ item.type }}
                                                    </span>
                                                </td>
                                                <td class="p-3 text-white">{{ item.name }}</td>
                                                <td class="p-3 text-white/60">{{ new Date(item.date).toLocaleString() }}
                                                </td>
                                                <td class="p-3 text-right font-mono"
                                                    :class="item.cost > 0 ? 'text-green-400' : 'text-white/40'">
                                                    ${{ item.cost.toLocaleString() }}
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                                <div class="border-t border-white/10 mt-4 pt-4 flex justify-end items-center">
                                    <span class="text-white/60 uppercase text-sm font-bold">Total Cost Service:</span>
                                    <span class="text-green-400 font-mono text-xl font-bold ml-4">${{
                                        totalServiceCost.toLocaleString() }}</span>
                                </div>
                            </div>
                        </div>

                    </div>

                    <!-- Bottom Action Bar -->
                    <div
                        class="h-14 bg-[#222] border-t border-black/50 flex items-center justify-end px-6 gap-3 z-[10]">
                        <button
                            class="px-6 py-2 bg-[#333] hover:bg-[#444] text-white text-xs font-bold rounded uppercase tracking-wider transition-colors border border-white/5"
                            @click="close">
                            Ieșire
                        </button>
                    </div>

                </div>
            </div>

            <!-- Home Button (Physical) -->
            <div class="absolute right-[40px] top-1/2 -translate-y-1/2 w-8 h-8 rounded-full border border-white/10 flex items-center justify-center z-[5] opacity-50 cursor-pointer hover:opacity-100"
                @click="close">
                <div class="w-3 h-3 border border-white/30 rounded-[2px]"></div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';

const visible = ref(false);
const isAside = ref(false);
const currentTab = ref('tuning');
const modifications = ref([]);
const vehicleInfo = ref(null);
const unlockedModules = ref([]);
const itemId = ref(null);
const mp = window.mp;

const liveData = ref({
    speed: 0,
    rpm: 0,
    gear: 0,
    perfTime: '0.00',
    perfResult: { t100: 0, t200: 0, t300: 0 }
});
const debugLogs = ref([]);

// Trip Computer State
const tripData = ref({
    tripA: { distance: 0, time: 0, avgSpeed: 0, maxSpeed: 0 },
    tripB: { distance: 0, time: 0, avgSpeed: 0, maxSpeed: 0 }
});

// Crash History
const crashHistory = ref([]);
const activeErrors = ref([]);
const errorLibrary = ref({});
const maintenanceLibrary = ref([]);
const serviceHistory = ref([]);

const totalServiceCost = computed(() => {
    return serviceHistory.value.reduce((total, item) => total + item.cost, 0);
});

// Dyno Mode State
const dynoActive = ref(false);
const dynoData = ref({
    currentHP: 0,
    currentTorque: 0,
    peakHP: 0,
    peakTorque: 0,
    rpm: 0
});
const dynoResults = ref([]);


// Watch Tab for Streaming
watch(currentTab, (newTab) => {
    if (mp) {
        if (newTab === 'live') {
            mp.trigger('mechanic:startLiveStream', 'live');
        } else if (newTab === 'perf') {
            mp.trigger('mechanic:startLiveStream', 'perf');
        } else if (newTab === 'trip') {
            mp.trigger('mechanic:startLiveStream', 'trip');
            mp.trigger('mechanic:startTripTracking', 'tripA');
        } else if (newTab === 'dyno') {
            mp.trigger('mechanic:startLiveStream', 'dyno');
        } else {
            mp.trigger('mechanic:stopLiveStream');
            mp.trigger('mechanic:stopTripTracking');
        }
    }
});

function updateLiveData(json) {
    const data = JSON.parse(json);
    liveData.value = data;

    // Update trip data if present
    if (data.tripData) {
        tripData.value = data.tripData;
    }

    // Keep a small log history for "debug" look
    debugLogs.value.unshift(`[${new Date().toLocaleTimeString()}] RPM:${data.rpm} SPD:${data.speed}`);
    if (debugLogs.value.length > 10) debugLogs.value.pop();
}

function startPerfTest() {
    if (mp) mp.trigger('mechanic:startPerfTest');
}

function resetTrip(tripName) {
    if (mp) mp.trigger('mechanic:resetTrip', tripName);
}

function formatTime(seconds) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function startDyno() {
    dynoActive.value = true;
    dynoData.value = { currentHP: 0, currentTorque: 0, peakHP: 0, peakTorque: 0, rpm: 0 };
    if (mp) mp.trigger('mechanic:startDyno');
}

function stopDyno() {
    dynoActive.value = false;
    if (mp) mp.trigger('mechanic:stopDyno');
}

function dynoUpdate(json) {
    const data = JSON.parse(json);
    dynoData.value = data;
}

function crashDetected(json) {
    const data = JSON.parse(json);
    // Could show a notification or visual feedback
    console.log('[Crash Detected]', data);
}



// ECU Mapping State
const ecuMaps = ref([
    { id: 'torque', name: 'Torque Map', unit: 'Nm', points: [{ x: 0, y: 20 }, { x: 20, y: 45 }, { x: 50, y: 85 }, { x: 80, y: 70 }, { x: 100, y: 40 }] },
    { id: 'boost', name: 'Boost Profile', unit: 'BAR', points: [{ x: 0, y: 5 }, { x: 30, y: 40 }, { x: 60, y: 70 }, { x: 80, y: 60 }, { x: 100, y: 45 }] },
    { id: 'ebrake', name: 'Brake Torque', unit: 'BAR', points: [{ x: 0, y: 25 }, { x: 50, y: 75 }, { x: 100, y: 90 }] },
]);

const activeMap = ref('torque');
const draggingPoint = ref(null);

function resetMaps() {
    ecuMaps.value = [
        { id: 'torque', name: 'Torque Map', unit: 'Nm', points: [{ x: 0, y: 20 }, { x: 20, y: 45 }, { x: 50, y: 85 }, { x: 80, y: 70 }, { x: 100, y: 40 }] },
        { id: 'boost', name: 'Boost Profile', unit: 'BAR', points: [{ x: 0, y: 5 }, { x: 30, y: 40 }, { x: 60, y: 70 }, { x: 80, y: 60 }, { x: 100, y: 45 }] },
        { id: 'ebrake', name: 'Brake Torque', unit: 'BAR', points: [{ x: 0, y: 25 }, { x: 50, y: 75 }, { x: 100, y: 90 }] },
    ];
}

// Graph Logic
function getCurrentPoints() {
    return ecuMaps.value.find(m => m.id === activeMap.value)?.points || [];
}

function generateCurvePath(mapId) {
    const map = ecuMaps.value.find(m => m.id === mapId);
    if (!map) return '';

    const pts = map.points;
    if (pts.length < 2) return '';

    let path = `M ${pts[0].x * 8} 400 `;
    path += `L ${pts[0].x * 8} ${400 - (pts[0].y * 4)} `;

    for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const xc = (p0.x * 8 + p1.x * 8) / 2;
        const yc = (400 - (p0.y * 4) + 400 - (p1.y * 4)) / 2;
        path += `Q ${p0.x * 8} ${400 - (p0.y * 4)} ${xc} ${yc} `;
    }

    const last = pts[pts.length - 1];
    path += `L ${last.x * 8} ${400 - (last.y * 4)} `;
    path += `L ${last.x * 8} 400 Z`;

    return path;
}

function calculatePeak(mapId) {
    const map = ecuMaps.value.find(m => m.id === mapId);
    if (!map) return 0;
    return Math.max(...map.points.map(p => p.y)).toFixed(0);
}

function calculateArea(mapId) {
    const map = ecuMaps.value.find(m => m.id === mapId);
    if (!map) return 0;
    let area = 0;
    for (let i = 0; i < map.points.length - 1; i++) {
        const p0 = map.points[i];
        const p1 = map.points[i + 1];
        area += ((p0.y + p1.y) / 2) * (p1.x - p0.x);
    }
    return (area / 100).toFixed(2);
}

function startDragging(event, idx) {
    event.preventDefault();
    draggingPoint.value = idx;
}

function handleMapDrag(event) {
    if (draggingPoint.value === null) return;

    // Get the SVG element with viewBox
    const svg = event.currentTarget.querySelector('svg[viewBox]');
    if (!svg) return;

    const rect = svg.getBoundingClientRect();

    // Convert mouse position to SVG coordinates (0-800, 0-400)
    const svgX = ((event.clientX - rect.left) / rect.width) * 800;
    const svgY = ((event.clientY - rect.top) / rect.height) * 400;

    // Convert to our 0-100 range
    let x = svgX / 8;
    let y = (400 - svgY) / 4;

    const points = getCurrentPoints();
    if (!points[draggingPoint.value]) return;

    const point = points[draggingPoint.value];

    // Constrain X (within neighbors)
    const minX = draggingPoint.value === 0 ? 0 : points[draggingPoint.value - 1].x + 1;
    const maxX = draggingPoint.value === points.length - 1 ? 100 : points[draggingPoint.value + 1].x - 1;

    point.x = Math.max(minX, Math.min(maxX, x));
    point.y = Math.max(0, Math.min(100, y));
}

function stopDragging() {
    draggingPoint.value = null;
}

function flashEcu() {
    const torquePeak = parseFloat(calculatePeak('torque'));
    const boostPeak = parseFloat(calculatePeak('boost'));
    const brakeArea = parseFloat(calculateArea('ebrake'));

    const params = {
        fInitialDriveForce: (0.1 + (torquePeak / 100) * 5).toFixed(3),
        fInitialDriveMaxFlatVel: (120 + (boostPeak / 100) * 280).toFixed(1),
        fBrakeForce: (0.5 + (brakeArea / 100) * 2.5).toFixed(3)
    };

    if (mp) {
        const rawMaps = JSON.parse(JSON.stringify(ecuMaps.value));
        mp.trigger('mechanic:saveCoding', JSON.stringify({
            params,
            maps: rawMaps
        }));
    }
}

// === HEX MEMORY MAPPER LOGIC ===
const memoryGrid = ref([]);
const stockMemory = ref([]);
const showDiff = ref(false);
const selectedByte = ref(null);
const currentPreset = ref('stock');


const presets = ref([
    { id: 'stock', name: 'Stock', desc: 'Factory default' },
    { id: 'sport', name: 'Sport', desc: '+15% power' },
    { id: 'race', name: 'Race', desc: '+30% power' },
    { id: 'eco', name: 'Eco', desc: '-10% fuel' },
    { id: 'custom', name: 'Custom', desc: 'Saved tune' }
]);

const liveParams = ref([
    { id: 'power', name: 'Power Output', change: 0 },   // Maps to fInitialDriveForce
    { id: 'accelCurve', name: 'Acceleration', change: 0 },   // Maps to fDriveInertia (inverse)
    { id: 'maxSpeed', name: 'Speed Limiter', change: 0 }, // Maps to fInitialDriveMaxFlatVel
    { id: 'brake', name: 'Brake Pressure', change: 0 }, // Maps to fBrakeForce
    { id: 'traction', name: 'Traction Ctrl', change: 0 } // Maps to fTractionCurveMax
]);

function initMemory() {
    const grid = [];
    for (let i = 0; i < 8; i++) {
        const address = `0x${(0x1000 + i * 16).toString(16).toUpperCase()}`;
        const bytes = [];
        for (let j = 0; j < 16; j++) {
            bytes.push(Math.floor(Math.random() * 256).toString(16).toUpperCase().padStart(2, '0'));
        }
        grid.push({
            address,
            bytes,
            ascii: bytes.map(b => {
                const val = parseInt(b, 16);
                return (val >= 32 && val <= 126) ? String.fromCharCode(val) : '.';
            }).join('')
        });
    }
    memoryGrid.value = grid;
    stockMemory.value = JSON.parse(JSON.stringify(grid));
    updateLiveParams();
}

const presetMemory = {
    stock: () => {
        liveParams.value.forEach(p => p.change = 0);
        return JSON.parse(JSON.stringify(stockMemory.value));
    },
    eco: (stock) => {
        const mod = JSON.parse(JSON.stringify(stock));
        liveParams.value.find(p => p.id === 'power').change = -10;
        liveParams.value.find(p => p.id === 'accelCurve').change = -10;
        liveParams.value.find(p => p.id === 'maxSpeed').change = -10;
        liveParams.value.find(p => p.id === 'brake').change = -10;
        liveParams.value.find(p => p.id === 'traction').change = -10;
        return mod;
    },
    sport: (stock) => {
        // Set visual hex...
        const mod = JSON.parse(JSON.stringify(stock));
        // Set percentages directly
        liveParams.value.find(p => p.id === 'power').change = 15; // +30%
        liveParams.value.find(p => p.id === 'accelCurve').change = 15;
        liveParams.value.find(p => p.id === 'maxSpeed').change = 15;
        liveParams.value.find(p => p.id === 'brake').change = 15;
        return mod;
    },
    race: (stock) => {
        const mod = JSON.parse(JSON.stringify(stock));
        // MASSIVE performance gains
        liveParams.value.find(p => p.id === 'power').change = 30; // +150% power (2.5x)
        liveParams.value.find(p => p.id === 'accelCurve').change = 30; // +120% acceleration
        liveParams.value.find(p => p.id === 'maxSpeed').change = 30; // +100% top speed (2x)
        liveParams.value.find(p => p.id === 'brake').change = 30; // +80% brakes
        liveParams.value.find(p => p.id === 'traction').change = 30; // +60% traction
        return mod;
    },
    custom: null // Will be set when user saves custom
};

function loadPreset(presetId) {
    currentPreset.value = presetId;

    if (presetId === 'stock') {
        memoryGrid.value = JSON.parse(JSON.stringify(stockMemory.value));
    } else if (presetId === 'custom' && presetMemory.custom) {
        memoryGrid.value = presetMemory.custom(stockMemory.value);
    } else if (presetMemory[presetId]) {
        memoryGrid.value = presetMemory[presetId](stockMemory.value);
    }

    // Only update live params from hex grid for custom preset
    // Other presets set their values directly in the preset functions
    if (presetId === 'custom') {
        updateLiveParams();
    }
}

function saveCustom() {
    currentPreset.value = 'custom';
    // Save both the hex grid AND the actual parameter values
    const customData = {
        memory: JSON.parse(JSON.stringify(memoryGrid.value)),
        params: liveParams.value.map(p => ({ id: p.id, change: p.change }))
    };
    presetMemory.custom = (stock) => {
        const mod = JSON.parse(JSON.stringify(customData.memory));
        // Restore the saved parameter values
        customData.params.forEach(saved => {
            const param = liveParams.value.find(p => p.id === saved.id);
            if (param) param.change = saved.change;
        });
        return mod;
    };
}

function resetMemory() {
    loadPreset('stock');
}

function validateHex(event, rowIdx, byteIdx) {
    let value = event.target.value.toUpperCase().replace(/[^0-9A-F]/g, '');
    if (value.length > 2) value = value.slice(0, 2);
    if (value.length === 1) value = '0' + value;
    if (value.length === 0) value = '00';

    memoryGrid.value[rowIdx].bytes[byteIdx] = value;

    const bytes = memoryGrid.value[rowIdx].bytes;
    memoryGrid.value[rowIdx].ascii = bytes.map(b => {
        const val = parseInt(b, 16);
        return (val >= 32 && val <= 126) ? String.fromCharCode(val) : '.';
    }).join('');

    updateLiveParams();
}

function selectByte(rowIdx, byteIdx) {
    selectedByte.value = { row: rowIdx, byte: byteIdx };
}

function getByteColor(rowIdx, byteIdx) {
    if (rowIdx <= 1) return 'text-red-400';
    if (rowIdx <= 3) return 'text-blue-400';
    if (rowIdx <= 5) return 'text-yellow-400';
    return 'text-green-400';
}

function isChanged(rowIdx, byteIdx) {
    return memoryGrid.value[rowIdx].bytes[byteIdx] !== stockMemory.value[rowIdx].bytes[byteIdx];
}

function updateLiveParams() {
    if (!stockMemory.value.length) return;

    // 1. Calculate a "Difference Score" from the hex grid
    // This is purely gamified logic: More hex changes = higher percentage
    let powerScore = 0;
    let torqueScore = 0;

    // Rows 0-1: Fuel/Air (affects Power)
    for (let r = 0; r < 2; r++) {
        for (let b = 0; b < 16; b++) {
            const stockVal = parseInt(stockMemory.value[r].bytes[b], 16);
            const curVal = parseInt(memoryGrid.value[r].bytes[b], 16);
            powerScore += (curVal - stockVal);
        }
    }

    // Rows 2-3: Boost (affects Speed/Torque)
    for (let r = 2; r < 4; r++) {
        for (let b = 0; b < 16; b++) {
            const stockVal = parseInt(stockMemory.value[r].bytes[b], 16);
            const curVal = parseInt(memoryGrid.value[r].bytes[b], 16);
            torqueScore += (curVal - stockVal);
        }
    }

    // Remove clamping to allow unlimited hex editing
    // Calculate percentage based on hex changes (no limits)
    liveParams.value.find(p => p.id === 'power').change = Math.floor(powerScore / 10);
    liveParams.value.find(p => p.id === 'maxSpeed').change = Math.floor(torqueScore / 15);

    // Derived values for other params
    liveParams.value.find(p => p.id === 'accelCurve').change = Math.floor(liveParams.value.find(p => p.id === 'power').change * 1.2);
    liveParams.value.find(p => p.id === 'brake').change = Math.floor(liveParams.value.find(p => p.id === 'power').change * 0.8);
    liveParams.value.find(p => p.id === 'traction').change = Math.floor(liveParams.value.find(p => p.id === 'maxSpeed').change * 0.7);
}

const checksum = computed(() => {
    let sum = 0;
    memoryGrid.value.forEach(row => {
        row.bytes.forEach(byte => {
            sum += parseInt(byte, 16);
        });
    });
    return (sum & 0xFFFF).toString(16).toUpperCase().padStart(4, '0');
});

const changedBytesCount = computed(() => {
    let count = 0;
    if (!stockMemory.value || stockMemory.value.length === 0) return 0;

    memoryGrid.value.forEach((row, rowIdx) => {
        if (!stockMemory.value[rowIdx]) return;
        row.bytes.forEach((byte, byteIdx) => {
            if (byte !== stockMemory.value[rowIdx].bytes[byteIdx]) {
                count++;
            }
        });
    });
    return count;
});

function flashMemory() {
    console.log('[Main.vue] flashMemory called');
    // 1. Gather the percentage modifiers calculated from the grid/presets
    const modifiers = {};

    // For stock preset, explicitly set all to 0 to force restoration
    if (currentPreset.value === 'stock') {
        modifiers.power = 0;
        modifiers.accelCurve = 0;
        modifiers.maxSpeed = 0;
        modifiers.brake = 0;
        modifiers.traction = 0;
    } else {
        // For other presets, only include non-zero values
        liveParams.value.forEach(param => {
            if (param.change !== 0) {
                modifiers[param.id] = param.change;
            }
        });
    }

    console.log('[Main.vue] Modifiers to flash:', JSON.stringify(modifiers));

    const payload = {
        preset: currentPreset.value,
        modifiers: modifiers,
        // Optional: Save the hex grid visually so it looks the same when reopened
        memoryVisual: memoryGrid.value
    };

    if (mp) {
        console.log('[Main.vue] Triggering mechanic:flashEcu');
        mp.trigger('mechanic:flashEcu', JSON.stringify(payload));
    } else {
        console.error('[Main.vue] mp is undefined');
    }
}

function formatPrice(value) {
    if (value >= 1000) {
        return (value / 1000).toFixed(0) + 'K';
    }
    return value;
}

function installMod(mod) {
    if (mod.alreadyInstalled) return;
    if (mp) {
        mp.trigger('mechanic:install', mod.id);
    }
}

function close() {
    visible.value = false;
    if (mp) {
        mp.trigger('mechanic:close');
    }
}

function fixError(code) {
    if (mp) mp.trigger('mechanic:fixError', code);
}

function performMaintenance(id) {
    if (mp) mp.trigger('mechanic:maintain', id);
}

const setData = (data) => {
    // If data comes as string, parse it
    if (typeof data === 'string') {
        try {
            data = JSON.parse(data);
        } catch (e) {
            console.error("Failed to parse data:", e);
            return;
        }
    }

    // Assign vehicle info (It seems the server sends the vehicle object directly as the root)
    // We try to be robust: if data.vehicle exists, use it, otherwise assume data IS the vehicle info
    if (data.vehicle) {
        vehicleInfo.value = data.vehicle;
    } else {
        vehicleInfo.value = data;
    }

    // Mods (if sent)
    if (data.mods) {
        modifications.value = data.mods;
    }

    // Extract unlock modules
    if (data.unlockedModules) {
        unlockedModules.value = data.unlockedModules;
    }

    if (data.activeErrors) activeErrors.value = data.activeErrors;
    if (data.errorLibrary) errorLibrary.value = data.errorLibrary;
    if (data.maintenanceLibrary) maintenanceLibrary.value = data.maintenanceLibrary;
    if (data.serviceHistory) serviceHistory.value = data.serviceHistory;

    if (data.itemId) {
        itemId.value = data.itemId;
    } else if (vehicleInfo.value && vehicleInfo.value.itemId) {
        itemId.value = vehicleInfo.value.itemId;
    }

    // Tuning State
    // Check either root or inside vehicleInfo
    const tuning = data.currentTuning || (vehicleInfo.value && vehicleInfo.value.currentTuning);

    // Ensure we have base memory initialized if we are going to show it
    if (stockMemory.value.length === 0) {
        initMemory();
    }

    if (tuning && tuning.preset) {
        currentPreset.value = tuning.preset;
        if (tuning.preset === 'custom' && tuning.memoryVisual) {
            memoryGrid.value = tuning.memoryVisual;
            presetMemory.custom = () => tuning.memoryVisual;
            updateLiveParams();
        } else {
            loadPreset(tuning.preset);
        }
    } else {
        loadPreset('stock');
    }

    // Load crash history and dyno results
    if (data.crashHistory) {
        crashHistory.value = data.crashHistory;
    }
    if (data.dynoResults) {
        dynoResults.value = data.dynoResults;
    }

    visible.value = true;
};

// Clean up on close (ensure stream stops)
const originalClose = close; // If defined locally inside script... actually we defined function close() above.
// We should modify close() instead but it's defined in the template scope.

function updateEngineData(engineDataJson) {
    try {
        const engineData = JSON.parse(engineDataJson);
        if (vehicleInfo.value) {
            vehicleInfo.value.engine = engineData;
        }
        activeErrors.value = engineData.errors || [];
        console.log('[Mecanici] Engine data updated in real-time.');
    } catch (e) {
        console.error('Failed to parse and update engine data:', e);
    }
}

// Add listener
if (mp) {
    mp.events.add('mechanic:setData', setData);
    mp.events.add('mechanic:updateLiveData', updateLiveData);
    mp.events.add('mechanic:dynoUpdate', dynoUpdate);
    mp.events.add('mechanic:crashDetected', crashDetected);
    mp.events.add('mechanic:modulePurchased', (moduleId) => {
        if (!unlockedModules.value.includes(moduleId)) {
            unlockedModules.value.push(moduleId);
        }
    });
    mp.events.add('mechanic:updateEngineData', updateEngineData);
}



function purchaseModule(moduleId, price) {
    if (mp && itemId.value) {
        mp.trigger('mechanic:purchaseModule', moduleId, price, itemId.value);
    }
}
</script>
