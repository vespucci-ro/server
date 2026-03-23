<template>
    <Transition enter-active-class="transition-opacity duration-300 ease-out" enter-from-class="opacity-0"
        enter-to-class="opacity-100" leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100" leave-to-class="opacity-0">
        <div class="fixed inset-0 w-full h-full z-[99999] bg-zinc-950/80 flex items-center justify-center select-none"
            @click.self="closeShop">

            <!-- Main Container -->
            <div class="relative w-[75vw] h-[80vh] bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden">
                <!-- Header -->
                <div
                    class="w-full min-h-fit relative overflow-hidden bg-[#ff3251] px-6 py-1 flex flex-row items-center justify-between">
                    <div class="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
                    <div class="z-[2] flex flex-row items-center gap-3">
                        <i class="fas fa-car text-white text-2xl"></i>
                        <div class="flex flex-col">
                            <span class="text-white font-montserrat font-bold text-xl">{{ shopName.toUpperCase()
                                }}</span>
                            <span class="text-white/80 font-montserrat font-light text-sm">Vehicle Catalog</span>
                        </div>
                    </div>
                    <button @click="closeShop"
                        class="z-[2] text-white hover:text-white/70 transition-colors text-xl w-8 h-8 flex items-center justify-center">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="flex flex-row flex-1 overflow-hidden" v-if="currentView === 'catalog'">
                    <!-- Sidebar Filters -->
                    <div class="w-[300px] bg-zinc-800/50 border-r border-zinc-700/50 flex flex-col pt-4">
                        <div class="flex-1 overflow-y-auto px-4 flex flex-col gap-4">
                            <!-- Search -->
                            <div class="relative">
                                <input type="text" v-model="filters.search" placeholder="Search vehicles..."
                                    class="w-full bg-zinc-800 text-white rounded-md px-4 py-2 pl-10 outline-none font-montserrat text-sm placeholder:text-white/30 focus:ring-2 focus:ring-[#ff3251]/50 transition-all">
                                <i
                                    class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm"></i>
                            </div>

                            <!-- Category Select -->
                            <div class="relative custom-select" @click="toggleCategoryDropdown">
                                <div
                                    class="w-full bg-zinc-800 text-white rounded-md px-4 py-2 flex items-center justify-between cursor-pointer border border-transparent hover:border-[#ff3251]/50 transition-colors">
                                    <div class="flex items-center gap-2 font-montserrat text-sm w-full">
                                        <i class="fas fa-list text-[#ff3251]"></i>
                                        <span class="flex-1 truncate">{{ filters.category || 'All Categories' }}</span>
                                    </div>
                                    <i class="fas fa-chevron-down text-white/50 text-xs transition-transform duration-200"
                                        :class="{ 'rotate-180': showCategoryDropdown }"></i>
                                </div>
                                <Transition enter-active-class="transition duration-100 ease-out"
                                    enter-from-class="transform scale-95 opacity-0"
                                    enter-to-class="transform scale-100 opacity-100"
                                    leave-active-class="transition duration-75 ease-in"
                                    leave-from-class="transform scale-100 opacity-100"
                                    leave-to-class="transform scale-95 opacity-0">
                                    <div v-if="showCategoryDropdown"
                                        class="absolute left-0 right-0 top-full mt-1 bg-zinc-800 border border-zinc-700 rounded-md shadow-xl z-50 max-h-48 overflow-y-auto">
                                        <div class="px-4 py-2 hover:bg-zinc-700 text-white font-montserrat text-sm cursor-pointer"
                                            @click.stop="selectCategory('')">All Categories</div>
                                        <div v-for="cat in shopCategories" :key="cat"
                                            class="px-4 py-2 hover:bg-zinc-700 text-white font-montserrat text-sm cursor-pointer"
                                            @click.stop="selectCategory(cat)">{{ cat }}</div>
                                    </div>
                                </Transition>
                            </div>

                            <!-- Sliders -->
                            <div class="flex flex-col gap-1">
                                <div class="flex justify-between items-center text-xs font-montserrat">
                                    <span class="text-white/50">Price</span>
                                    <span class="text-white font-medium">{{ formatMoney(filters.priceMax) }}</span>
                                </div>
                                <input type="range" v-model.number="filters.priceMax" min="0" max="10000000"
                                    step="10000"
                                    class="custom-range w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer" />
                            </div>

                            <div class="flex flex-col gap-1">
                                <div class="flex justify-between items-center text-xs font-montserrat">
                                    <span class="text-white/50">Top Speed</span>
                                    <span class="text-white font-medium">{{ filters.speedMax }} mph</span>
                                </div>
                                <input type="range" v-model.number="filters.speedMax" min="60" max="200" step="5"
                                    class="custom-range w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer" />
                            </div>

                            <div class="flex flex-col gap-1">
                                <div class="flex justify-between items-center text-xs font-montserrat">
                                    <span class="text-white/50">Seats</span>
                                    <span class="text-white font-medium">{{ filters.seatsMax }}</span>
                                </div>
                                <input type="range" v-model.number="filters.seatsMax" min="2" max="6" step="1"
                                    class="custom-range w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer" />
                            </div>

                            <!-- Sort -->
                            <div class="flex justify-between items-center text-sm font-montserrat text-white/80 cursor-pointer hover:text-white mt-2 mb-2"
                                @click="isAscending = !isAscending">
                                <span>Sort: Price {{ isAscending ? '↑' : '↓' }}</span>
                                <div class="w-4 h-4 rounded-sm border flex items-center justify-center transition-colors"
                                    :class="!isAscending ? 'border-[#ff3251] bg-[#ff3251]' : 'border-zinc-500 bg-transparent'">
                                    <i v-if="!isAscending" class="fas fa-check text-[10px] text-white"></i>
                                </div>
                            </div>

                        </div>

                        <!-- Reset Filters Button -->
                        <div class="px-4 mb-3">
                            <button @click="resetFilters"
                                class="w-full py-2 border border-zinc-600/50 hover:border-zinc-400 hover:bg-zinc-800 rounded-md text-white font-montserrat text-sm transition-all shadow-sm">Reset
                                Filters</button>
                        </div>

                        <!-- Wallet & Admin -->
                        <div class="p-4 border-t border-zinc-700/50 flex flex-col gap-3">
                            <div class="flex flex-col gap-2 text-sm font-montserrat">
                                <div
                                    class="flex justify-between bg-zinc-900/50 rounded-md p-2 border border-zinc-700/50">
                                    <span class="text-white/50 flex items-center gap-2"><i class="fas fa-wallet"></i>
                                        Cash</span>
                                    <span class="text-green-400 font-semibold">{{ formatMoney(playerMoney.cash)
                                        }}</span>
                                </div>
                                <div
                                    class="flex justify-between bg-zinc-900/50 rounded-md p-2 border border-zinc-700/50">
                                    <span class="text-white/50 flex items-center gap-2"><i
                                            class="fas fa-credit-card"></i> Bank</span>
                                    <span class="text-green-400 font-semibold">{{ formatMoney(playerMoney.bank)
                                        }}</span>
                                </div>
                            </div>
                            <button v-if="showAdmin" @click="openAdminPanel"
                                class="w-full py-2 bg-[#1e40af] hover:bg-[#1e40af]/80 border border-blue-500/50 hover:border-blue-400 text-white rounded-md font-montserrat font-semibold text-sm transition-all shadow-lg shadow-[#1e40af]/20">Admin
                                Panel</button>
                        </div>
                    </div>

                    <!-- Main Content -->
                    <div class="flex-1 p-6 overflow-y-auto bg-zinc-900/50 custom-scrollbar">
                        <div v-if="filteredVehicles.length === 0"
                            class="h-full flex flex-col items-center justify-center">
                            <i class="fas fa-car-side text-white/5 text-7xl mb-4"></i>
                            <p class="text-white/40 font-montserrat text-lg">No vehicles found matching your criteria.
                            </p>
                        </div>

                        <div v-else class="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-6">
                            <!-- Vehicle Card -->
                            <div v-for="vehicle in filteredVehicles" :key="vehicle.model"
                                class="bg-zinc-800/40 border border-zinc-700/50 hover:border-[#ff3251]/50 rounded-xl overflow-hidden flex flex-col transition-all duration-300 group shadow-lg hover:shadow-[#ff3251]/10">
                                <div class="h-44 bg-zinc-900 relative">
                                    <div class="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                                        :style="vehicle.image || vehicle.model ? { backgroundImage: `url(${vehicle.image || '/assets/pozemasini/' + vehicle.model + '.webp'})` } : {}">
                                    </div>
                                    <div
                                        class="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/20 to-transparent">
                                    </div>
                                    <span
                                        class="absolute top-3 right-3 px-2 py-1 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase rounded-md font-montserrat tracking-wider border border-white/10">{{
                                            vehicle.category }}</span>
                                </div>

                                <div
                                    class="p-5 flex flex-col gap-4 z-10 bg-zinc-800/40 -mt-6 pt-6 relative border-t border-zinc-700/30">
                                    <div class="flex justify-between items-start">
                                        <div class="flex flex-col">
                                            <h4 class="text-white font-montserrat font-bold text-lg leading-tight">{{
                                                vehicle.name }}</h4>
                                            <span class="text-xs font-montserrat mt-1"
                                                :class="vehicle.stock !== undefined && vehicle.stock <= 0 ? 'text-red-400' : 'text-zinc-400'">{{
                                                    vehicle.stock !== undefined ? (vehicle.stock > 0 ? `In Stock:
                                                ${vehicle.stock}` : 'Out of Stock') : 'In Stock: 20' }}</span>
                                        </div>
                                        <span class="text-green-400 font-montserrat font-bold text-lg leading-none">{{
                                            formatMoney(vehicle.price) }}</span>
                                    </div>

                                    <div class="flex gap-3">
                                        <div
                                            class="flex-1 bg-zinc-900/60 rounded-lg p-2.5 border border-zinc-700/30 flex items-center gap-3">
                                            <div
                                                class="w-8 h-8 rounded-full bg-[#ff3251]/10 flex items-center justify-center">
                                                <i class="fas fa-tachometer-alt text-[#ff3251] text-sm"></i>
                                            </div>
                                            <div class="flex flex-col gap-0.5">
                                                <span
                                                    class="text-white/40 text-[10px] uppercase font-montserrat font-semibold tracking-wider">Speed</span>
                                                <span
                                                    class="text-white text-sm font-bold font-montserrat leading-none">{{
                                                        vehicle.speed || 100 }} mph</span>
                                            </div>
                                        </div>
                                        <div
                                            class="flex-1 bg-zinc-900/60 rounded-lg p-2.5 border border-zinc-700/30 flex items-center gap-3">
                                            <div
                                                class="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                                                <i class="fas fa-users text-blue-400 text-sm"></i>
                                            </div>
                                            <div class="flex flex-col gap-0.5">
                                                <span
                                                    class="text-white/40 text-[10px] uppercase font-montserrat font-semibold tracking-wider">Seats</span>
                                                <span
                                                    class="text-white text-sm font-bold font-montserrat leading-none">{{
                                                        vehicle.seats || 2 }}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="flex gap-3 mt-1">
                                        <button @click="handleTestDrive(vehicle)"
                                            class="flex-1 py-2.5 border border-zinc-600 hover:border-zinc-400 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg font-montserrat text-sm font-semibold transition-all shadow-sm">Test
                                            Drive</button>
                                        <button @click="handleBuy(vehicle)"
                                            :disabled="vehicle.stock !== undefined && vehicle.stock <= 0"
                                            class="flex-1 py-2.5 bg-[#ff3251] hover:bg-[#ff3251]/90 text-white rounded-lg font-montserrat text-sm font-bold transition-all shadow-lg shadow-[#ff3251]/20 disabled:opacity-50 disabled:cursor-not-allowed">Buy</button>
                                    </div>
                                    <div v-if="showAdmin" class="flex gap-3 mt-1">
                                        <button @click="handleEdit(vehicle)"
                                            class="flex-1 py-2 border border-blue-500/30 hover:border-blue-500/60 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg font-montserrat text-sm font-semibold transition-all">Edit</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Admin View -->
                <div v-else-if="currentView === 'admin'" class="flex flex-col flex-1 overflow-hidden bg-zinc-900/50">
                    <div
                        class="w-full bg-zinc-800/80 border-b border-zinc-700/50 px-6 py-4 flex items-center justify-between">
                        <div class="flex items-center gap-4">
                            <button @click="currentView = 'catalog'"
                                class="w-8 h-8 rounded-full bg-zinc-700/50 hover:bg-zinc-600 border border-zinc-600/50 flex items-center justify-center text-white transition-all">
                                <i class="fas fa-arrow-left text-sm"></i>
                            </button>
                            <h2 class="text-white font-montserrat font-bold text-xl">{{ editingVehicle ? 'Edit Vehicle'
                                : 'Add Vehicle' }}</h2>
                        </div>
                    </div>
                    <div class="flex-1 overflow-y-auto px-6 py-8 flex flex-col items-center custom-scrollbar">
                        <div class="w-full max-w-2xl bg-zinc-800/40 border border-zinc-700/50 rounded-xl p-6 shadow-xl">
                            <div class="grid grid-cols-2 gap-5">
                                <div class="col-span-2">
                                    <label
                                        class="block text-white/50 font-montserrat text-[11px] font-bold uppercase tracking-wider mb-1.5 flex gap-2 items-center"><i
                                            class="fas fa-tag"></i> Model (Spawn Name)</label>
                                    <input type="text" v-model="adminForm.model" :disabled="editingVehicle !== null"
                                        class="w-full bg-zinc-900/80 border border-zinc-700 rounded-lg px-4 py-2.5 text-white font-montserrat text-sm focus:border-[#ff3251]/50 outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                </div>
                                <div class="col-span-1">
                                    <label
                                        class="block text-white/50 font-montserrat text-[11px] font-bold uppercase tracking-wider mb-1.5">Display
                                        Name</label>
                                    <input type="text" v-model="adminForm.name"
                                        class="w-full bg-zinc-900/80 border border-zinc-700 rounded-lg px-4 py-2.5 text-white font-montserrat text-sm focus:border-[#ff3251]/50 outline-none transition-colors">
                                </div>
                                <div class="col-span-1">
                                    <label
                                        class="block text-white/50 font-montserrat text-[11px] font-bold uppercase tracking-wider mb-1.5">Category</label>
                                    <input type="text" v-model="adminForm.category"
                                        class="w-full bg-zinc-900/80 border border-zinc-700 rounded-lg px-4 py-2.5 text-white font-montserrat text-sm focus:border-[#ff3251]/50 outline-none transition-colors">
                                </div>
                                <div class="col-span-1">
                                    <label
                                        class="block text-white/50 font-montserrat text-[11px] font-bold uppercase tracking-wider mb-1.5 flex gap-2 items-center"><i
                                            class="fas fa-dollar-sign"></i> Price</label>
                                    <input type="number" v-model.number="adminForm.price"
                                        class="w-full bg-zinc-900/80 border border-zinc-700 rounded-lg px-4 py-2.5 text-white font-montserrat text-sm focus:border-[#ff3251]/50 outline-none transition-colors">
                                </div>
                                <div class="col-span-1">
                                    <label
                                        class="block text-white/50 font-montserrat text-[11px] font-bold uppercase tracking-wider mb-1.5 flex gap-2 items-center"><i
                                            class="fas fa-tachometer-alt"></i> Speed</label>
                                    <input type="number" v-model.number="adminForm.speed"
                                        class="w-full bg-zinc-900/80 border border-zinc-700 rounded-lg px-4 py-2.5 text-white font-montserrat text-sm focus:border-[#ff3251]/50 outline-none transition-colors">
                                </div>
                                <div class="col-span-1">
                                    <label
                                        class="block text-white/50 font-montserrat text-[11px] font-bold uppercase tracking-wider mb-1.5 flex gap-2 items-center"><i
                                            class="fas fa-users"></i> Seats</label>
                                    <input type="number" v-model.number="adminForm.seats"
                                        class="w-full bg-zinc-900/80 border border-zinc-700 rounded-lg px-4 py-2.5 text-white font-montserrat text-sm focus:border-[#ff3251]/50 outline-none transition-colors">
                                </div>
                                <div class="col-span-1">
                                    <label
                                        class="block text-white/50 font-montserrat text-[11px] font-bold uppercase tracking-wider mb-1.5 flex gap-2 items-center"><i
                                            class="fas fa-box-open"></i> Trunk Size</label>
                                    <input type="number" v-model.number="adminForm.trunk"
                                        class="w-full bg-zinc-900/80 border border-zinc-700 rounded-lg px-4 py-2.5 text-white font-montserrat text-sm focus:border-[#ff3251]/50 outline-none transition-colors">
                                </div>
                                <div class="col-span-1">
                                    <label
                                        class="block text-white/50 font-montserrat text-[11px] font-bold uppercase tracking-wider mb-1.5 flex gap-2 items-center"><i
                                            class="fas fa-boxes"></i> Stock</label>
                                    <input type="number" v-model.number="adminForm.stock"
                                        class="w-full bg-zinc-900/80 border border-zinc-700 rounded-lg px-4 py-2.5 text-white font-montserrat text-sm focus:border-[#ff3251]/50 outline-none transition-colors">
                                </div>
                                <div class="col-span-1">
                                    <label
                                        class="block text-white/50 font-montserrat text-[11px] font-bold uppercase tracking-wider mb-1.5">Type</label>
                                    <input type="text" v-model="adminForm.type" placeholder="car, bike, boat"
                                        class="w-full bg-zinc-900/80 border border-zinc-700 rounded-lg px-4 py-2.5 text-white font-montserrat text-sm focus:border-[#ff3251]/50 outline-none transition-colors">
                                </div>
                                <div class="col-span-2">
                                    <label
                                        class="block text-white/50 font-montserrat text-[11px] font-bold uppercase tracking-wider mb-1.5 flex gap-2 items-center"><i
                                            class="fas fa-image"></i> Image URL (optional)</label>
                                    <input type="text" v-model="adminForm.image"
                                        placeholder="/assets/pozemasini/model.png or full URL"
                                        class="w-full bg-zinc-900/80 border border-zinc-700 rounded-lg px-4 py-2.5 text-white font-montserrat text-sm focus:border-[#ff3251]/50 outline-none transition-colors">
                                    <p class="text-white/30 font-montserrat text-[10px] mt-1.5 italic">Leave empty to
                                        use default: /assets/pozemasini/{{ adminForm.model }}.png</p>
                                </div>
                            </div>

                            <div class="mt-8 pt-5 border-t border-zinc-700/50 flex justify-end gap-3">
                                <button @click="currentView = 'catalog'"
                                    class="px-6 py-2.5 border border-zinc-600 hover:border-zinc-500 hover:bg-zinc-700 text-white rounded-lg font-montserrat text-sm font-semibold transition-all">Cancel</button>
                                <button v-if="editingVehicle" @click="deleteVehicle"
                                    class="px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-lg font-montserrat text-sm font-bold transition-all shadow-lg shadow-red-500/20">Delete</button>
                                <button @click="saveVehicle"
                                    class="px-8 py-2.5 bg-[#ff3251] hover:bg-[#ff3251]/90 text-white rounded-lg font-montserrat text-sm font-bold transition-all shadow-lg shadow-[#ff3251]/20">{{
                                        editingVehicle ? 'Update' : 'Add Vehicle' }}</button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Purchase View -->
                <div v-else-if="currentView === 'purchase'" class="flex flex-col flex-1 overflow-hidden bg-zinc-900/50">
                    <div
                        class="w-full bg-zinc-800/80 border-b border-zinc-700/50 px-6 py-4 flex items-center justify-between">
                        <div class="flex items-center gap-4">
                            <button @click="currentView = 'catalog'"
                                class="w-8 h-8 rounded-full bg-zinc-700/50 hover:bg-zinc-600 border border-zinc-600/50 flex items-center justify-center text-white transition-all">
                                <i class="fas fa-arrow-left text-sm"></i>
                            </button>
                            <h2 class="text-white font-montserrat font-bold text-xl">Confirm Purchase</h2>
                        </div>
                    </div>
                    <div class="flex-1 overflow-y-auto px-6 py-8 flex items-center justify-center custom-scrollbar">
                        <div
                            class="w-full max-w-lg bg-zinc-800/60 border border-zinc-700/50 rounded-xl overflow-hidden flex flex-col shadow-2xl">
                            <div class="h-56 relative bg-zinc-900">
                                <div class="absolute inset-0 bg-cover bg-center"
                                    :style="selectedVehicle.image || selectedVehicle.model ? { backgroundImage: `url(${selectedVehicle.image || '/assets/pozemasini/' + selectedVehicle.model + '.webp'})` } : {}">
                                </div>
                                <div
                                    class="absolute inset-0 bg-gradient-to-t from-zinc-800 via-transparent to-transparent">
                                </div>
                                <div class="absolute bottom-5 left-6 right-6 flex justify-between items-end">
                                    <h3 class="text-white font-montserrat font-extrabold text-3xl drop-shadow-lg">{{
                                        selectedVehicle.name }}</h3>
                                    <span
                                        class="inline-block px-3 py-1.5 bg-[#ff3251] text-white text-sm font-bold rounded shadow-lg">{{
                                            formatMoney(selectedVehicle.price) }}</span>
                                </div>
                            </div>

                            <div class="p-8 flex flex-col gap-6 relative">
                                <!-- Warning Ribbon if not enough money -->
                                <div v-if="(currentPaymentMethod === 'cash' && playerMoney.cash < selectedVehicle.price) || (currentPaymentMethod === 'bank' && playerMoney.bank < selectedVehicle.price)"
                                    class="absolute top-0 left-0 right-0 py-2 bg-red-500 flex items-center justify-center gap-2">
                                    <i class="fas fa-exclamation-triangle text-white text-sm"></i>
                                    <span
                                        class="text-white font-montserrat font-bold text-xs uppercase tracking-wider">Insufficient
                                        Funds</span>
                                </div>

                                <div
                                    :class="{ 'mt-4': (currentPaymentMethod === 'cash' && playerMoney.cash < selectedVehicle.price) || (currentPaymentMethod === 'bank' && playerMoney.bank < selectedVehicle.price) }">
                                    <p
                                        class="text-white/60 font-montserrat text-sm font-semibold uppercase tracking-wider mb-4 text-center">
                                        Select Payment Method</p>
                                    <div class="grid grid-cols-2 gap-4">
                                        <button @click="currentPaymentMethod = 'cash'"
                                            class="group relative p-4 border rounded-xl flex flex-col items-center justify-center gap-3 transition-all duration-200"
                                            :class="currentPaymentMethod === 'cash' ? 'border-[#ff3251] bg-[#ff3251]/10' : 'border-zinc-700 bg-zinc-800/80 hover:border-zinc-500 hover:bg-zinc-700'">
                                            <div class="w-12 h-12 rounded-full flex items-center justify-center transition-colors border"
                                                :class="currentPaymentMethod === 'cash' ? 'bg-[#ff3251]/20 border-[#ff3251]/30' : 'bg-zinc-700 border-zinc-600 group-hover:bg-zinc-600'">
                                                <i class="fas fa-wallet text-xl"
                                                    :class="currentPaymentMethod === 'cash' ? 'text-[#ff3251]' : 'text-zinc-400 group-hover:text-zinc-300'"></i>
                                            </div>
                                            <div class="flex flex-col items-center text-center">
                                                <span class="text-white font-montserrat font-bold text-base">Cash</span>
                                                <span class="font-montserrat text-sm mt-1"
                                                    :class="playerMoney.cash >= selectedVehicle.price ? 'text-green-400' : 'text-red-400'">{{
                                                        formatMoney(playerMoney.cash) }}</span>
                                            </div>
                                            <div v-if="currentPaymentMethod === 'cash'"
                                                class="absolute -top-3 -right-3 w-7 h-7 bg-[#ff3251] rounded-full flex items-center justify-center border-4 border-zinc-800 text-white shadow-lg">
                                                <i class="fas fa-check text-xs"></i>
                                            </div>
                                        </button>
                                        <button @click="currentPaymentMethod = 'bank'"
                                            class="group relative p-4 border rounded-xl flex flex-col items-center justify-center gap-3 transition-all duration-200"
                                            :class="currentPaymentMethod === 'bank' ? 'border-[#ff3251] bg-[#ff3251]/10' : 'border-zinc-700 bg-zinc-800/80 hover:border-zinc-500 hover:bg-zinc-700'">
                                            <div class="w-12 h-12 rounded-full flex items-center justify-center transition-colors border"
                                                :class="currentPaymentMethod === 'bank' ? 'bg-[#ff3251]/20 border-[#ff3251]/30' : 'bg-zinc-700 border-zinc-600 group-hover:bg-zinc-600'">
                                                <i class="fas fa-credit-card text-xl"
                                                    :class="currentPaymentMethod === 'bank' ? 'text-[#ff3251]' : 'text-zinc-400 group-hover:text-zinc-300'"></i>
                                            </div>
                                            <div class="flex flex-col items-center text-center">
                                                <span class="text-white font-montserrat font-bold text-base">Bank
                                                    Card</span>
                                                <span class="font-montserrat text-sm mt-1"
                                                    :class="playerMoney.bank >= selectedVehicle.price ? 'text-green-400' : 'text-red-400'">{{
                                                        formatMoney(playerMoney.bank) }}</span>
                                            </div>
                                            <div v-if="currentPaymentMethod === 'bank'"
                                                class="absolute -top-3 -right-3 w-7 h-7 bg-[#ff3251] rounded-full flex items-center justify-center border-4 border-zinc-800 text-white shadow-lg">
                                                <i class="fas fa-check text-xs"></i>
                                            </div>
                                        </button>
                                    </div>
                                </div>

                                <div class="flex gap-4 pt-6 mt-2 border-t border-zinc-700/50">
                                    <button @click="cancelPurchase"
                                        class="px-6 py-3.5 border border-zinc-600 hover:border-zinc-500 hover:bg-zinc-700 text-white rounded-lg font-montserrat text-sm font-semibold transition-all">Cancel</button>
                                    <button @click="confirmPurchase(currentPaymentMethod)"
                                        class="flex-1 py-3.5 bg-[#ff3251] hover:bg-[#ff3251]/90 text-white rounded-lg font-montserrat text-base font-bold transition-all shadow-lg shadow-[#ff3251]/20 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-3 relative overflow-hidden"
                                        :disabled="(currentPaymentMethod === 'cash' && playerMoney.cash < selectedVehicle.price) || (currentPaymentMethod === 'bank' && playerMoney.bank < selectedVehicle.price)">
                                        <div
                                            class="absolute inset-0 bg-white/10 opacity-0 hover:opacity-100 transition-opacity">
                                        </div>
                                        <i class="fas fa-shopping-cart"></i> Pay {{ formatMoney(selectedVehicle.price)
                                        }}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </Transition>
