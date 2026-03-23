<template>
    <div class="fixed inset-0 w-screen h-screen z-50 flex overflow-hidden select-none font-ubuntu"
        @contextmenu.prevent="openContextMenu">

        <!-- OS Background -->
        <div class="absolute inset-0 bg-cover bg-center transition-all duration-700"
            :style="{ backgroundImage: 'url(\'https://4kwallpapers.com/images/wallpapers/ubuntu-22-04-5-lts-3840x2160-23443.png\')' }">
        </div>

        <!-- Top Bar -->
        <div
            class="absolute top-0 left-0 w-full h-8 bg-[#1e1e1e]/90  text-white flex justify-between items-center px-4 z-20 text-sm font-medium shadow-md border-b border-white/5">
            <div class="flex items-center gap-4 cursor-pointer hover:bg-white/10 px-2 h-full rounded transition-colors"
                @click="toggleAppMenu">
                <span class="font-bold">Activities</span>
            </div>

            <div class="flex items-center hover:bg-white/10 px-2 h-full rounded transition-colors cursor-pointer">
                <span>{{ clock }}</span>
            </div>

            <div class="relative flex items-center gap-4 hover:bg-white/10 px-2 h-full rounded transition-colors cursor-pointer text-base"
                @click.stop="toggleSystemMenu">
                <i class="ri-wifi-fill" :class="wifiQuality > 50 ? 'text-white' : 'text-white/50'"></i>
                <i class="ri-volume-up-fill"></i>
                <i class="ri-battery-fill" :class="batteryLevel < 20 ? 'text-red-500' : 'text-white'"></i>
                <i class="ri-arrow-down-s-line transition-transform duration-200"
                    :class="{ 'rotate-180': systemMenuOpen }"></i>

                <!-- System Menu Dropdown -->
                <transition name="dropdown">
                    <div v-if="systemMenuOpen"
                        class="absolute top-10 right-0 w-64 bg-[#2d2d2d] rounded-xl shadow-2xl border border-white/10 p-4 flex flex-col gap-4 text-sm cursor-default"
                        @click.stop>

                        <!-- Battery -->
                        <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                                <i class="ri-battery-fill text-lg"></i>
                            </div>
                            <div class="flex flex-col flex-1">
                                <span class="font-bold">{{ batteryLevel }}%</span>
                                <span class="text-xs text-white/50">Fully Charged</span>
                            </div>
                        </div>

                        <div class="h-px w-full bg-white/10"></div>

                        <!-- Sliders -->
                        <div class="flex flex-col gap-3">
                            <div class="flex items-center gap-3">
                                <i class="ri-sun-fill text-white/70 w-5"></i>
                                <input type="range" class="system-slider flex-1" v-model="brightness" min="10"
                                    max="100" />
                            </div>
                            <div class="flex items-center gap-3">
                                <i class="ri-volume-up-fill text-white/70 w-5"></i>
                                <input type="range" class="system-slider flex-1" v-model="volume" min="0" max="100" />
                            </div>
                        </div>

                        <div class="h-px w-full bg-white/10"></div>

                        <!-- Toggles -->
                        <div class="grid grid-cols-2 gap-2">
                            <div
                                class="flex items-center justify-center gap-2 p-2 rounded-lg bg-[#E95420] hover:bg-[#ff6930] cursor-pointer transition-colors">
                                <i class="ri-wifi-fill"></i>
                                <span>Wi-Fi</span>
                            </div>
                            <div
                                class="flex items-center justify-center gap-2 p-2 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer transition-colors">
                                <i class="ri-bluetooth-line"></i>
                                <span>Bluetooth</span>
                            </div>
                        </div>

                        <div class="flex justify-between items-center mt-2 px-1">
                            <i
                                class="ri-settings-3-line hover:text-white text-white/70 cursor-pointer transition-colors"></i>
                            <i class="ri-lock-line hover:text-white text-white/70 cursor-pointer transition-colors"></i>
                            <i class="ri-shut-down-line text-red-400 hover:text-red-500 cursor-pointer transition-colors"
                                @click="closeLaptop"></i>
                        </div>
                    </div>
                </transition>
            </div>
        </div>

        <!-- Left Dock -->
        <div
            class="absolute left-0 top-8 bottom-0 w-[72px] bg-[#1e1e1e]/80 flex flex-col items-center py-4 gap-4 z-10 shadow-2xl border-r border-white/5">
            <!-- App Dock Items -->

            <div class="w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer transition-all hover:bg-white/10 hover:scale-105 active:scale-95 group relative"
                :class="{ 'bg-white/20 shadow-lg': activeApp === 'alphanet' }" @click="openApp('alphanet')">
                <div class="absolute left-0 w-1 bg-[#E95420] rounded-r-lg transition-all"
                    :class="activeApp === 'alphanet' ? 'h-8' : 'h-0 group-hover:h-4'"></div>
                <div
                    class="w-10 h-10 bg-gradient-to-br from-[#1a1a1a] to-[#2d2d2d] rounded-lg shadow-inner border border-white/10 flex items-center justify-center overflow-hidden relative">
                    <i
                        class="ri-skull-2-fill text-white/80 text-2xl z-10 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"></i>
                    <div
                        class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-30">
                    </div>
                </div>
                <!-- Tooltip -->
                <div
                    class="absolute left-16 px-2 py-1 bg-black/80 rounded text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                    AlphaNet</div>
            </div>

            <div class="w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer transition-all hover:bg-white/10 hover:scale-105 active:scale-95 group relative"
                :class="{ 'bg-white/20 shadow-lg': activeApp === 'miner' }" @click="openApp('miner')">
                <div class="absolute left-0 w-1 bg-[#E95420] rounded-r-lg transition-all"
                    :class="activeApp === 'miner' ? 'h-8' : 'h-0 group-hover:h-4'"></div>
                <div
                    class="w-10 h-10 bg-gradient-to-br from-[#122A1E] to-[#1F4532] rounded-lg shadow-inner border border-white/10 flex items-center justify-center overflow-hidden relative">
                    <i
                        class="ri-copper-coin-line text-green-400 text-2xl z-10 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"></i>
                </div>
                <!-- Tooltip -->
                <div
                    class="absolute left-16 px-2 py-1 bg-black/80 rounded text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                    AlphaMiner</div>
            </div>

            <div class="w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer transition-all hover:bg-white/10 hover:scale-105 active:scale-95 group relative"
                :class="{ 'bg-white/20 shadow-lg': activeApp === 'specs' }" @click="openApp('specs')">
                <div class="absolute left-0 w-1 bg-[#E95420] rounded-r-lg transition-all"
                    :class="activeApp === 'specs' ? 'h-8' : 'h-0 group-hover:h-4'"></div>
                <div
                    class="w-10 h-10 bg-[#e0e0e0] rounded-lg shadow-inner border border-white/10 flex items-center justify-center overflow-hidden relative">
                    <i class="ri-settings-4-fill text-black/70 text-2xl z-10"></i>
                </div>
                <!-- Tooltip -->
                <div
                    class="absolute left-16 px-2 py-1 bg-black/80 rounded text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                    Settings</div>
            </div>

            <div class="flex-1"></div>

            <!-- Apps Launcher Icon -->
            <div class="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all hover:bg-white/10 hover:scale-105 group relative mb-4"
                @click="toggleAppMenu">
                <i class="ri-grid-fill text-xl text-white/80 group-hover:text-white transition-colors"></i>
            </div>
        </div>

        <!-- Windows Container -->
        <div class="relative w-full h-full pt-8 pl-[72px] pointer-events-none" id="desktop-area">

            <!-- Right Click Context Menu -->
            <transition name="fade">
                <div v-if="contextMenu.visible"
                    class="absolute bg-[#2d2d2d] border border-white/10 rounded-lg shadow-xl py-2 min-w-[200px] z-50 pointer-events-auto text-white"
                    :style="{ left: contextMenu.x + 'px', top: contextMenu.y + 'px' }">
                    <div class="px-4 py-1.5 hover:bg-[#E95420] cursor-pointer text-sm transition-colors"
                        @click="changeWallpaper">Change Background...</div>
                    <div class="h-px bg-white/10 my-1"></div>
                    <div class="px-4 py-1.5 hover:bg-[#E95420] cursor-pointer text-sm transition-colors"
                        @click="openSpecs">System Specs...</div>
                    <div class="px-4 py-1.5 hover:bg-[#E95420] cursor-pointer text-sm transition-colors"
                        @click="openTerminal">Open in Terminal</div>
                </div>
            </transition>

            <!-- Desktop Icons -->
            <div class="absolute inset-0 pt-8 pl-[72px] pointer-events-auto flex flex-col gap-4 p-4 items-start w-fit">
                <div v-for="(folder, index) in desktopFolders" :key="index"
                    class="flex flex-col items-center gap-1 cursor-pointer group w-20 p-2 rounded hover:bg-white/10 transition-colors"
                    @dblclick="triggerWobble($event)">
                    <svg class="w-12 h-12 drop-shadow-md group-hover:scale-105 transition-transform" viewBox="0 0 48 48"
                        fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M40 12H22L18 6H8C5.8 6 4 7.8 4 10V38C4 40.2 5.8 42 8 42H40C42.2 42 44 40.2 44 38V16C44 13.8 42.2 12 40 12Z"
                            fill="#E95420" />
                        <path
                            d="M40 12H22L18 6H8C5.8 6 4.02 7.8 4.02 10L4 38C4 40.2 5.8 42 8 42H40C42.2 42 44 40.2 44 38V16C44 13.8 42.2 12 40 12Z"
                            fill="#E95420" />
                    </svg>
                    <span
                        class="text-xs text-center drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] font-medium text-white break-words w-full">{{
                            folder.name }}</span>
                </div>
            </div>

            <!-- Fake Terminal -->
            <transition name="window-fade">
                <div v-if="terminalOpen"
                    class="absolute w-[600px] h-[400px] bg-[#1e1e1e] rounded-xl shadow-2xl flex flex-col overflow-hidden border border-white/20 pointer-events-auto"
                    :style="{ left: terminalPos.x + 'px', top: terminalPos.y + 'px' }">

                    <div class="w-full h-10 bg-[#2d2d2d] flex items-center justify-between px-4 cursor-move border-b border-black/50 select-none system-drag-handle"
                        @mousedown="startDrag($event, 'terminal')">
                        <span class="text-white/80 font-bold text-sm">user@ubuntu: ~</span>
                        <div class="flex gap-2">
                            <div class="w-4 h-4 rounded-full bg-[#E95420] hover:bg-[#ff6930] flex items-center justify-center cursor-pointer"
                                @click="terminalOpen = false">
                                <i class="ri-close-line text-white/50 text-[10px]"></i>
                            </div>
                        </div>
                    </div>

                    <div class="flex-1 bg-[#1e1e1e] text-[#4af626] p-2 font-mono text-sm overflow-hidden"
                        @click="focusTerminal">
                        <div>Welcome to Ubuntu 22.04 LTS (GNU/Linux)</div>
                        <div>
                            <div><br></div>
                            <div v-for="(line, index) in terminalHistory" :key="index">{{ line }}</div>
                            <div class="flex">
                                <span class="text-[#E95420] mr-2">user@ubuntu:~$</span>
                                <div class="relative flex-1">
                                    <span class="opacity-0">{{ terminalInput }}</span>
                                    <input ref="terminalInputRef" type="text" v-model="terminalInput"
                                        @keydown.enter="submitTerminal"
                                        class="absolute inset-0 bg-transparent outline-none border-none text-[#4af626] caret-white w-full"
                                        autocomplete="off" spellcheck="false" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </transition>

            <!-- AlphaNet Window -->
            <transition name="window-fade">
                <div v-if="activeApp === 'alphanet'"
                    class="absolute w-[65vw] h-[80vh] bg-[#111111] rounded-xl shadow-2xl flex flex-col overflow-hidden border border-white/10 pointer-events-auto"
                    :style="{ left: alphanetPos.x + 'px', top: alphanetPos.y + 'px' }">

                    <!-- Window Header Draggable -->
                    <div class="w-full h-12 bg-gradient-to-r from-[#1a1a1a] to-[#252526] flex items-center justify-between px-4 cursor-move border-b border-black select-none system-drag-handle"
                        @mousedown="startDrag($event, 'alphanet')">

                        <div class="flex items-center gap-3">
                            <i class="ri-skull-2-fill text-white/50"></i>
                            <span class="text-white/80 font-bold text-sm tracking-widest uppercase">AlphaNet
                                Protocol</span>
                        </div>

                        <div class="text-[10px] text-green-400 font-mono flex gap-3">
                            <span>Balance: {{ localCoins.toFixed(2) }} AC</span>
                        </div>

                        <div class="flex gap-2">
                            <div class="w-4 h-4 rounded-full bg-[#383838] hover:bg-[#4d4d4d] flex items-center justify-center cursor-pointer transition-colors"
                                @click="activeApp = null">
                                <i class="ri-subtract-line text-white/50 text-[10px]"></i>
                            </div>
                            <!-- Maximize fake disabled -->
                            <div
                                class="w-4 h-4 rounded-full bg-[#383838] flex items-center justify-center cursor-not-allowed opacity-50">
                                <i class="ri-checkbox-blank-line text-white/50 text-[8px]"></i>
                            </div>
                            <div class="w-4 h-4 rounded-full bg-[#E95420] hover:bg-[#ff6930] flex items-center justify-center cursor-pointer transition-colors"
                                @click="activeApp = null">
                                <i class="ri-close-line text-white/50 text-[10px]"></i>
                            </div>
                        </div>
                    </div>

                    <!-- Window Content -->
                    <div class="flex-1 bg-[#0a0a0a] text-white flex overflow-hidden font-ubuntu">

                        <!-- Sidebar Filters -->
                        <div class="w-48 bg-[#111111] border-r border-white/5 p-4 flex flex-col gap-2">
                            <div class="text-xs font-bold text-white/30 uppercase tracking-widest mb-2 mt-2">Marketplace
                            </div>

                            <div @click="setFilter('all')"
                                class="px-3 py-2 rounded-lg cursor-pointer transition-all flex items-center gap-3 text-sm font-medium"
                                :class="activeFilter === 'all' ? 'bg-[#E95420] text-white' : 'text-white/60 hover:bg-white/5'">
                                <i class="ri-apps-2-line"></i> All Listings
                            </div>

                            <div v-for="cat in uniqueCategories" :key="cat" @click="setFilter(cat)"
                                class="px-3 py-2 rounded-lg cursor-pointer transition-all flex items-center gap-3 text-sm font-medium capitalize"
                                :class="activeFilter === cat ? 'bg-[#E95420] text-white' : 'text-white/60 hover:bg-white/5'">
                                <i class="ri-folder-2-line"></i> {{ cat }}
                            </div>

                            <div class="mt-auto items-center p-3 rounded-xl bg-black/50 border border-red-500/20">
                                <p class="text-[10px] text-white/40 uppercase tracking-widest text-center mb-1">
                                    Connection State</p>
                                <div class="flex items-center justify-center gap-2">
                                    <div class="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                                    <span class="text-xs font-mono text-green-400">Tor V3 Node</span>
                                </div>
                            </div>
                        </div>

                        <!-- Main Grid -->
                        <div class="flex-1 overflow-y-auto p-6 custom-scrollbar relative">
                            <!-- Background watermark -->
                            <i
                                class="ri-skull-2-fill absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20vw] text-white/[0.02] pointer-events-none"></i>

                            <div class="flex items-center justify-between mb-8 relative z-10">
                                <div>
                                    <h1 class="text-3xl font-bold text-white tracking-wide">AlphaNet <span
                                            class="text-[#E95420]">Listings</span></h1>
                                    <p class="text-white/40 text-sm mt-1">Found {{ filteredItems.length }} active drops
                                        available.</p>
                                </div>

                                <div class="relative w-64">
                                    <i
                                        class="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-white/40"></i>
                                    <input type="text" v-model="searchQuery" placeholder="Search darkweb..."
                                        class="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 text-sm text-white placeholder:text-white/30 outline-none focus:border-[#E95420] transition-colors" />
                                </div>
                            </div>

                            <!-- Sellers Grid -->
                            <div class="grid grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">

                                <div v-for="item in filteredItems" :key="item.id"
                                    class="bg-[#1a1a1a] rounded-xl p-5 border border-white/5 hover:border-[#E95420]/50 transition-all group flex flex-col shadow-lg overflow-hidden relative">

                                    <!-- Hover gradient -->
                                    <div
                                        class="absolute inset-0 bg-gradient-to-b from-transparent to-[#E95420]/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                    </div>

                                    <div
                                        class="w-full h-32 bg-black/40 rounded-lg mb-4 flex items-center justify-center overflow-hidden border border-white/5 relative">
                                        <img :src="'/assets/items/' + item.item_id + '.webp'"
                                            class="max-w-[70%] max-h-[70%] object-contain drop-shadow-[0_0_10px_rgba(255,255,255,0.2)] group-hover:scale-110 transition-all duration-500"
                                            @error="(e) => { e.target.src = '/assets/items/default.webp' }" />
                                        <div
                                            class="absolute top-2 right-2 bg-black/80 px-2 py-1 rounded text-[10px] text-white/50 border border-white/10 font-mono">
                                            STOCK: HIGH</div>
                                    </div>

                                    <h3
                                        class="text-lg font-bold text-white mb-1 group-hover:text-[#E95420] transition-colors">
                                        {{ item.label }}</h3>

                                    <div class="flex items-center gap-2 mb-3">
                                        <div class="w-5 h-5 rounded bg-white/10 flex items-center justify-center">
                                            <i class="ri-user-secret-fill text-xs text-white/70"></i>
                                        </div>
                                        <span
                                            class="text-xs text-white/50 font-medium font-mono group-hover:text-white/80 transition-colors">{{
                                                item.seller }}</span>
                                    </div>

                                    <p class="text-sm text-white/40 mb-6 flex-1 line-clamp-2 leading-relaxed">{{
                                        item.description }}</p>

                                    <div class="flex items-center justify-between mt-auto">
                                        <div class="flex flex-col">
                                            <span
                                                class="text-[10px] uppercase tracking-widest text-white/30">Price</span>
                                            <span v-if="item.category === 'pc_pieces'"
                                                class="text-xl font-mono text-green-400 font-bold tracking-tight">${{
                                                    item.price.toLocaleString() }}</span>
                                            <span v-else
                                                class="text-xl font-mono text-orange-400 font-bold tracking-tight">{{
                                                    item.price.toLocaleString() }} AC</span>
                                        </div>
                                        <button @click="buyItem(item)"
                                            class="bg-white/10 hover:bg-[#E95420] text-white px-5 py-2 rounded-lg text-sm font-bold transition-all active:scale-95 border border-white/5 hover:border-transparent flex items-center gap-2 group/btn">
                                            <span>Buy</span>
                                            <i
                                                class="ri-shopping-cart-2-line text-white/50 group-hover/btn:text-white transition-colors"></i>
                                        </button>
                                    </div>
                                </div>

                                <div v-if="filteredItems.length === 0"
                                    class="col-span-full py-20 flex flex-col items-center justify-center text-white/30">
                                    <i class="ri-ghost-line text-6xl mb-4"></i>
                                    <p>No listings found matching your criteria.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </transition>

            <!-- Miner App Window -->
            <transition name="window-fade">
                <div v-if="activeApp === 'miner'"
                    class="absolute w-[800px] h-[550px] bg-[#1e1e1e] rounded-xl shadow-2xl flex flex-col overflow-hidden border border-black/50 pointer-events-auto"
                    :style="{ left: minerPos.x + 'px', top: minerPos.y + 'px' }">
                    <!-- Header -->
                    <div class="w-full h-10 bg-[#2d2d2d] flex items-center justify-between px-4 cursor-move border-b border-black select-none system-drag-handle"
                        @mousedown="startDrag($event, 'miner')">
                        <div class="flex items-center gap-2">
                            <span class="text-white/80 font-medium text-sm">AlphaMiner v1.0</span>
                        </div>
                        <div class="flex gap-2">
                            <div class="w-4 h-4 rounded-full bg-[#E95420] hover:bg-[#ff6930] flex items-center justify-center cursor-pointer transition-colors"
                                @click="activeApp = null">
                                <i class="ri-close-line text-white/50 text-[10px]"></i>
                            </div>
                        </div>
                    </div>
                    <!-- Body -->
                    <div class="flex-1 p-6 flex flex-col text-white relative font-ubuntu">
                        <!-- BG glow -->
                        <div
                            class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-green-500/10 rounded-full blur-[100px] pointer-events-none">
                        </div>

                        <div class="text-center mb-8">
                            <h2 class="text-3xl font-bold font-mono text-green-400">AlphaCoin Miner</h2>
                            <p class="text-white/50 text-sm mt-1">Decentralized GPU/CPU Processing</p>
                        </div>

                        <div class="grid grid-cols-2 gap-6 mb-6 z-10">
                            <!-- Hashrate -->
                            <div
                                class="bg-black/40 rounded-xl p-5 border border-white/5 flex flex-col items-center justify-center">
                                <div class="text-white/40 text-xs uppercase tracking-widest mb-2">Current Hashrate</div>
                                <div class="text-4xl font-mono text-green-400 font-bold"
                                    :class="{ 'animate-pulse': isMining }">{{ activeSpecs.hashRate.toFixed(1) }} <span
                                        class="text-xl">H/s</span></div>
                            </div>

                            <!-- Balance -->
                            <div
                                class="bg-black/40 rounded-xl p-5 border border-white/5 flex flex-col items-center justify-center">
                                <div class="text-white/40 text-xs uppercase tracking-widest mb-2">Total Mined</div>
                                <div class="text-4xl font-mono text-orange-400 font-bold">{{ localCoins.toFixed(4) }}
                                    <span class="text-xl">AC</span>
                                </div>
                            </div>
                        </div>

                        <!-- Status Log & Controls -->
                        <div
                            class="flex-1 bg-black/60 rounded-xl border border-white/5 p-4 font-mono text-xs flex flex-col z-10">
                            <div class="flex justify-between items-center mb-4 border-b border-white/10 pb-2">
                                <span class="text-white/60">Miner Status: <span
                                        :class="isMining ? 'text-green-400' : 'text-red-400'">{{ isMining ? 'ACTIVE' :
                                            'STOPPED' }}</span></span>
                                <button @click="isMining = !isMining"
                                    class="px-4 py-1.5 rounded transition-colors font-sans text-sm font-medium"
                                    :class="isMining ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'">
                                    {{ isMining ? 'Stop Mining' : 'Start Mining' }}
                                </button>
                            </div>

                            <div class="flex-1 overflow-auto opacity-70 flex flex-col justify-end space-y-1">
                                <template v-if="isMining">
                                    <div class="text-green-300">> Connection established to pool...</div>
                                    <div class="text-green-300">> Requesting work from stratum server...</div>
                                    <div class="text-white">> Share accepted! (Difficulty: {{ activeSpecs.hashRate * 10
                                        }})</div>
                                    <div class="text-white animate-pulse">> Computing hashes...</div>
                                </template>
                                <template v-else>
                                    <div class="text-red-400">> Mining process suspended.</div>
                                    <div class="text-white/50">> Standby mode enabled. Waiting for command.</div>
                                </template>
                            </div>
                        </div>
                    </div>
                </div>
            </transition>

            <!-- System Specs Window -->
            <transition name="window-fade">
                <div v-if="activeApp === 'specs'"
                    class="absolute w-[600px] h-[450px] bg-[#fafafa] text-[#333] rounded-lg shadow-2xl flex flex-col overflow-hidden border border-black/20 pointer-events-auto font-ubuntu"
                    :style="{ left: specsPos.x + 'px', top: specsPos.y + 'px' }">
                    <!-- Window Header Draggable -->
                    <div class="w-full h-10 bg-[#e0e0e0] flex items-center justify-center relative cursor-move border-b border-[#ccc] select-none system-drag-handle"
                        @mousedown="startDrag($event, 'specs')">
                        <div class="absolute left-4 flex gap-2">
                            <div class="w-4 h-4 rounded-full bg-[#E95420] hover:bg-[#ff6930] flex items-center justify-center cursor-pointer transition-colors"
                                @click="activeApp = null">
                                <i class="ri-close-line text-white/90 text-[10px]"></i>
                            </div>
                        </div>
                        <span class="font-bold text-sm text-[#555]">Settings - About</span>
                    </div>

                    <div class="flex-1 flex w-full h-full overflow-hidden">
                        <!-- Sidebar -->
                        <div class="w-48 bg-[#f2f2f2] border-r border-[#ddd] p-4 flex flex-col gap-1">
                            <div class="px-3 py-2 bg-black/5 rounded-md text-sm font-medium flex items-center gap-2">
                                <i class="ri-information-line text-lg"></i> About
                            </div>
                        </div>

                        <!-- Content -->
                        <div class="flex-1 p-8 flex flex-col bg-white">
                            <div class="flex items-center gap-6 mb-8">
                                <img src="https://assets.ubuntu.com/v1/29985a98-ubuntu-logo32.png"
                                    class="w-16 h-16 object-contain opacity-80" />
                                <div>
                                    <h2 class="text-2xl font-light">Ubuntu 22.04.5 LTS</h2>
                                    <p class="text-sm text-gray-500">{{ playerName }}'s Custom Rig</p>
                                </div>
                            </div>

                            <div class="space-y-4 text-sm mt-4">
                                <div class="flex border-b border-gray-100 pb-2">
                                    <span class="w-32 font-medium text-gray-600">Processor</span>
                                    <span class="flex-1 text-gray-800 font-medium">{{ activeSpecs.cpuLabel }}</span>
                                </div>
                                <div class="flex border-b border-gray-100 pb-2">
                                    <span class="w-32 font-medium text-gray-600">Memory</span>
                                    <span class="flex-1 text-gray-800 font-medium">{{ activeSpecs.ramLabel }}</span>
                                </div>
                                <div class="flex border-b border-gray-100 pb-2">
                                    <span class="w-32 font-medium text-gray-600">Graphics</span>
                                    <span class="flex-1 text-gray-800 font-medium">{{ activeSpecs.gpuLabel }}</span>
                                </div>
                                <div class="flex border-b border-gray-100 pb-2">
                                    <span class="w-32 font-medium text-gray-600">OS Type</span>
                                    <span class="flex-1 text-gray-800 font-medium">64-bit</span>
                                </div>
                                <div class="flex border-b border-gray-100 pb-2">
                                    <span class="w-32 font-medium text-gray-600">Disk Capacity</span>
                                    <span class="flex-1 text-gray-800 font-medium">1.0 TB SSD</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </transition>
        </div>

    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, defineProps, defineEmits } from 'vue';

