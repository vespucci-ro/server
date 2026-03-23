<template>
    <Transition enter-active-class="transition-opacity duration-500 ease-out" enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100" leave-active-class="transition-opacity duration-300 ease-in"
        leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">
        <div class="fixed inset-0 w-full h-full z-[99999] bg-[#050505]/0 flex items-center justify-center select-none"
            @click.self="closeShop">

            <div
                class="relative w-[95vw] h-[90vh] bg-[#050505]/40 rounded-3xl shadow-[0_0_80px_rgba(197,160,89,0.15)] flex flex-col overflow-hidden border border-[#FF3251]/20">

                <div v-if="currentView === 'catalog'" class="flex flex-col flex-1 overflow-hidden relative">
                    <div class="absolute inset-0 bg-[#050505]/90 -z-20"></div>
                    <div
                        class="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_#FF325108_0%,_transparent_70%)] -z-10">
                    </div>

                    <div
                        class="absolute top-0 left-0 right-0 p-10 flex justify-between items-start z-30 pointer-events-none">
                        <div class="flex items-center gap-6 pointer-events-auto">
                            <div
                                class="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF3251] to-[#FF3251] flex items-center justify-center shadow-[0_0_30px_rgba(197,160,89,0.3)]">
                                <i class="fas fa-crown text-[#050505] text-3xl"></i>
                            </div>
                            <div class="flex flex-col">
                                <span
                                    class="text-[#FF3251] font-montserrat font-black text-4xl tracking-tighter uppercase leading-none">{{
                                        shopName }}</span>
                                <span
                                    class="text-[#FF3251]/60 font-montserrat font-bold text-xs uppercase tracking-[0.4em] mt-1">Showroom
                                    Exclusiv VIP</span>
                            </div>
                        </div>

                        <div class="flex items-center gap-6 pointer-events-auto">
                            <div
                                class="flex items-center gap-8 bg-black/40 px-8 py-4 rounded-3xl border border-[#FF3251]/10">
                                <div class="flex flex-col items-end">
                                    <span
                                        class="text-white/30 uppercase font-black text-[10px] tracking-widest leading-none mb-1">Rezervă
                                        Cash</span>
                                    <span class="text-[#FF3251] font-black text-xl leading-none">{{
                                        formatMoney(playerMoney.cash) }}</span>
                                </div>
                                <div class="w-[1px] h-10 bg-[#FF3251]/20"></div>
                                <div class="flex flex-col items-start">
                                    <span
                                        class="text-white/30 uppercase font-black text-[10px] tracking-widest leading-none mb-1">Seif
                                        Bancar</span>
                                    <span class="text-[#FF3251] font-black text-xl leading-none">{{
                                        formatMoney(playerMoney.bank) }}</span>
                                </div>
                            </div>
                            <button v-if="showAdmin" @click="openAdminPanel"
                                class="px-6 py-3 bg-blue-600/10 hover:bg-blue-600 border border-blue-500/30 text-blue-400 hover:text-white rounded-xl font-montserrat font-black text-xs uppercase tracking-widest transition-all">
                                <i class="fas fa-shield-alt mr-2"></i> Admin
                            </button>
                            <button @click="closeShop"
                                class="w-12 h-12 flex items-center justify-center rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all duration-300">
                                <i class="fas fa-power-off text-lg"></i>
                            </button>
                        </div>
                    </div>

                    <div class="flex-1 relative flex gap-[10vh] items-center justify-center overflow-hidden">
                        <Transition name="fade-scale" mode="out-in">
                            <div :key="previewVehicle?.model"
                                class="w-full h-full flex items-center justify-center relative">
                                <div class="absolute w-[60vw] h-[60vw] bg-[#FF3251]/5 rounded-full blur-[120px] -z-10">
                                </div>

                                <img v-if="previewVehicle"
                                    :src="previewVehicle.image || '/assets/vimages/' + previewVehicle.model + '.webp'"
                                    class="max-w-[75%] max-h-[65%] grayscale object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.8)] transition-transform duration-[2s] hover:scale-105"
                                    alt="Vehicle Preview" />
                            </div>
                        </Transition>

                        <div v-if="previewVehicle"
                            class="absolute inset-0 flex flex-col items-center justify-between py-[12vh] z-20 pointer-events-none">
                            <div class="flex flex-col items-center pointer-events-auto">
                                <h1
                                    class="text-white font-montserrat font-black text-7xl uppercase tracking-tighter leading-none drop-shadow-[0_10px_40px_rgba(0,0,0,0.6)]">
                                    {{ previewVehicle.name }}</h1>
                                <span
                                    class="px-4 py-1.5 mt-4 text-[10px] font-black uppercase tracking-[0.3em] rounded-lg shadow-lg border"
                                    :class="previewVehicle.stock !== undefined && previewVehicle.stock <= 0 ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-[#FF3251]/10 text-[#FF3251] border-[#FF3251]/20'">
                                    {{ previewVehicle.stock !== undefined ? (previewVehicle.stock > 0 ? `In Stoc:
                                    ${previewVehicle.stock}` : 'Stoc Epuizat') : 'In Stoc: 20' }}
                                </span>
                            </div>

                            <div class="flex flex-col -mb-24 items-center pointer-events-auto">
                                <button @click="handleBuy(previewVehicle)"
                                    :disabled="previewVehicle.stock !== undefined && previewVehicle.stock <= 0"
                                    class="px-16 py-5 bg-gradient-to-r from-[#FF3251] to-[#FF3251] text-black font-black uppercase tracking-[0.3em] text-xs rounded-xl shadow-[0_0_40px_rgba(197,160,89,0.3)] hover:shadow-[0_0_60px_rgba(197,160,89,0.5)] transition-all transform hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:hover:-translate-y-0 disabled:active:scale-100 disabled:cursor-not-allowed">
                                    Achiziționează
                                </button>
                                <div class="mt-4 flex gap-4">
                                    <button @click="handleTestDrive(previewVehicle)"
                                        class="px-8 py-3 bg-black/40 border border-[#FF3251]/30 text-[#FF3251] hover:bg-[#FF3251] hover:text-black rounded-xl font-black uppercase tracking-widest text-[9px] transition-all">
                                        Test Drive
                                    </button>
                                    <button v-if="showAdmin" @click="handleEdit(previewVehicle)"
                                        class="px-8 py-3 bg-blue-600/20 border border-blue-500/30 text-blue-400 hover:bg-blue-600 hover:text-white rounded-xl font-black uppercase tracking-widest text-[9px] transition-all">
                                        Editează Artefactul
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div v-if="previewVehicle"
                            class="absolute left-10 top-1/2 -translate-y-1/2 flex flex-col gap-6 z-20">
                            <div class="bg-black/60 border border-[#FF3251]/10 p-5 rounded-3xl min-w-[170px]">
                                <div class="flex items-center gap-3 mb-2">
                                    <i class="fas fa-meteor text-[#FF3251] text-xl"></i>
                                    <span
                                        class="text-white/40 text-[9px] uppercase font-black tracking-widest">Viteză</span>
                                </div>
                                <span class="text-white font-black text-xl font-montserrat">{{ previewVehicle.speed ||
                                    100 }} KM/H</span>
                            </div>
                            <div class="bg-black/60 border border-[#FF3251]/10 p-5 rounded-3xl min-w-[170px]">
                                <div class="flex items-center gap-3 mb-2">
                                    <i class="fas fa-couch text-[#FF3251] text-xl"></i>
                                    <span
                                        class="text-white/40 text-[9px] uppercase font-black tracking-widest">Habitaclu</span>
                                </div>
                                <span class="text-white font-black text-xl font-montserrat">{{ previewVehicle.seats || 2
                                }} Locuri</span>
                            </div>
                            <div class="bg-black/60 border border-[#FF3251]/10 p-5 rounded-3xl min-w-[170px]">
                                <div class="flex items-center gap-3 mb-2">
                                    <i class="fas fa-archive text-[#FF3251] text-xl"></i>
                                    <span
                                        class="text-white/40 text-[9px] uppercase font-black tracking-widest">Portbagaj</span>
                                </div>
                                <span class="text-white font-black text-xl font-montserrat">{{ previewVehicle.trunk ||
                                    50 }} KG</span>
                            </div>
                        </div>

                        <div v-if="previewVehicle"
                            class="absolute right-10 top-1/2 -translate-y-1/2 flex flex-col gap-4 items-end z-20">
                            <div class="text-right mb-4">
                                <span
                                    class="text-[#FF3251]/40 text-[10px] font-black uppercase tracking-[0.4em]">Valoare
                                    Curentă</span>
                                <div
                                    class="text-[#FF3251] text-5xl font-black font-montserrat mt-2 drop-shadow-[0_0_20px_rgba(197,160,89,0.3)]">
                                    {{ formatMoney(previewVehicle.price) }}</div>
                            </div>
                            <div v-if="previewVehicle.price > 1000000"
                                class="px-5 py-2 bg-[#FF3251] text-black text-[9px] font-black uppercase rounded-lg tracking-[0.3em]">
                                <i class="fas fa-gem mr-2"></i> Clasa Prestige
                            </div>
                        </div>
                    </div>

                    <div
                        class="w-full bg-[#0a0a0a]/90 border-t border-[#FF3251]/10 pt-4 flex flex-col items-center z-30">
                        <div class="flex gap-4 mb-4">
                            <button @click="filters.category = ''"
                                :class="filters.category === '' ? 'text-[#FF3251] border-[#FF3251]' : 'text-white/40 border-white/5 hover:text-white'"
                                class="px-8 py-2 border-b-2 font-montserrat font-black text-[10px] uppercase tracking-[0.3em] transition-all">
                                Toate Colecțiile
                            </button>
                            <button v-for="cat in shopCategories" :key="cat" @click="filters.category = cat"
                                :class="filters.category === cat ? 'text-[#FF3251] border-[#FF3251]' : 'text-white/40 border-white/5 hover:text-white'"
                                class="px-8 py-2 border-b-2 font-montserrat font-black text-[10px] uppercase tracking-[0.3em] transition-all">
                                {{ cat }}
                            </button>
                        </div>

                        <div
                            class="w-full h-[180px] bg-[#050505] flex items-center px-10 gap-6 overflow-x-auto custom-scrollbar pb-4">
                            <div v-for="vehicle in filteredVehicles" :key="vehicle.model" @click="setPreview(vehicle)"
                                class="min-w-[260px] h-28 relative bg-[#121212] border border-white/5 hover:border-[#FF3251]/50 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 transform hover:-translate-y-1 group"
                                :class="{ 'border-[#FF3251] bg-[#FF3251]/10 ring-1 ring-[#FF3251]/30': previewVehicle?.model === vehicle.model }">

                                <img :src="vehicle.image || '/assets/vimages/' + vehicle.model + '.webp'"
                                    class="absolute inset-0 w-full h-full grayscale object-contain p-4 group-hover:scale-110 transition-transform duration-500 z-10" />

                                <div
                                    class="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent z-20">
                                </div>

                                <div class="absolute bottom-3 left-4 right-4 flex justify-between items-end z-30">
                                    <div class="flex flex-col">
                                        <span
                                            class="text-white font-black text-[10px] uppercase tracking-tight truncate max-w-[140px]">{{
                                                vehicle.name }}</span>
                                        <div class="flex items-center gap-2 mt-0.5">
                                            <span class="text-[#FF3251] font-black text-[9px]">{{
                                                formatMoney(vehicle.price)
                                                }}</span>
                                            <span class="text-[8px] font-black uppercase tracking-widest"
                                                :class="vehicle.stock !== undefined && vehicle.stock <= 0 ? 'text-red-500' : 'text-white/40'">{{
                                                    vehicle.stock !== undefined ? (vehicle.stock > 0 ? `(${vehicle.stock})`
                                                : '(0)') : '(20)' }}</span>
                                        </div>
                                    </div>
                                    <div v-if="previewVehicle?.model === vehicle.model"
                                        class="w-2 h-2 rounded-full bg-[#FF3251] animate-pulse"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-else-if="currentView === 'purchase'" class="flex flex-1 overflow-hidden bg-[#050505]">
                    <div class="w-1/2 relative bg-black border-r border-[#FF3251]/20">
                        <div class="absolute inset-0 bg-cover bg-center opacity-70"
                            :style="selectedVehicle.image || selectedVehicle.model ? { backgroundImage: `url(${selectedVehicle.image || '/assets/pozemasini/' + selectedVehicle.model + '.webp'})` } : {}">
                        </div>
                        <div class="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-[#050505]"></div>

                        <div class="absolute bottom-12 left-12">
                            <button @click="currentView = 'catalog'"
                                class="mb-8 w-12 h-12 rounded-full bg-white/10 hover:bg-[#FF3251] hover:text-[#050505] border border-white/20 flex items-center justify-center text-white transition-all ">
                                <i class="fas fa-arrow-left"></i>
                            </button>
                            <span
                                class="text-[#FF3251] text-xs uppercase font-black tracking-[0.4em] mb-2 block">Confirmare
                                Achiziție</span>
                            <h2
                                class="text-white font-montserrat font-black text-6xl uppercase tracking-tighter leading-none shadow-black drop-shadow-2xl">
                                {{ selectedVehicle.name }}</h2>
                            <p class="text-white/50 text-xl font-montserrat mt-2 uppercase tracking-widest">{{
                                selectedVehicle.model }}</p>
                        </div>
                    </div>

                    <div
                        class="w-1/2 p-16 flex flex-col justify-center relative bg-[radial-gradient(circle_at_50%_50%,_rgba(197,160,89,0.03),_transparent)]">

                        <div v-if="(currentPaymentMethod === 'cash' && playerMoney.cash < selectedVehicle.price) || (currentPaymentMethod === 'bank' && playerMoney.bank < selectedVehicle.price)"
                            class="absolute top-0 left-0 right-0 py-4 bg-red-600/90  flex items-center justify-center gap-3 border-b border-red-500">
                            <i class="fas fa-exclamation-triangle text-white text-xl"></i>
                            <span
                                class="text-white font-montserrat font-black text-sm uppercase tracking-widest">Fonduri
                                Insuficiente pentru Tranzacție</span>
                        </div>

                        <div class="max-w-md w-full mx-auto">
                            <h3
                                class="text-3xl font-montserrat font-black text-white mb-8 uppercase border-b border-[#FF3251]/20 pb-4 flex justify-between">
                                <span>Total de Plată</span>
                                <span class="text-[#FF3251]">{{ formatMoney(selectedVehicle.price) }}</span>
                            </h3>

                            <p
                                class="text-[#FF3251]/60 font-montserrat text-xs font-black uppercase tracking-[0.2em] mb-4">
                                Selectează Metoda de Plată</p>

                            <div class="flex flex-col gap-4 mb-12">
                                <label class="relative cursor-pointer group">
                                    <input type="radio" v-model="currentPaymentMethod" value="cash"
                                        class="peer sr-only">
                                    <div
                                        class="p-6 border-2 border-white/10 rounded-2xl flex items-center gap-6 transition-all peer-checked:border-[#FF3251] peer-checked:bg-[#FF3251]/10 hover:bg-white/5">
                                        <div
                                            class="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center peer-checked:bg-[#FF3251] peer-checked:text-[#050505] text-[#FF3251]/50 transition-colors">
                                            <i class="fas fa-money-bill-wave text-xl"></i>
                                        </div>
                                        <div class="flex-1">
                                            <h4 class="text-white font-bold uppercase tracking-widest text-sm mb-1">
                                                Bani Cash</h4>
                                            <p :class="playerMoney.cash >= selectedVehicle.price ? 'text-[#FF3251]' : 'text-red-500'"
                                                class="font-montserrat font-black text-lg">{{
                                                    formatMoney(playerMoney.cash) }} Disponibil</p>
                                        </div>
                                    </div>
                                </label>

                                <label class="relative cursor-pointer group">
                                    <input type="radio" v-model="currentPaymentMethod" value="bank"
                                        class="peer sr-only">
                                    <div
                                        class="p-6 border-2 border-white/10 rounded-2xl flex items-center gap-6 transition-all peer-checked:border-[#FF3251] peer-checked:bg-[#FF3251]/10 hover:bg-white/5">
                                        <div
                                            class="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center peer-checked:bg-[#FF3251] peer-checked:text-[#050505] text-[#FF3251]/50 transition-colors">
                                            <i class="fas fa-university text-xl"></i>
                                        </div>
                                        <div class="flex-1">
                                            <h4 class="text-white font-bold uppercase tracking-widest text-sm mb-1">
                                                Transfer
                                                Bancar</h4>
                                            <p :class="playerMoney.bank >= selectedVehicle.price ? 'text-[#FF3251]' : 'text-red-500'"
                                                class="font-montserrat font-black text-lg">{{
                                                    formatMoney(playerMoney.bank) }} Disponibil</p>
                                        </div>
                                    </div>
                                </label>
                            </div>

                            <div class="flex gap-4">
                                <button @click="cancelPurchase"
                                    class="px-8 py-4 bg-transparent border border-white/20 hover:border-white hover:bg-white/10 text-white rounded-xl font-montserrat font-bold text-xs uppercase tracking-widest transition-all">
                                    Anulează
                                </button>
                                <button @click="confirmPurchase(currentPaymentMethod)"
                                    class="flex-1 py-4 bg-gradient-to-r from-[#FF3251] to-[#FF3251] text-[#050505] rounded-xl font-montserrat text-sm font-black uppercase tracking-[0.2em] transition-all shadow-[0_15px_30px_rgba(197,160,89,0.2)] hover:-translate-y-1 hover:shadow-[#FF3251]/40 disabled:opacity-30 disabled:hover:translate-y-0 flex justify-center items-center gap-3"
                                    :disabled="(currentPaymentMethod === 'cash' && playerMoney.cash < selectedVehicle.price) || (currentPaymentMethod === 'bank' && playerMoney.bank < selectedVehicle.price)">
                                    <i class="fas fa-signature"></i> Semnează Contractul
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-else-if="currentView === 'admin'" class="flex flex-col flex-1 overflow-hidden bg-[#050505]">
                    <div class="w-full max-w-5xl mx-auto py-12 px-8 flex-1 flex flex-col">
                        <div class="flex items-center gap-6 mb-10 border-b border-[#FF3251]/20 pb-6">
                            <button @click="currentView = 'catalog'"
                                class="w-12 h-12 rounded-full bg-white/5 hover:bg-[#FF3251] hover:text-[#050505] border border-white/10 flex items-center justify-center text-[#FF3251] transition-all">
                                <i class="fas fa-arrow-left"></i>
                            </button>
                            <div>
                                <h2 class="text-white font-montserrat font-black text-3xl uppercase tracking-tighter">{{
                                    editingVehicle ? 'Editează Artefactul' : 'Înregistrează Artefact Nou' }}</h2>
                                <span
                                    class="text-blue-400 font-montserrat font-bold text-[10px] uppercase tracking-[0.3em]">Administrare
                                    Sistem</span>
                            </div>
                        </div>

                        <div
                            class="flex-1 overflow-y-auto custom-scrollbar bg-[#0a0a0a] border border-[#FF3251]/10 rounded-3xl p-10 shadow-2xl relative">
                            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                <div class="col-span-1 lg:col-span-3 border-b border-white/5 pb-4 mb-2">
                                    <h3 class="text-[#FF3251] font-black uppercase tracking-widest text-sm"><i
                                            class="fas fa-car mr-2"></i> Detalii de Bază</h3>
                                </div>

                                <div class="col-span-1">
                                    <label
                                        class="block text-white/50 font-montserrat text-xs font-bold uppercase tracking-widest mb-3">Model
                                        Spawn</label>
                                    <input type="text" v-model="adminForm.model" :disabled="editingVehicle !== null"
                                        class="w-full bg-[#050505] border border-white/10 rounded-xl px-5 py-4 text-white font-montserrat text-sm focus:border-blue-500 outline-none transition-all disabled:opacity-50">
                                </div>
                                <div class="col-span-1 md:col-span-2">
                                    <label
                                        class="block text-white/50 font-montserrat text-xs font-bold uppercase tracking-widest mb-3">Nume
                                        Afișat</label>
                                    <input type="text" v-model="adminForm.name"
                                        class="w-full bg-[#050505] border border-white/10 rounded-xl px-5 py-4 text-white font-montserrat text-sm focus:border-blue-500 outline-none transition-all">
                                </div>

                                <div class="col-span-1 lg:col-span-3 border-b border-white/5 pb-4 mb-2 mt-4">
                                    <h3 class="text-[#FF3251] font-black uppercase tracking-widest text-sm"><i
                                            class="fas fa-cogs mr-2"></i> Specificații & Preț</h3>
                                </div>

                                <div class="col-span-1">
                                    <label
                                        class="block text-white/50 font-montserrat text-xs font-bold uppercase tracking-widest mb-3">Categorie</label>
                                    <input type="text" v-model="adminForm.category"
                                        class="w-full bg-[#050505] border border-white/10 rounded-xl px-5 py-4 text-white font-montserrat text-sm focus:border-blue-500 outline-none transition-all">
                                </div>
                                <div class="col-span-1">
                                    <label
                                        class="block text-white/50 font-montserrat text-xs font-bold uppercase tracking-widest mb-3">Preț
                                        ($)</label>
                                    <input type="number" v-model.number="adminForm.price"
                                        class="w-full bg-[#050505] border border-white/10 rounded-xl px-5 py-4 text-white font-montserrat text-sm focus:border-blue-500 outline-none transition-all">
                                </div>
                                <div class="col-span-1">
                                    <label
                                        class="block text-white/50 font-montserrat text-xs font-bold uppercase tracking-widest mb-3">Viteză
                                        Maximă (KM/H)</label>
                                    <input type="number" v-model.number="adminForm.speed"
                                        class="w-full bg-[#050505] border border-white/10 rounded-xl px-5 py-4 text-white font-montserrat text-sm focus:border-blue-500 outline-none transition-all">
                                </div>
                                <div class="col-span-1">
                                    <label
                                        class="block text-white/50 font-montserrat text-xs font-bold uppercase tracking-widest mb-3">Număr
                                        Locuri</label>
                                    <input type="number" v-model.number="adminForm.seats"
                                        class="w-full bg-[#050505] border border-white/10 rounded-xl px-5 py-4 text-white font-montserrat text-sm focus:border-blue-500 outline-none transition-all">
                                </div>
                                <div class="col-span-1">
                                    <label
                                        class="block text-white/50 font-montserrat text-xs font-bold uppercase tracking-widest mb-3">Capacitate
                                        Portbagaj (KG)</label>
                                    <input type="number" v-model.number="adminForm.trunk"
                                        class="w-full bg-[#050505] border border-white/10 rounded-xl px-5 py-4 text-white font-montserrat text-sm focus:border-blue-500 outline-none transition-all">
                                </div>
                                <div class="col-span-1">
                                    <label
                                        class="block text-white/50 font-montserrat text-xs font-bold uppercase tracking-widest mb-3">Stoc</label>
                                    <input type="number" v-model.number="adminForm.stock"
                                        class="w-full bg-[#050505] border border-white/10 rounded-xl px-5 py-4 text-white font-montserrat text-sm focus:border-blue-500 outline-none transition-all">
                                </div>
                                <div class="col-span-1 lg:col-span-3">
                                    <label
                                        class="block text-white/50 font-montserrat text-xs font-bold uppercase tracking-widest mb-3">URL
                                        Imagine (Opțional)</label>
                                    <input type="text" v-model="adminForm.image"
                                        placeholder="Lasă gol pentru a folosi /assets/pozemasini/model.webp"
                                        class="w-full bg-[#050505] border border-white/10 rounded-xl px-5 py-4 text-white font-montserrat text-sm focus:border-blue-500 outline-none transition-all">
                                </div>
                            </div>

                            <div class="mt-12 flex justify-end gap-4 border-t border-white/10 pt-8">
                                <button v-if="editingVehicle" @click="deleteVehicle"
                                    class="px-8 py-4 bg-red-500/10 border border-red-500/30 hover:bg-red-500 hover:text-white text-red-500 rounded-xl font-montserrat font-bold text-xs uppercase tracking-widest transition-all mr-auto">
                                    Șterge Vehiculul
                                </button>
                                <button @click="currentView = 'catalog'"
                                    class="px-8 py-4 bg-transparent border border-white/20 hover:border-white hover:bg-white/10 text-white rounded-xl font-montserrat font-bold text-xs uppercase tracking-widest transition-all">
                                    Renunță
                                </button>
                                <button @click="saveVehicle"
                                    class="px-12 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-montserrat font-black text-xs uppercase tracking-widest transition-all shadow-[0_10px_20px_rgba(37,99,235,0.2)] hover:-translate-y-1">
                                    {{ editingVehicle ? 'Salvează Modificările' : 'Adaugă în Catalog' }}
                                </button>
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
    speedMax: 500,
    seatsMax: 6
});