</template>

<script setup>
import { ref, computed, reactive, watch } from 'vue';

const props = defineProps({
    initialData: {
        type: [String, Object],
        default: null
    },
    initialMoney: {
        type: Object,
        default: () => ({ cash: 0, bank: 0 })
    },
    initialAdminLevel: {
        type: Number,
        default: 0
    },
    openNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);

const mp = window.mp;

const vehicles = ref([]);
const shopName = ref('Premium Deluxe Motorsport');
const shopCategories = ref([]);
const currentShopId = ref(null);
const playerMoney = reactive({
    cash: 0,
    bank: 0
});
const showAdmin = ref(false);
const adminLevel = ref(0);
const isAscending = ref(true);

const filters = reactive({
    search: '',
    category: '',
    priceMax: 10000000,
    speedMax: 200,
    seatsMax: 6
});

const showCategoryDropdown = ref(false);
const currentPaymentMethod = ref('cash');
const selectedVehicle = ref(null);
const currentView = ref('catalog');
const editingVehicle = ref(null);
const adminForm = reactive({
    model: '',
    name: '',
    price: 0,
    category: '',
    speed: 100,
    seats: 4,
    trunk: 50,
    type: 'car',
    image: '',
    stock: 20
});

const filteredVehicles = computed(() => {
    let v = vehicles.value.filter(item => {
        const matchName = item.name.toLowerCase().includes(filters.search.toLowerCase());
        const matchCat = filters.category === '' || item.category === filters.category;
        const matchPrice = item.price <= filters.priceMax;
        const matchSpeed = (item.speed || 100) <= filters.speedMax;
        const matchSeats = (item.seats || 2) <= filters.seatsMax;

        return matchName && matchCat && matchPrice && matchSpeed && matchSeats;
    });

    v.sort((a, b) => {
        return isAscending.value ? a.price - b.price : b.price - a.price;
    });

    return v;
});

const resetFilters = () => {
    filters.search = '';
    filters.category = '';
    filters.priceMax = 10000000;
    filters.speedMax = 200;
    filters.seatsMax = 6;
    isAscending.value = true;
};

const handleTestDrive = (vehicle) => {
    if (typeof mp !== 'undefined') {
        mp.trigger('VehicleShop:TestDriveRequest', vehicle.model);
    }
};

const handleBuy = (vehicle) => {
    selectedVehicle.value = vehicle;
    currentView.value = 'purchase';
};

const handleEdit = (vehicle) => {
    editingVehicle.value = vehicle;
    adminForm.model = vehicle.model;
    adminForm.name = vehicle.name;
    adminForm.price = vehicle.price;
    adminForm.category = vehicle.category;
    adminForm.speed = vehicle.speed || 100;
    adminForm.seats = vehicle.seats || 4;
    adminForm.trunk = vehicle.trunk || 50;
    adminForm.type = vehicle.type || 'car';
    adminForm.image = vehicle.image || '';
    adminForm.stock = vehicle.stock !== undefined ? parseInt(vehicle.stock) : 20;
    currentView.value = 'admin';
};

const openAdminPanel = () => {
    editingVehicle.value = null;
    adminForm.model = '';
    adminForm.name = '';
    adminForm.price = 0;
    adminForm.category = '';
    adminForm.speed = 100;
    adminForm.seats = 4;
    adminForm.trunk = 50;
    adminForm.type = 'car';
    adminForm.image = '';
    adminForm.stock = 20;
    currentView.value = 'admin';
};

const saveVehicle = () => {
    if (typeof mp !== 'undefined') {
        const action = editingVehicle.value ? 'update' : 'add';
        console.log('[VehicleCatalog Admin] SaveVehicle', {
            action,
            shopId: currentShopId.value,
            oldModel: editingVehicle.value?.model,
            vehicle: adminForm
        });
        mp.trigger('VehicleShop:AdminSaveVehicle', JSON.stringify({
            action,
            shopId: currentShopId.value,
            oldModel: editingVehicle.value?.model,
            vehicle: adminForm
        }));
    }
    currentView.value = 'catalog';
};

const deleteVehicle = () => {
    if (editingVehicle.value && typeof mp !== 'undefined') {
        console.log('[VehicleCatalog Admin] DeleteVehicle', {
            shopId: currentShopId.value,
            model: editingVehicle.value.model
        });
        mp.trigger('VehicleShop:AdminDeleteVehicle', JSON.stringify({
            shopId: currentShopId.value,
            model: editingVehicle.value.model
        }));
    }
    currentView.value = 'catalog';
};

const confirmPurchase = (paymentMethod) => {
    if (!selectedVehicle.value) return;

    if (typeof mp !== 'undefined') {
        mp.trigger('VehicleShop:BuyVehicle', JSON.stringify(selectedVehicle.value), paymentMethod, shopName.value);
    }
    selectedVehicle.value = null;
    currentView.value = 'catalog';
};

const cancelPurchase = () => {
    selectedVehicle.value = null;
    currentView.value = 'catalog';
};

const closeShop = () => {
    if (typeof mp !== 'undefined') {
        mp.trigger('VehicleShop:Close');
    }

    emit('request-close');
};

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeShop();
    }
});