const props = defineProps({
    initialData: Object,
    openNonce: Number
});

const emit = defineEmits(['request-close']);

const mp = window.mp;
const clock = ref('12:00');
const activeApp = ref(null);
const systemMenuOpen = ref(false);

const batteryLevel = ref(98);
const wifiQuality = ref(85);
const volume = ref(75);
const brightness = ref(90);

const desktopFolders = ref([
    { name: 'Home' },
    { name: 'Trash' },
    { name: 'Secret Files' }
]);

const terminalOpen = ref(false);
const terminalInput = ref('');
const terminalHistory = ref([]);
const terminalInputRef = ref(null);

const terminalPos = ref({ x: 100, y: 100 });
const alphanetPos = ref({ x: 150, y: 80 });
const minerPos = ref({ x: 200, y: 120 });
const specsPos = ref({ x: 250, y: 160 });

// Context Menu
const contextMenu = ref({ visible: false, x: 0, y: 0 });

let clockInterval;
let miningInterval;

const blackmarketItems = ref([]);
const localCoins = ref(0);
const isMining = ref(true);
const terminalMode = ref(''); // 'specs' or ''
const playerName = ref('Hacker');
const laptopDbId = ref(-1);

const activeSpecs = ref({
    cpuLabel: 'Intel Core i5',
    gpuLabel: 'NVIDIA GTX 1060',
    ramLabel: '8GB RAM Stick',
    hashRate: 15.5 // baseline
});