const showCategoryDropdown = ref(false);
const currentPaymentMethod = ref('cash');
const selectedVehicle = ref(null);
const currentView = ref('catalog');
const editingVehicle = ref(null);
const previewVehicle = ref(null);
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
    filters.speedMax = 500;
    filters.seatsMax = 6;
    isAscending.value = true;
};

const handleTestDrive = (vehicle) => {
    if (typeof mp !== 'undefined') {
        mp.trigger('VipVehicleShop:TestDriveRequest', vehicle.model);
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
        mp.trigger('VipVehicleShop:AdminSaveVehicle', JSON.stringify({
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
        mp.trigger('VipVehicleShop:AdminDeleteVehicle', JSON.stringify({
            shopId: currentShopId.value,
            model: editingVehicle.value.model
        }));
    }
    currentView.value = 'catalog';
};

const confirmPurchase = (paymentMethod) => {
    if (!selectedVehicle.value) return;

    if (typeof mp !== 'undefined') {
        mp.trigger('VipVehicleShop:BuyVehicle', JSON.stringify(selectedVehicle.value), paymentMethod, shopName.value);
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
        mp.trigger('VipVehicleShop:Close');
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

const setPreview = (vehicle) => {
    previewVehicle.value = vehicle;
};

const applyCatalogData = (shopDataInput) => {
    if (!shopDataInput) return;
    const shopData = typeof shopDataInput === 'string' ? JSON.parse(shopDataInput) : shopDataInput;
    currentShopId.value = shopData.id ?? null;
    shopName.value = shopData.name || 'Premium Deluxe Motorsport';
    vehicles.value = shopData.vehicles || [];
    shopCategories.value = shopData.categories || [];

    if (vehicles.value.length > 0 && !previewVehicle.value) {
        previewVehicle.value = vehicles.value[0];
    }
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

watch(() => props.initialData, (value) => { if (value) applyCatalogData(value); }, { immediate: true });
watch(() => props.initialMoney, (value) => { applyMoneyData(value); }, { immediate: true, deep: true });
watch(() => props.initialAdminLevel, (value) => { applyAdminLevel(value); }, { immediate: true });
watch(() => props.openNonce, () => {
    selectedVehicle.value = null;
    currentView.value = 'catalog';
    showCategoryDropdown.value = false;
}, { immediate: true });

const formatMoney = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@100;300;400;600;700;900&display=swap');

.shimmer-effect {
    background: linear-gradient(90deg,
            rgba(197, 160, 89, 0) 0%,
            rgba(197, 160, 89, 0.1) 50%,
            rgba(197, 160, 89, 0) 100%);
    background-size: 200% 100%;
    animation: shimmer 3s infinite linear;
}

@keyframes shimmer {
    0% {
        background-position: -200% 0;
    }

    100% {
        background-position: 200% 0;
    }
}

/* Custom range thumb styling */
.custom-range::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 20px;
    height: 20px;
    border-radius: 6px;
    background: #FF3251;
    cursor: pointer;
    border: 3px solid #050505;
    box-shadow: 0 0 10px rgba(197, 160, 89, 0.4);
    transition: all 0.3s ease;
}

.custom-range::-webkit-slider-thumb:hover {
    background: #FF3251;
    transform: scale(1.1);
}

/* Scrollbar styling */
.custom-scrollbar::-webkit-scrollbar {
    width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(197, 160, 89, 0.02);
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: linear-gradient(to bottom, transparent, #FF3251, transparent);
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #FF3251;
}

/* Hero Preview Transitions */
.fade-scale-enter-active,
.fade-scale-leave-active {
    transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-scale-enter-from,
.fade-scale-leave-to {
    opacity: 0;
    transform: scale(1.1);
}

/* Base style for inputs items */
input[type="text"],
input[type="number"] {
    background: rgba(255, 255, 255, 0.02);
}
</style>