const selectCategory = (cat) => {
    filters.category = cat;
    showCategoryDropdown.value = false;
};

const toggleCategoryDropdown = () => {
    showCategoryDropdown.value = !showCategoryDropdown.value;
};

const applyCatalogData = (shopDataInput) => {
    if (!shopDataInput) return;

    const shopData = typeof shopDataInput === 'string' ? JSON.parse(shopDataInput) : shopDataInput;
    currentShopId.value = shopData.id ?? null;
    shopName.value = shopData.name || 'Premium Deluxe Motorsport';
    vehicles.value = shopData.vehicles || [];
    shopCategories.value = shopData.categories || [];
};

const applyMoneyData = (moneyInput) => {
    if (!moneyInput) return;

    playerMoney.cash = Number(moneyInput.cash || 0);
    playerMoney.bank = Number(moneyInput.bank || 0);
};

const applyAdminLevel = (levelInput) => {
    adminLevel.value = Number(levelInput || 0);
    showAdmin.value = adminLevel.value >= 5;
};

watch(
    () => props.initialData,
    (value) => {
        if (value) {
            applyCatalogData(value);
        }
    },
    { immediate: true }
);

watch(
    () => props.initialMoney,
    (value) => {
        applyMoneyData(value);
    },
    { immediate: true, deep: true }
);

watch(
    () => props.initialAdminLevel,
    (value) => {
        applyAdminLevel(value);
    },
    { immediate: true }
);

watch(
    () => props.openNonce,
    () => {
        selectedVehicle.value = null;
        currentView.value = 'catalog';
        showCategoryDropdown.value = false;
    },
    { immediate: true }
);

const formatMoney = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
</script>

<style scoped>
.custom-range::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #ff3251;
    cursor: pointer;
    border: 3px solid #18181b;
}

.custom-range::-webkit-slider-thumb:hover {
    background: #f43f5e;
}

.custom-scrollbar::-webkit-scrollbar {
    width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #ff3251;
    border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #e02248;
}
</style>