// Calculate hash rate depending on specs
const calcHashRate = (metadata) => {
    let rate = 10;
    if (metadata.cpu === 'cpu_intel_i7') rate += 20;
    if (metadata.cpu === 'cpu_intel_i9') rate += 50;

    if (metadata.gpu === 'gpu_rtx_2050') rate += 25;
    if (metadata.gpu === 'gpu_rtx_3050') rate += 35;
    if (metadata.gpu === 'gpu_rtx_4050') rate += 65;
    if (metadata.gpu === 'gpu_rtx_3060') rate += 40;
    if (metadata.gpu === 'gpu_rtx_4090') rate += 120;

    if (metadata.ram === 'ram_16gb') rate += 5;
    if (metadata.ram === 'ram_32gb') rate += 15;
    return rate;
};

const specMap = {
    'cpu_intel_i5': 'Intel Core i5',
    'cpu_intel_i7': 'Intel Core i7',
    'cpu_intel_i9': 'Intel Core i9',
    'ram_8gb': '8GB RAM Stick',
    'ram_16gb': '16GB RAM Stick',
    'ram_32gb': '32GB RAM Stick',
    'gpu_gtx_1060': 'NVIDIA GTX 1060',
    'gpu_rtx_2050': 'NVIDIA RTX 2050',
    'gpu_rtx_3050': 'NVIDIA RTX 3050',
    'gpu_rtx_4050': 'NVIDIA RTX 4050',
    'gpu_rtx_3060': 'NVIDIA RTX 3060',
    'gpu_rtx_4090': 'NVIDIA RTX 4090'
};

// Filters & Search
const activeFilter = ref('all');
const searchQuery = ref('');

const uniqueCategories = computed(() => {
    const cats = blackmarketItems.value.map(i => i.category);
    return [...new Set(cats)].filter(c => c);
});

const filteredItems = computed(() => {
    return blackmarketItems.value.filter(item => {
        const matchesCat = activeFilter.value === 'all' || item.category === activeFilter.value;
        const matchesSearch = item.label.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
            item.seller.toLowerCase().includes(searchQuery.value.toLowerCase());
        return matchesCat && matchesSearch;
    });
});

const setFilter = (cat) => {
    activeFilter.value = cat;
};

const updateClock = () => {
    const d = new Date();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const day = d.getDate();
    const month = months[d.getMonth()];
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    clock.value = `${month} ${day}  ${hours}:${minutes}`;
};

const toggleSystemMenu = () => {
    systemMenuOpen.value = !systemMenuOpen.value;
    contextMenu.value.visible = false;
};

const toggleAppMenu = () => {
    // Placeholder for activities / app menu
    triggerWobble({ target: document.body }); // Just a feedback
};

const openApp = (app) => {
    if (activeApp.value === app) {
        // bring to front or toggle
        activeApp.value = null; // for now simple toggle
    } else {
        activeApp.value = app;
        // set default pos if first time
    }
};

const buyItem = (item) => {
    if (mp) {
        mp.trigger('laptop:buyBlackmarketItem', item.item_id, laptopDbId.value);
    } else {
        console.log('[Dev] Bought item:', item);
    }
};

const openSpecs = () => {
    contextMenu.value.visible = false;
    openApp('specs');
};

const closeLaptop = () => {
    emit('request-close');
    if (mp) {
        mp.trigger('laptop:close');
    }
};

const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
        closeLaptop();
    }
};

// --- Context Menu & Interactions ---

const openContextMenu = (e) => {
    // Only open if clicking on desktop area roughly (not inside a window)
    if (e.target.closest('.pointer-events-auto') && !e.target.closest('.absolute.inset-0.pt-8')) return;

    contextMenu.value = {
        visible: true,
        x: e.clientX,
        y: e.clientY
    };
    systemMenuOpen.value = false;
};

const closeMenus = () => {
    contextMenu.value.visible = false;
    systemMenuOpen.value = false;
};

const addDesktopFolder = () => {
    desktopFolders.value.push({ name: 'New Folder ' + desktopFolders.value.length });
    contextMenu.value.visible = false;
};

const changeWallpaper = () => {
    contextMenu.value.visible = false;
    terminalHistory.value.push('Cannot change wallpaper: Permission Denied. Contact system admin.');
    terminalOpen.value = true;
};

const openTerminal = () => {
    contextMenu.value.visible = false;
    terminalMode.value = '';
    terminalHistory.value = [];
    terminalOpen.value = true;
    setTimeout(() => {
        if (terminalInputRef.value) terminalInputRef.value.focus();
    }, 100);
};

const focusTerminal = () => {
    if (terminalInputRef.value) terminalInputRef.value.focus();
};

const submitTerminal = () => {
    if (!terminalInput.value.trim()) return;
    terminalHistory.value.push('user@ubuntu:~$ ' + terminalInput.value);

    const cmd = terminalInput.value.toLowerCase().trim();
    if (cmd === 'clear') {
        terminalHistory.value = [];
    } else if (cmd === 'ls') {
        terminalHistory.value.push('Desktop  Documents  Downloads  Music  Pictures  Public  Templates  Videos');
    } else if (cmd === 'whoami') {
        terminalHistory.value.push('admin');
    } else {
        terminalHistory.value.push(`bash: ${cmd}: command not found`);
    }

    terminalInput.value = '';
};

// --- Window Dragging Logic ---
let isDragging = false;
let dragTarget = null;
let dragOffset = { x: 0, y: 0 };

const startDrag = (e, windowName) => {
    isDragging = true;
    dragTarget = windowName;

    let targetRef = terminalPos;
    if (windowName === 'alphanet') targetRef = alphanetPos;
    if (windowName === 'miner') targetRef = minerPos;
    if (windowName === 'specs') targetRef = specsPos;

    dragOffset.x = e.clientX - targetRef.value.x;
    dragOffset.y = e.clientY - targetRef.value.y;

    // Bring to front
    if (windowName !== 'terminal') activeApp.value = windowName;
};

const handleMouseMove = (e) => {
    if (!isDragging || !dragTarget) return;

    let targetRef = terminalPos;
    if (dragTarget === 'alphanet') targetRef = alphanetPos;
    if (dragTarget === 'miner') targetRef = minerPos;
    if (dragTarget === 'specs') targetRef = specsPos;

    targetRef.value.x = Math.max(72, e.clientX - dragOffset.x); // Keep right of dock
    targetRef.value.y = Math.max(32, e.clientY - dragOffset.y); // Keep below top bar
};

const stopDrag = () => {
    isDragging = false;
    dragTarget = null;
};

const triggerWobble = (e) => {
    const el = e.currentTarget;
    if (!el) return;
    el.style.transform = 'scale(0.9)';
    setTimeout(() => {
        el.style.transform = 'scale(1.05)';
        setTimeout(() => {
            el.style.transform = 'scale(1)';
        }, 100);
    }, 100);
};


onMounted(() => {
    updateClock();
    clockInterval = setInterval(updateClock, 1000);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('click', closeMenus);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', stopDrag);

    if (props.initialData) {
        if (props.initialData.items) blackmarketItems.value = props.initialData.items;

        if (props.initialData.laptopItem) {
            const laptopMeta = props.initialData.laptopItem.metadata;
            laptopDbId.value = props.initialData.laptopItem.id;

            if (laptopMeta) {
                localCoins.value = laptopMeta.coins || 0;
                activeSpecs.value = {
                    cpuLabel: specMap[laptopMeta.cpu] || 'Unknown CPU',
                    gpuLabel: specMap[laptopMeta.gpu] || 'Unknown GPU',
                    ramLabel: specMap[laptopMeta.ram] || 'Unknown RAM',
                    hashRate: calcHashRate(laptopMeta)
                };
            }
        }
    }

    // Auto mining loop
    miningInterval = setInterval(() => {
        if (isMining.value) {
            // formula: hashrate * factor per tick
            const earned = (activeSpecs.value.hashRate * 0.005);
            localCoins.value += earned;

            // Periodically ping client to save back metadata (throttle to maybe every 60s natively but we can do it on close for less spam)
            if (mp && Math.random() < 0.1) {
                mp.trigger('laptop:syncCoins', laptopDbId.value, localCoins.value);
            }
        }
    }, 2000);

    if (mp) {
        // We can get actual player name maybe via trigger/callback, dummy logic here:
        mp.trigger('CEF:RequestPlayerName'); // Optionally you can emit this to get real user name
    }
});

onUnmounted(() => {
    clearInterval(clockInterval);
    clearInterval(miningInterval);
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('click', closeMenus);
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', stopDrag);
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Ubuntu:ital,wght@0,300;0,400;0,500;0,700;1,300;1,400&display=swap');

.font-ubuntu {
    font-family: 'Ubuntu', sans-serif;
}

.window-fade-enter-active,
.window-fade-leave-active,
.dropdown-enter-active,
.dropdown-leave-active {
    transition: opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1), transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.window-fade-enter-from,
.window-fade-leave-to {
    opacity: 0;
    transform: scale(0.97) translateY(10px);
}

.dropdown-enter-from,
.dropdown-leave-to {
    opacity: 0;
    transform: translateY(-10px);
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.15s;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

.custom-scrollbar::-webkit-scrollbar {
    width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.2);
}

.system-slider {
    -webkit-appearance: none;
    appearance: none;
    height: 4px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 2px;
    outline: none;
}

.system-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #E95420;
    cursor: pointer;
    transition: transform 0.1s;
}

.system-slider::-webkit-slider-thumb:hover {
    transform: scale(1.2);
}
</style>
