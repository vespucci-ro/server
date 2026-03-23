<template>
    <div v-if="state.visible && state.activeTab === 'none'"
        class="w-screen fixed bottom-0 left-0 h-[324px] flex flex-row items-center gap-2 z-[220]">
        <div v-for="(button, key) in buttons" :key="key"
            class="w-[324px] flex flex-col items-center justify-between py-24 h-[324px] bg-gradient-to-t from-slate-950 hover:from-[#ff3251] transition-all to-transparent cursor-pointer"
            @click="button.action">
            <i :class="button.icon + ' text-[#ff3251] text-2xl'"></i>
            <span class="text-white/80 font-montserrat text-3xl">{{ button.label }}</span>
        </div>
    </div>

    <div v-if="state.visible && state.activeTab === 'shop'"
        class="fixed inset-0 w-screen h-screen bg-[#0b0c10]/90 flex flex-row font-montserrat overflow-hidden select-none z-[100000] pointer-events-auto">
        <div
            class="relative z-20 w-[320px] bg-[#11131a]/90 flex flex-col border-r border-white/5 h-full py-6 pointer-events-auto">
            <div class="px-6 flex flex-col gap-4">
                <div class="flex flex-row items-center justify-between">
                    <div class="flex items-center gap-2">
                        <svg class="w-6 h-6 fill-[#ff3251]" viewBox="0 0 24 24">
                            <path d="M12 2L2 12l10 10 10-10L12 2zm0 4.5l5.5 5.5-5.5 5.5L6.5 12 12 6.5z" />
                        </svg>
                        <span class="text-white text-2xl font-black tracking-wide">{{ vcBalance }} VC</span>
                    </div>
                    <button
                        class="bg-[#ff3251]/20 hover:bg-[#ff3251]/35 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1 transition-colors"
                        @click="showRedeemPanel = !showRedeemPanel">
                        REDEEM <i class="fas fa-ticket-alt text-[10px]"></i>
                    </button>
                </div>

                <div v-if="showRedeemPanel" class="rounded-lg border border-[#ff3251]/35 bg-black/30 p-2.5 mt-2">
                    <label class="text-white/70 text-[10px] font-bold uppercase tracking-wider">Cod VC</label>
                    <div class="mt-2 flex items-center gap-2">
                        <input v-model="redeemCode" type="text" placeholder="VC-XXXXXX"
                            class="flex-1 h-8 rounded bg-white/5 border border-white/15 px-2 text-white text-xs uppercase focus:outline-none focus:border-[#ff3251]/50" />
                        <button
                            class="h-8 px-3 rounded bg-[#ff3251] hover:bg-[#e82d49] disabled:opacity-50 text-white text-[10px] font-bold uppercase"
                            :disabled="state.redeeming" @click="redeemVcCode">
                            {{ state.redeeming ? '...' : 'Redeem' }}
                        </button>
                    </div>
                </div>

                <!-- Referral Toggle Button -->
                <div class="flex flex-row items-center justify-between mt-2">
                    <span class="text-white/40 text-[10px] font-bold uppercase tracking-wider">Referral</span>
                    <div class="flex items-center gap-1.5">
                        <button
                            class="bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1 transition-colors"
                            @click="openReferralUsersPage">
                            LISTA <i class="fas fa-users text-[10px]"></i>
                        </button>
                        <button
                            class="bg-[#ff3251]/20 hover:bg-[#ff3251]/35 text-white text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1 transition-colors"
                            @click="showReferralPanel = !showReferralPanel; if (showReferralPanel) requestReferralStatus()">
                            COD <i class="fas fa-user-plus text-[10px]"></i>
                        </button>
                    </div>
                </div>

                <!-- Referral Panel -->
                <div v-if="showReferralPanel" class="rounded-lg border border-[#ff3251]/35 bg-black/30 p-2.5 mt-2">
                    <div class="mb-2 text-[10px] text-white/60 uppercase tracking-wider">Codul tau: <span
                            class="text-white font-bold">{{ profile.dbid || referralMyCode || '-' }}</span></div>
                    <div v-if="referralStatus.hasRedeemed"
                        class="text-center bg-green-500/10 border border-green-500/20 rounded py-2 px-2">
                        <span class="text-green-400 text-[10px] font-bold block uppercase mb-1"><i
                                class="fas fa-check-circle"></i> Activ</span>
                        <span class="text-white/70 text-xs">Recomandat de ID: </span>
                        <span class="text-white font-bold text-xs">{{ referralStatus.referredBy }}</span>
                    </div>
                    <div v-else>
                        <label class="text-white/70 text-[10px] font-bold uppercase tracking-wider">ID
                            Recomandare</label>
                        <div class="mt-2 flex items-center gap-2">
                            <input v-model="referralCode" type="text" placeholder="Ex: 1234"
                                class="flex-1 h-8 rounded bg-white/5 border border-white/15 px-2 text-white text-xs uppercase focus:outline-none focus:border-[#ff3251]/50" />
                            <button
                                class="h-8 px-3 rounded bg-[#ff3251] hover:bg-[#e82d49] disabled:opacity-50 text-white text-[10px] font-bold uppercase"
                                :disabled="state.referralLoading" @click="redeemReferral">
                                {{ state.referralLoading ? '...' : 'Activeaza' }}
                            </button>
                        </div>
                    </div>
                </div>

                <div class="flex items-center gap-4 text-[10px] font-bold text-white/40 uppercase tracking-wider mt-2">
                    <button class="hover:text-white transition-colors flex items-center gap-1.5"
                        @click="requestShopData">
                        <i class="fas fa-sync-alt"></i> Actualizeaza
                    </button>
                    <button class="hover:text-white transition-colors flex items-center gap-1.5"
                        @click="toggleTransactionHistory">
                        <i class="fas fa-history"></i> Istoric
                    </button>
                </div>
            </div>

            <div class="flex flex-col mt-8 gap-1 overflow-y-auto pr-1">
                <div v-for="cat in derivedCategories" :key="cat.id" @click="setActiveCategory(cat.id)" :class="[
                    'flex flex-row items-center justify-between px-6 py-4 cursor-pointer transition-all border-l-4',
                    activeCategory === cat.id ? 'bg-[#1b1e28] border-[#ff3251] text-white' : 'text-white/40 hover:bg-white/5 hover:text-white border-transparent'
                ]">
                    <span class="text-sm font-bold tracking-wide">{{ cat.label }}</span>
                    <span class="text-[11px] font-bold text-white/50">{{ cat.count }}</span>
                </div>
            </div>

            <div class="mt-auto px-6 border-t border-white/5 pt-6 flex items-center justify-between">
                <div class="flex flex-row items-center gap-3">
                    <div class="w-10 h-10 bg-white/10 rounded flex items-center justify-center text-white">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="flex flex-col">
                        <span class="text-white text-sm font-bold">{{ profile.name }}</span>
                        <span class="text-white/40 text-xs font-semibold">DB ID: {{ profile.dbid }}</span>
                    </div>
                </div>
                <button
                    class="bg-white/5 hover:bg-white/10 text-white/60 text-[10px] uppercase font-bold px-3 py-2 rounded transition-colors"
                    @click="notice = 'Suport: support@vespucci.ro'">
                    Support
                </button>
            </div>
        </div>

        <div class="relative z-10 flex-1 h-full flex flex-col p-10 overflow-y-auto pointer-events-auto">
            <div class="w-full flex flex-row items-start justify-between mb-8 z-10">
                <div class="flex flex-col gap-1">
                    <h1 class="text-white text-3xl font-black uppercase tracking-wider">{{ showTransactionHistory ?
                        'Istoric Tranzactii' : (showReferralUsers ? 'Referral Users' : currentCategoryLabel) }}</h1>
                    <span class="text-white/40 text-xs font-bold uppercase tracking-widest">
                        {{ showTransactionHistory ? 'Cumparari si redeem-uri recente' : (showReferralUsers ? 'Jucatorii care au folosit codul tau' : 'Produsele noastre') }}
                    </span>
                </div>

                <button @click="closeToRoot"
                    class="flex items-center gap-2 text-white/60 hover:text-white transition-colors">
                    <span class="bg-white/10 text-[10px] font-bold px-2 py-1 rounded text-white">ESC</span>
                    <span class="text-xs font-bold uppercase tracking-wider">Inchide</span>
                </button>
            </div>

            <div v-if="state.loading" class="text-white/60 text-sm">Se incarca produsele...</div>
            <div v-else-if="showReferralUsers && state.referralUsersLoading" class="text-white/60 text-sm">Se incarca referral users...</div>
            <div v-else-if="showReferralUsers && referralUsers.length === 0" class="text-white/60 text-sm">Momentan nimeni nu a folosit codul tau.</div>
            <div v-else-if="showTransactionHistory && transactions.length === 0" class="text-white/60 text-sm">Nu ai
                tranzactii inca.</div>
            <div v-else-if="!showTransactionHistory && !showReferralUsers && filteredShopItems.length === 0" class="text-white/60 text-sm">Nu
                exista produse in aceasta categorie.</div>

            <div v-else-if="showReferralUsers" class="max-w-[1100px] w-full flex flex-col gap-2">
                <div class="rounded-xl border border-white/10 bg-[#141722]/80 px-4 py-3 flex items-center justify-between">
                    <div class="text-white/70 text-xs uppercase tracking-wider">Cod referral</div>
                    <div class="text-white font-black text-lg">{{ referralMyCode || profile.dbid || '-' }}</div>
                </div>

                <div v-for="entry in referralUsers" :key="entry.id"
                    class="rounded-xl border border-white/10 bg-[#141722]/80 px-4 py-3 flex items-center justify-between">
                    <div class="flex flex-col gap-0.5">
                        <div class="text-white text-sm font-bold">{{ entry.name }}</div>
                        <div class="text-white/50 text-[11px] font-semibold">DB ID: {{ entry.id }}</div>
                        <div class="text-white/35 text-[10px] uppercase tracking-wider">A folosit codul la: {{
                            formatTransactionDate(entry.usedAt || entry.createdAt) }}</div>
                    </div>
                    <div
                        :class="['text-[11px] font-black uppercase px-2 py-1 rounded', entry.boostActive ? 'text-green-300 bg-green-500/10 border border-green-500/20' : 'text-white/60 bg-white/5 border border-white/10']">
                        {{ entry.boostActive ? 'Boost activ' : 'Boost expirat' }}
                    </div>
                </div>
            </div>

            <div v-else-if="showTransactionHistory" class="max-w-[1100px] w-full flex flex-col gap-2">
                <div v-for="trx in transactions" :key="trx.id"
                    class="rounded-xl border border-white/10 bg-[#141722]/80 px-4 py-3 flex items-center justify-between">
                    <div class="flex flex-col gap-0.5">
                        <div class="text-white text-sm font-bold">{{ trx.title }}</div>
                        <div class="text-white/50 text-[11px] font-semibold">{{ trx.description }}</div>
                        <div class="text-white/35 text-[10px] uppercase tracking-wider">{{
                            formatTransactionDate(trx.createdAt) }}</div>
                    </div>
                    <div :class="['text-sm font-black', trx.vcChange >= 0 ? 'text-green-400' : 'text-red-400']">
                        {{ trx.vcChange >= 0 ? '+' : '' }}{{ trx.vcChange }} VC
                    </div>
                </div>
            </div>

            <div v-else class="grid grid-cols-3 gap-6 max-w-[1300px] w-full z-10">
                <div v-for="item in filteredShopItems" :key="item.id"
                    class="relative rounded-2xl overflow-hidden flex flex-col justify-between shadow-2xl border border-white/10 min-h-[500px] cursor-pointer group"
                    @click="openItemDetail(item)">
                    <!-- <div
                        class="absolute inset-0 z-0"
                        :style="{ background: `linear-gradient(145deg, ${item.colors?.primary || '#ff3251'}33 0%, ${item.colors?.secondary || '#11131a'} 70%)` }"
                    ></div> -->

                    <div v-if="item.image" class="absolute inset-0 z-0 bg-cover bg-center opacity-100"
                        :style="{ backgroundImage: `url(${item.image})` }"></div>

                    <div class="relative z-10 p-5 flex flex-col gap-3">
                        <span class="text-white/70 text-[10px] font-bold uppercase tracking-[0.2em]">{{
                            readableClass(item.class) }}</span>
                        <h2 class="text-white text-2xl font-black uppercase leading-none">{{ item.title }}</h2>
                        <p class="text-white/70 text-xs leading-relaxed">{{ item.description }}</p>
                    </div>

                    <div
                        class="relative z-10 backdrop-blur  w-full bg-black/10 pt-5 pb-5 px-2 flex flex-col gap-3 -mt-5 mt-auto">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-2">
                                <svg class="w-4 h-4 fill-[#ff3251]" viewBox="0 0 24 24">
                                    <path d="M12 2L2 12l10 10 10-10L12 2zm0 4.5l5.5 5.5-5.5 5.5L6.5 12 12 6.5z" />
                                </svg>
                                <span class="text-white font-bold text-xl">{{ item.vcPrice }} VC</span>
                            </div>
                            <div class="flex items-center gap-2 rounded bg-black/35 px-2 py-1" @click.stop>
                                <button class="w-6 h-6 rounded bg-white/10 text-white/90 hover:bg-white/20 text-xs"
                                    @click="changeProductQuantity(item, -1)">-</button>
                                <span class="text-white text-xs font-bold min-w-[18px] text-center">{{
                                    getProductQuantity(item) }}</span>
                                <button class="w-6 h-6 rounded bg-white/10 text-white/90 hover:bg-white/20 text-xs"
                                    @click="changeProductQuantity(item, 1)">+</button>
                            </div>
                        </div>
                        <div class="text-[11px] text-white/70">Total: {{ item.vcPrice * getProductQuantity(item) }} VC
                        </div>
                        <div class="flex gap-2">
                            <button
                                class="flex-1 bg-[#ff3251] hover:bg-[#e82d49] disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider px-3 py-2.5 rounded"
                                :disabled="state.buyingId === item.id"
                                @click.stop="buyProduct(item, getProductQuantity(item))">
                                {{ state.buyingId === item.id ? 'Se proceseaza...' : 'Cumpara' }}
                            </button>
                            <button
                                class="bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider px-3 py-2.5 rounded"
                                @click.stop="openItemDetail(item)">
                                <i class="fas fa-info"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <p v-if="notice" class="mt-4 text-[#ff3251] text-xs font-semibold">{{ notice }}</p>
        </div>
    </div>

    <!-- ─── Item Detail Overlay ─────────────────────────────────────────────── -->
    <Transition enter-active-class="transition-all duration-250 ease-out" enter-from-class="opacity-0"
        enter-to-class="opacity-100" leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100" leave-to-class="opacity-0">
        <div v-if="state.visible && detailItem"
            class="fixed inset-0 z-[100002] flex items-center justify-center font-montserrat"
            style="background: rgba(7,8,12,0.88);" @click.self="closeItemDetail">
            <div class="relative flex flex-col overflow-hidden rounded-3xl shadow-2xl w-full max-w-[760px] mx-6"
                style="background: #0f1118; border: 1px solid rgba(255,255,255,0.08); max-height: 88vh;">
                <!-- Header image / color band -->
                <div class="relative w-full flex-shrink-0 overflow-hidden" style="height: 220px;">
                    <div v-if="detailItem.image" class="absolute inset-0 bg-cover bg-center"
                        :style="{ backgroundImage: `url(${detailItem.image})` }"></div>
                    <div v-else class="absolute inset-0"
                        style="background: linear-gradient(135deg, #ff3251 0%, #1b1e28 100%);"></div>
                    <div class="absolute inset-0"
                        style="background: linear-gradient(to top, #0f1118 0%, transparent 60%);"></div>

                    <!-- Close -->
                    <button
                        class="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:text-white transition-colors"
                        style="background: rgba(0,0,0,0.45);" @click="closeItemDetail">
                        <i class="fas fa-times text-xs"></i>
                    </button>

                    <!-- Class badge -->
                    <span
                        class="absolute top-4 left-4 text-[10px] font-black uppercase tracking-[0.18em] px-2.5 py-1 rounded-full"
                        style="background: #ff3251; color: #fff;">{{ readableClass(detailItem.class) }}</span>

                    <!-- Title over image -->
                    <div class="absolute bottom-0 left-0 right-0 px-8 pb-6">
                        <h2 class="text-white text-3xl font-black uppercase leading-tight">{{ detailItem.title }}</h2>
                    </div>
                </div>

                <!-- Body -->
                <div class="flex-1 overflow-y-auto px-8 pt-5 pb-4">
                    <!-- markdown details (separate column from description) -->
                    <div v-if="detailItem.details" class="prose-detail text-white/80 text-sm leading-relaxed"
                        v-html="renderMarkdown(detailItem.details)"></div>
                    <p v-else class="text-white/50 text-sm italic">Nicio descriere detaliata disponibila.</p>
                </div>

                <!-- Footer -->
                <div class="flex-shrink-0 px-8 py-5 flex items-center justify-between border-t"
                    style="border-color: rgba(255,255,255,0.07);">
                    <div class="flex items-center gap-2">
                        <svg class="w-5 h-5 fill-[#ff3251]" viewBox="0 0 24 24">
                            <path d="M12 2L2 12l10 10 10-10L12 2zm0 4.5l5.5 5.5-5.5 5.5L6.5 12 12 6.5z" />
                        </svg>
                        <span class="text-white font-black text-2xl">{{ detailItem.vcPrice *
                            getProductQuantity(detailItem) }} VC</span>
                    </div>
                    <div class="flex items-center gap-2 rounded bg-black/35 px-2 py-1">
                        <button class="w-7 h-7 rounded bg-white/10 text-white/90 hover:bg-white/20"
                            @click="changeProductQuantity(detailItem, -1)">-</button>
                        <span class="text-white text-sm font-bold min-w-[22px] text-center">{{
                            getProductQuantity(detailItem) }}</span>
                        <button class="w-7 h-7 rounded bg-white/10 text-white/90 hover:bg-white/20"
                            @click="changeProductQuantity(detailItem, 1)">+</button>
                    </div>
                    <div class="flex items-center gap-3">
                        <button
                            class="px-6 py-2.5 rounded-xl text-white/60 hover:text-white text-xs font-bold uppercase tracking-wider transition-colors"
                            style="background: rgba(255,255,255,0.06);" @click="closeItemDetail">Inchide</button>
                        <button
                            class="px-8 py-2.5 rounded-xl text-white text-xs font-bold uppercase tracking-wider transition-all hover:brightness-110 active:scale-95 disabled:opacity-50"
                            style="background: #ff3251;" :disabled="state.buyingId === detailItem.id"
                            @click="buyProduct(detailItem, getProductQuantity(detailItem)); closeItemDetail();">
                            {{ state.buyingId === detailItem.id ? 'Se proceseaza...' : 'Cumpara' }}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </Transition>

    <!-- ─── Wheel of Fortune Tab ─────────────────────────────────────────────── -->
    <div v-if="state.visible && state.activeTab === 'wheel'"
        class="fixed inset-0 w-screen h-screen bg-[#06070a] flex font-montserrat z-[100000] pointer-events-auto overflow-hidden">
        <!-- New Background Image -->
        <div class="absolute inset-0 z-0 opacity-40 pointer-events-none grayscale brightness-50"
            style="background-image: url('https://cdn.mos.cms.futurecdn.net/YVi7VZKt4jhR2kC5ALAmMH.jpg'); background-size: cover; background-position: center;">
        </div>

        <!-- Dark Overlay -->
        <div class="absolute inset-0 z-0 bg-gradient-to-b from-black/80 via-black/40 to-black/80 pointer-events-none">
        </div>

        <!-- Header -->
        <div class="fixed top-8 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
            <h1
                class="text-white text-6xl font-[900] uppercase tracking-[0.2em] drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">
                Lucky wheel</h1>
        </div>

        <button @click="closeToRoot"
            class="fixed top-8 right-8 z-40 bg-white/5 hover:bg-white/10 w-10 h-10 rounded-lg flex items-center justify-center text-white/50 hover:text-white transition-all">
            <i class="fas fa-sign-out-alt text-xl"></i>
        </button>

        <div class="relative z-10 w-full h-full flex flex-col items-center justify-center gap-12 pt-20">
            <!-- Circular Wheel Centered -->
            <div class="relative">
                <!-- Top Pointer -->
                <div
                    class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[20px] border-t-white z-20 drop-shadow-lg">
                </div>

                <!-- The Wheel -->
                <div class="w-[750px] h-[750px] rounded-full relative overflow-hidden bg-transparent shadow-[0_0_100px_rgba(0,0,0,0.5)]"
                    :style="{
                        transform: `rotate(${wheelRotation}deg) translateZ(0)`,
                        transition: wheelTransition,
                        willChange: 'transform',
                        backfaceVisibility: 'hidden'
                    }" @transitionend="onWheelSpinEnd">

                    <!-- Segments Background (Conic gradient) -->
                    <div class="absolute inset-0" :style="{ background: wheelConicGradient }"></div>

                    <!-- Prize Icons -->
                    <div v-for="(prize, idx) in wheelPrizes" :key="idx"
                        class="absolute top-0 left-1/2 h-1/2 origin-bottom flex flex-col items-center pt-12" :style="{
                            transform: `translateX(-50%) rotate(${(idx * (360 / (wheelPrizes.length || 1))) + ((360 / (wheelPrizes.length || 1)) / 2)}deg) translateZ(0)`,
                            willChange: 'transform',
                            backfaceVisibility: 'hidden'
                        }">

                        <div class="w-20 h-20 flex items-center justify-center">
                            <template v-if="prize.icon">
                                <img v-if="prize.icon.includes('/')" :src="prize.icon" class="w-16 h-16 object-contain"
                                    @error="prize.icon = ''" />
                                <i v-else-if="prize.icon.startsWith('fa')" :class="[prize.icon, 'text-5xl']"
                                    :style="{ color: prize.color || '#fff' }"></i>
                                <span v-else class="text-3xl font-black italic"
                                    :style="{ color: prize.color || '#fff' }">{{ prize.icon }}</span>
                            </template>
                            <span v-else
                                class="text-[11px] font-black uppercase text-center leading-tight whitespace-pre-wrap max-w-[80px]"
                                :style="{ color: prize.color || '#fff' }">
                                {{ prize.label }}
                            </span>
                        </div>
                    </div>
                </div>

                <!-- Center SPIN Button -->
                <div class="absolute inset-0 flex items-center justify-center">
                    <div class="w-52 h-52 rounded-full bg-slate-900 border-4 border-white/10 shadow-[inset_0_0_20px_rgba(0,0,0,0.8),_0_0_50px_rgba(0,0,0,0.5)] flex items-center justify-center group/btn cursor-pointer overflow-hidden z-20"
                        @click="spinWheel('free')">
                        <!-- Glow behind -->

                        <div class="relative flex flex-col items-center">
                            <span
                                class="text-white text-5xl font-[900] uppercase tracking-wider group-hover/btn:scale-110 transition-transform duration-300">SPIN</span>
                            <div v-if="state.wheelSpinning"
                                class="absolute inset-0 bg-slate-900 flex items-center justify-center">
                                <div
                                    class="w-10 h-10 border-4 border-[#ff3251] border-t-transparent rounded-full animate-spin">
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Spin Info & Price -->
            <div class="flex flex-col items-center gap-4 bg-black/40 border border-white/5 rounded-3xl p-6">
                <div class="flex items-center gap-12">
                    <div class="flex items-center gap-3">
                        <span class="text-white/30 text-xs font-bold uppercase tracking-widest">Rotiri
                            Disponibile:</span>
                        <span class="text-white text-2xl font-black">{{ wheelData.spins || 0 }}</span>
                    </div>

                    <div class="h-8 w-px bg-white/10"></div>

                    <div class="flex items-center gap-3">
                        <span class="text-white/30 text-xs font-bold uppercase tracking-widest">Pret Rotire:</span>
                        <span class="text-[#10b981] text-2xl font-black uppercase tracking-wider">{{
                            wheelConfig.SpinCostVC || 1 }}
                            GEMS</span>
                    </div>
                </div>

                <div v-if="wheelNotice" class="text-[#ff3251] text-sm font-black uppercase animate-bounce mt-2">{{
                    wheelNotice }}
                </div>
            </div>
        </div>

        <!-- Reward Modal -->
        <Transition enter-active-class="transition-all duration-300 ease-out" enter-from-class="opacity-0 scale-95"
            enter-to-class="opacity-100 scale-100" leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">
            <div v-if="showRewardModal && wheelRewardResult"
                class="fixed inset-0 z-[100005] flex items-center justify-center bg-black/80 font-montserrat"
                @click.self="showRewardModal = false">
                <div
                    class="bg-[#11131a] border-2 border-[#ff3251] rounded-2xl p-10 flex flex-col items-center max-w-sm w-full text-center shadow-[0_0_100px_rgba(255,50,81,0.2)]">
                    <div class="w-24 h-24 rounded-full bg-[#ff3251]/20 flex items-center justify-center mb-6">
                        <img v-if="wheelRewardResult.icon.includes('/')" :src="wheelRewardResult.icon"
                            class="w-20 object-contain drop-shadow" />
                        <i v-else-if="wheelRewardResult.icon.startsWith('fa')"
                            :class="[wheelRewardResult.icon, 'text-5xl drop-shadow']"
                            :style="{ color: wheelRewardResult.color || '#fff' }"></i>
                        <span v-else class="text-5xl font-black italic drop-shadow"
                            :style="{ color: wheelRewardResult.color || '#fff' }">{{ wheelRewardResult.icon }}</span>
                    </div>
                    <h3 class="text-white/60 font-bold uppercase tracking-widest text-xs mb-1">AI CASTIGAT</h3>
                    <h2 class="text-3xl font-black text-white uppercase tracking-wider mb-6"
                        :style="{ color: wheelRewardResult.color || '#fff' }">{{ wheelRewardResult.label }}</h2>
                    <button @click="showRewardModal = false"
                        class="w-full bg-[#ff3251] hover:bg-[#e82d49] py-3 rounded text-white font-bold uppercase tracking-widest">CONTINUA</button>
                </div>
            </div>
        </Transition>
    </div>

    <div v-if="state.visible && state.activeTab === 'harta'" class="w-screen h-screen bg-zinc-950/95 flex flex-col p-6">
        <div class="flex justify-end pb-2">
            <button @click="closeToRoot" class="text-white/60 hover:text-white text-xs font-bold uppercase">Inchide
                Harta</button>
        </div>
        <GTAVMapTest class="w-[120%] h-[120%] scale-[1]" />
    </div>

    <div v-if="state.visible && state.activeTab === 'emotes'"
        class="fixed inset-0 z-[100001] flex font-montserrat bg-black/0">
        <div class="h-full w-[430px] bg-gradient-to-r from-[#0f1118] to-transparent flex flex-col">
            <div class="px-4 py-4 border-b border-white/10">
                <div class="flex items-center justify-between">
                    <h2 class="text-white text-xl font-black uppercase tracking-wider">Animatii</h2>
                    <button class="text-white/50 hover:text-white text-xs font-bold uppercase"
                        @click="closeToRoot">Inchide</button>
                </div>
                <div class="mt-3 flex gap-2 overflow-x-auto pb-1">
                    <button v-for="cat in emoteCategories" :key="cat.id"
                        class="shrink-0 px-2.5 py-1 rounded text-[10px] font-bold uppercase border"
                        :class="activeEmoteCategory === cat.id ? 'bg-[#ff3251]/20 border-[#ff3251]/40 text-white' : 'bg-white/5 border-white/10 text-white/60 hover:text-white'"
                        @click="activeEmoteCategory = cat.id">
                        {{ cat.label }} ({{ cat.count }})
                    </button>
                </div>
                <div class="mt-3 flex items-center gap-2">
                    <input v-model="emoteSearch" type="text" placeholder="Cauta animatie..."
                        class="flex-1 h-9 rounded bg-white/5 border border-white/10 px-3 text-white text-xs focus:outline-none focus:border-[#ff3251]/50" />
                    <button
                        class="h-9 px-3 rounded bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold uppercase"
                        @click="requestEmoteData">Sync</button>
                    <button
                        class="h-9 px-3 rounded bg-[#ff3251]/80 hover:bg-[#ff3251] text-white text-[11px] font-bold uppercase"
                        @click="stopEmote">Stop</button>
                </div>


            </div>

            <div class="flex-1 overflow-y-auto px-3 py-3 flex flex-col gap-2">
                <div v-for="item in filteredEmoteItems" :key="item.name"
                    class="rounded-lg border border-white/10 bg-white/5 p-3 hover:bg-white/10 transition-colors cursor-pointer"
                    @click="playEmote(item.name)">
                    <div class="flex items-center justify-between gap-2">
                        <p class="text-white text-sm font-bold truncate">{{ item.displayName }}</p>
                        <span class="text-white/40 text-[10px] uppercase">{{ item.name }}</span>
                    </div>
                    <p class="text-white/45 text-[11px] mt-1 truncate">{{ item.dict }} <span v-if="item.anim">· {{
                        item.anim }}</span></p>
                </div>

                <div v-if="!state.emotesLoading && filteredEmoteItems.length === 0" class="text-white/50 text-xs p-3">
                    Nu am gasit animatii pentru filtrul curent.
                </div>
            </div>

            <div class="border-t border-white/10 px-4 py-3">
                <p class="text-white/55 text-[11px]">{{ state.emotesLoading ? 'Se incarca catalogul...' : emoteNotice ||
                    'Selecteaza o animatie din lista.' }}</p>
            </div>
        </div>
        <div class="flex-1" @click="closeToRoot"></div>
    </div>

    <div v-if="state.visible && ['settings', 'stats'].includes(state.activeTab)"
        class="w-screen h-screen bg-black/80 flex items-center justify-center font-montserrat">
        <div class="w-[62vw] rounded-2xl border border-[#ff3251]/30 bg-[#11131a] p-8">
            <div class="flex items-center justify-between mb-6">
                <h2 class="text-white text-3xl font-black uppercase tracking-wider">{{ tabTitle }}</h2>
                <button @click="closeToRoot"
                    class="text-white/60 hover:text-white text-xs font-bold uppercase">Inapoi</button>
            </div>

            <div class="grid grid-cols-3 gap-4">
                <button class="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-4 text-left"
                    @click="triggerTabPrimaryAction">
                    <p class="text-[#ff3251] text-[11px] font-bold uppercase tracking-widest">Action</p>
                    <p class="text-white text-sm font-semibold mt-2">Executa actiunea principala</p>
                </button>
                <button class="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-4 text-left"
                    @click="notice = 'Pagina functioneaza si este pregatita pentru extinderi backend.'">
                    <p class="text-[#ff3251] text-[11px] font-bold uppercase tracking-widest">Status</p>
                    <p class="text-white text-sm font-semibold mt-2">Verifica status pagina</p>
                </button>
                <button class="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-4 text-left"
                    @click="closeToRoot">
                    <p class="text-[#ff3251] text-[11px] font-bold uppercase tracking-widest">Close</p>
                    <p class="text-white text-sm font-semibold mt-2">Inchide si revino in meniu</p>
                </button>
            </div>

            <p v-if="notice" class="mt-5 text-[#ff3251] text-xs font-semibold">{{ notice }}</p>
        </div>
    </div>
    <!-- ─── Referral Reward Modal ─────────────────────────────────────────────── -->
    <Transition enter-active-class="transition-all duration-300 ease-out" enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100" leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">
        <div v-if="referralRewardData"
            class="fixed inset-0 z-[100005] flex items-center justify-center font-montserrat p-4"
            style="background: rgba(7,8,12,0.95);" @click.self="referralRewardData = null">

            <div
                class="relative bg-[#11131a] border border-[#ff3251]/30 rounded-2xl w-full max-w-lg overflow-hidden shadow-[0_0_50px_rgba(255,50,81,0.15)] flex flex-col items-center p-8">
                <!-- Glowing orb behind icon -->
                <div class="absolute top-10 left-1/2 -translate-x-1/2 w-32 h-32 bg-[#ff3251]/20 rounded-full">
                </div>

                <div
                    class="relative w-20 h-20 bg-gradient-to-br from-[#ff3251] to-[#a8142b] rounded-full flex items-center justify-center mb-6 shadow-lg shadow-[#ff3251]/30 border-4 border-[#11131a]">
                    <i class="fas fa-gift text-white text-3xl"></i>
                </div>

                <h2 class="text-3xl font-black text-white uppercase tracking-widest text-center mb-2">
                    RECOMPENSE<br /><span class="text-[#ff3251]">REFERRAL</span></h2>
                <p class="text-white/60 text-sm text-center mb-8 px-4 font-medium">Ai folosit un cod de referral si ai
                    deblocat aceste recompense temporare!</p>

                <div class="w-full flex w-full flex-col gap-3">
                    <div
                        class="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4 hover:bg-white/10 transition-colors">
                        <div
                            class="w-12 h-12 rounded-lg bg-[#ff3251]/10 text-[#ff3251] flex items-center justify-center text-xl shrink-0">
                            <i class="fas fa-car-side"></i>
                        </div>
                        <div class="flex flex-col">
                            <span class="text-white font-bold text-lg leading-tight uppercase">{{
                                referralRewardData.vehicle
                                }}</span>
                            <span class="text-[#ff3251] text-xs font-bold uppercase tracking-wider">Disponibila {{
                                referralRewardData.vehicleDays }} zile</span>
                            <span class="text-white/40 text-[10px] mt-0.5">Vehiculul va disparea dupa expirare. Nu poate
                                fi
                                vandut.</span>
                        </div>
                    </div>

                    <div
                        class="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4 hover:bg-white/10 transition-colors">
                        <div
                            class="w-12 h-12 rounded-lg bg-green-500/10 text-green-400 flex items-center justify-center text-xl shrink-0">
                            <i class="fas fa-briefcase"></i>
                        </div>
                        <div class="flex flex-col">
                            <span class="text-white font-bold text-lg leading-tight uppercase">+{{
                                referralRewardData.jobBoost }}% BONUS LA JOB</span>
                            <span class="text-green-400 text-xs font-bold uppercase tracking-wider">Activ {{
                                referralRewardData.jobBoostDays }} zile</span>
                            <span class="text-white/40 text-[10px] mt-0.5">Castiguri marite la toate joburile
                                legale.</span>
                        </div>
                    </div>
                </div>

                <button @click="referralRewardData = null"
                    class="mt-8 w-full py-4 rounded-xl font-bold uppercase tracking-wider text-sm transition-all bg-gradient-to-r from-[#ff3251] to-[#e82d49] hover:from-[#e82d49] hover:to-[#c41b34] text-white shadow-lg shadow-[#ff3251]/20">
                    ACCEPTA RECOMPENSELE
                </button>
            </div>

            <div class="absolute w-full h-full pointer-events-none z-[-1]"
                style="background: radial-gradient(circle at 50% 50%, rgba(255, 50, 81, 0.05) 0%, transparent 60%);">
            </div>
        </div>
    </Transition>

</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { marked } from 'marked';
import GTAVMapTest from './GTAVMapTest.vue';

marked.setOptions({ breaks: true, gfm: true });

const renderMarkdown = (text) => {
    try { return marked.parse(String(text || '')); } catch { return String(text || ''); }
};

const state = ref({
    visible: false,
    activeTab: 'none',
    loading: false,
    buyingId: null,
    redeeming: false,
    referralLoading: false,
    referralUsersLoading: false,
    emotesLoading: false
});

const vcBalance = ref(0);
const activeCategory = ref('all');
const shopItems = ref([]);
const detailItem = ref(null);
const productQuantities = ref({});

// Wheel state
const wheelData = ref({ spins: 0, playedToday: 0 });
const wheelConfig = ref({});
const wheelPrizes = ref([]);

// Horizontal Case variables
const wheelNotice = ref('');
const wheelRewardResult = ref(null);
const showRewardModal = ref(false);

const wheelRotation = ref(0);
const wheelTransition = ref('none');

const openItemDetail = (item) => { detailItem.value = item; };
const closeItemDetail = () => { detailItem.value = null; };
const shopClasses = ref([]);
const transactions = ref([]);
const showTransactionHistory = ref(false);
const notice = ref('');
const emoteNotice = ref('');
const redeemCode = ref('');
const showRedeemPanel = ref(false);
const referralCode = ref('');
const showReferralPanel = ref(false);
const showReferralUsers = ref(false);
const referralStatus = ref({ hasRedeemed: false, referredBy: null });
const referralRewardData = ref(null);
const referralUsers = ref([]);
const referralMyCode = ref(0);
const emoteSearch = ref('');
const activeEmoteCategory = ref('emotes');
const emoteData = ref({
    emotes: [],
    dances: [],
    props: [],
    shared: [],
    expressions: [],
    walks: []
});
const incomingSharedRequest = ref(null);
const sharedRequestCountdown = ref(0);
let sharedCountdownInterval = null;
const profile = ref({
    name: 'Unknown',
    dbid: 0
});

const buttons = ref({
    settings: {
        label: 'Setari',
        icon: 'fas fa-cog',
        action: () => {
            if (typeof mp !== 'undefined') {
                mp.trigger('PauseMenu:OpenSettings');
            }
        }
    },
    harta: {
        label: 'Harta',
        icon: 'fas fa-map',
        action: () => {
            if (typeof mp !== 'undefined') {
                mp.trigger('PauseMenu:OpenMap');
            }
        }
    },
    inventar: {
        label: 'Inventar',
        icon: 'fas fa-box-open',
        action: () => {
            if (typeof mp !== 'undefined') {
                mp.trigger('PauseMenu:OpenInventory');
            }
        }
    },
    statistici: {
        label: 'Statistici',
        icon: 'fas fa-chart-bar',
        action: () => {
            if (typeof mp !== 'undefined') {
                mp.trigger('PauseMenu:OpenStats');
            }
        }
    },
    emotes: {
        label: 'Animatii',
        icon: 'fas fa-theater-masks',
        action: () => {
            state.value.activeTab = 'emotes';
            requestEmoteData();
            notice.value = '';
        }
    },
    shop: {
        label: 'Magazin',
        icon: 'fas fa-shopping-cart',
        action: () => {
            state.value.activeTab = 'shop';
            notice.value = '';
            requestShopData();
        }
    },
    wheel: {
        label: 'Roata',
        icon: 'fas fa-dharmachakra',
        action: () => {
            state.value.activeTab = 'wheel';
            requestWheelData();
        }
    }
});

const readableClass = (classId) => {
    const normalized = String(classId || '').toLowerCase();
    if (normalized === 'vc_pack') return 'Pachete VC';
    if (normalized === 'custom_vehicle') return 'Masini Custom';
    if (normalized === 'vip_grade') return 'Grade VIP';
    if (normalized === 'custom_house') return 'Case Custom';
    if (normalized === 'garage_slots') return 'Sloturi Garaj';
    return normalized;
};

const derivedCategories = computed(() => {
    if (Array.isArray(shopClasses.value) && shopClasses.value.length > 0) {
        return [{ id: 'all', label: 'Toate categoriile', count: shopItems.value.length }, ...shopClasses.value];
    }

    const counter = new Map();
    for (const product of shopItems.value) {
        const classId = String(product.class || 'misc');
        counter.set(classId, (counter.get(classId) || 0) + 1);
    }

    return [
        { id: 'all', label: 'Toate categoriile', count: shopItems.value.length },
        ...Array.from(counter.entries()).map(([id, count]) => ({ id, label: readableClass(id), count }))
    ];
});

const filteredShopItems = computed(() => {
    if (activeCategory.value === 'all') return shopItems.value;
    return shopItems.value.filter((item) => String(item.class || '') === activeCategory.value);
});

const currentCategoryLabel = computed(() => {
    if (activeCategory.value === 'all') return 'Toate Produsele';
    const cat = derivedCategories.value.find((entry) => entry.id === activeCategory.value);
    return cat ? cat.label : readableClass(activeCategory.value);
});

const tabTitle = computed(() => {
    if (state.value.activeTab === 'settings') return 'Setari Rapide';
    if (state.value.activeTab === 'stats') return 'Statistici';
    return 'Pagina';
});

const emoteCategoryLabels = {
    emotes: 'Emotes',
    dances: 'Dances',
    props: 'Props',
    shared: 'Shared',
    expressions: 'Expressions',
    walks: 'Walks'
};

const emoteCategories = computed(() => {
    return Object.keys(emoteData.value).map((key) => ({
        id: key,
        label: emoteCategoryLabels[key] || key,
        count: Array.isArray(emoteData.value[key]) ? emoteData.value[key].length : 0
    }));
});

const wheelConicGradient = computed(() => {
    if (!wheelPrizes.value.length) return 'transparent';
    const total = wheelPrizes.value.length;
    const segmentAngle = 360 / total;
    let gradient = 'conic-gradient(';
    wheelPrizes.value.forEach((prize, idx) => {
        const start = idx * segmentAngle;
        const end = (idx + 1) * segmentAngle;
        const color = (idx % 2 === 0 ? '#1b1e28' : '#141722');
        // Use hard stops with a tiny overlap to avoid sub-pixel blur
        gradient += `${color} ${start.toFixed(2)}deg ${(end + 0.1).toFixed(2)}deg${idx === total - 1 ? '' : ', '}`;
    });
    gradient += ')';
    return gradient;
});

const featuredVehicleIcon = computed(() => {
    const vehiclePrize = wheelPrizes.value.find(p => p.id === 'exclusive_car' || p.label?.toLowerCase().includes('masina') || p.label?.toLowerCase().includes('vehicle'));
    return vehiclePrize?.icon || 'assets/garages/AUDI.png';
});

const filteredEmoteItems = computed(() => {
    const category = String(activeEmoteCategory.value || 'emotes');
    const list = Array.isArray(emoteData.value[category]) ? emoteData.value[category] : [];
    const query = String(emoteSearch.value || '').trim().toLowerCase();
    if (!query) return list;
    return list.filter((entry) => {
        const name = String(entry.name || '').toLowerCase();
        const display = String(entry.displayName || '').toLowerCase();
        return name.includes(query) || display.includes(query);
    });
});

const sharedCountdownClass = computed(() => {
    const value = Number(sharedRequestCountdown.value || 0);
    if (value <= 3) return 'text-red-300';
    if (value <= 7) return 'text-yellow-300';
    return 'text-green-300';
});

const setActiveCategory = (id) => {
    activeCategory.value = id;
    showReferralUsers.value = false;
    showTransactionHistory.value = false;
};

const toggleTransactionHistory = () => {
    showTransactionHistory.value = !showTransactionHistory.value;
    if (showTransactionHistory.value) {
        showReferralUsers.value = false;
    }
};

const requestShopData = () => {
    state.value.loading = true;
    notice.value = '';
    if (typeof mp !== 'undefined') {
        mp.trigger('pausemenu:shop:requestData');
    }
};

// --- Wheel logic start ---
const requestWheelData = () => {
    wheelNotice.value = '';
    if (typeof mp !== 'undefined') {
        mp.trigger('pausemenu:wheel:getInfo');
    }
};

const spinWheel = (type) => {
    if (state.value.wheelSpinning) return;
    wheelNotice.value = '';
    state.value.wheelSpinning = true;
    showRewardModal.value = false;

    if (typeof mp !== 'undefined') {
        if (type === 'free') {
            mp.trigger('pausemenu:wheel:spinFree');
        } else {
            mp.trigger('pausemenu:wheel:spinPaid', type);
        }
    } else {
        // Dev test
        setTimeout(() => onWheelSpinResult(JSON.stringify({ success: true, prizeId: 'cash_30k' })), 500);
    }
};

const onWheelSpinResult = (payload) => {
    try {
        const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};
        if (!data.success) {
            wheelNotice.value = data.message || 'Eroare la invartire.';
            state.value.wheelSpinning = false;
            return;
        }

        const prizeIdx = wheelPrizes.value.findIndex(p => p.id === data.prizeId);
        if (prizeIdx === -1) {
            state.value.wheelSpinning = false;
            return;
        }

        const winningPrize = wheelPrizes.value[prizeIdx];
        wheelRewardResult.value = winningPrize;

        // Reset rotation if needed
        wheelTransition.value = 'none';
        const currentRotation = wheelRotation.value % 360;
        wheelRotation.value = currentRotation;

        setTimeout(() => {
            const segmentAngle = 360 / (wheelPrizes.value.length || 1);
            const extraRotations = 5; // Spins 5 times before landing

            // Calculate target angle to land the WINNING prize at the TOP (0 degrees)
            // The segments are rendered with `rotate((idx * segmentAngle) + (segmentAngle / 2))`
            // So to land prize `prizeIdx` at 0 deg, we need to rotate the wheel by `-(prizeIdx * segmentAngle + segmentAngle / 2)`
            const targetAngle = (360 * extraRotations) + (360 - (prizeIdx * segmentAngle + segmentAngle / 2));

            wheelTransition.value = 'transform 6s cubic-bezier(0.1, 0, 0.1, 1)';
            wheelRotation.value = targetAngle;
        }, 50);

        // Reload points just in case
        setTimeout(() => requestWheelData(), 1000);

    } catch (e) {
        wheelNotice.value = 'Eroare procesare wheel.';
        state.value.wheelSpinning = false;
    }
};

const onWheelSpinEnd = () => {
    if (!state.value.wheelSpinning) return;
    state.value.wheelSpinning = false;
    if (wheelRewardResult.value) {
        showRewardModal.value = true;
    }
};

const requestEmoteData = () => {
    state.value.emotesLoading = true;
    emoteNotice.value = '';
    if (typeof mp !== 'undefined') {
        mp.trigger('pausemenu:emotes:requestData');
    }
};

const clampQuantity = (value) => {
    const parsed = Number(value || 1);
    if (!Number.isFinite(parsed)) return 1;
    const intVal = Math.floor(parsed);
    if (intVal < 1) return 1;
    if (intVal > 100) return 100;
    return intVal;
};

const getProductQuantity = (product) => {
    const productId = Number(product?.id || 0);
    if (!productId) return 1;
    return clampQuantity(productQuantities.value[productId] || 1);
};

const setProductQuantity = (product, quantity) => {
    const productId = Number(product?.id || 0);
    if (!productId) return;
    productQuantities.value[productId] = clampQuantity(quantity);
};

const changeProductQuantity = (product, delta) => {
    const current = getProductQuantity(product);
    setProductQuantity(product, current + Number(delta || 0));
};

const buyProduct = (product, quantity = 1) => {
    if (!product || !product.id || state.value.buyingId) return;
    const safeQuantity = clampQuantity(quantity);
    state.value.buyingId = product.id;
    notice.value = '';
    if (typeof mp !== 'undefined') {
        mp.trigger('pausemenu:shop:buy', Number(product.id), safeQuantity);
    }
};

const redeemVcCode = () => {
    const code = String(redeemCode.value || '').trim().toUpperCase();
    if (!code) {
        notice.value = 'Introdu un cod de redeem.';
        return;
    }

    state.value.redeeming = true;
    notice.value = '';

    if (typeof mp !== 'undefined') {
        mp.trigger('pausemenu:shop:redeem', code);
    }
};

const redeemReferral = () => {
    const code = String(referralCode.value || '').trim();
    if (!code) {
        notice.value = 'Introdu un ID valid.';
        return;
    }

    state.value.referralLoading = true;
    notice.value = '';

    if (typeof mp !== 'undefined') {
        mp.trigger('pausemenu:referral:redeem', code);
    }
};

const requestReferralStatus = () => {
    if (typeof mp !== 'undefined') {
        mp.trigger('pausemenu:referral:getStatus');
    }
};

const requestReferralUsers = () => {
    state.value.referralUsersLoading = true;
    if (typeof mp !== 'undefined') {
        mp.trigger('pausemenu:referral:getMyUsers');
    }
};

const openReferralUsersPage = () => {
    showTransactionHistory.value = false;
    showReferralUsers.value = true;
    showRedeemPanel.value = false;
    showReferralPanel.value = false;
    requestReferralUsers();
};

const playEmote = (name) => {
    if (!name || state.value.emotesLoading) return;
    emoteNotice.value = '';
    if (typeof mp !== 'undefined') {
        if (String(activeEmoteCategory.value) === 'shared') {
            mp.trigger('pausemenu:emotes:requestShared', String(name));
            return;
        }
        mp.trigger('pausemenu:emotes:play', String(name));
    }
};

const stopEmote = () => {
    if (typeof mp !== 'undefined') {
        mp.trigger('pausemenu:emotes:stop');
    }
};

const respondSharedRequest = (accepted) => {
    if (typeof mp !== 'undefined') {
        mp.trigger('pausemenu:emotes:respondShared', Boolean(accepted));
    }
    if (sharedCountdownInterval) {
        clearInterval(sharedCountdownInterval);
        sharedCountdownInterval = null;
    }
    incomingSharedRequest.value = null;
    sharedRequestCountdown.value = 0;
};

const closeToRoot = () => {
    state.value.activeTab = 'none';
    showTransactionHistory.value = false;
    showReferralUsers.value = false;
    showRedeemPanel.value = false;
    showReferralPanel.value = false;
    showRewardModal.value = false;
    notice.value = '';
    emoteNotice.value = '';
    if (typeof mp !== 'undefined') {
        mp.trigger('PauseMenu:CloseShop');
    }
};

const closePauseMenu = () => {
    state.value.visible = false;
    state.value.activeTab = 'none';
    showTransactionHistory.value = false;
    showReferralUsers.value = false;
    showRedeemPanel.value = false;
    showReferralPanel.value = false;
    showRewardModal.value = false;
    referralRewardData.value = null;
    notice.value = '';
    emoteNotice.value = '';
    if (typeof mp !== 'undefined') {
        mp.trigger('pausemenu:close');
    }
};

const triggerTabPrimaryAction = () => {
    if (typeof mp === 'undefined') return;

    if (state.value.activeTab === 'settings') {
        mp.trigger('PauseMenu:OpenSettings');
        return;
    }

    if (state.value.activeTab === 'stats') {
        mp.trigger('PauseMenu:OpenStats');
        return;
    }

    if (state.value.activeTab === 'emotes') {
        mp.trigger('PauseMenu:OpenEmotes');
        notice.value = 'Animatii: deschidere trimisa catre client.';
    }
};

const onShopData = (payload) => {
    state.value.loading = false;
    try {
        const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};
        if (!data.success) {
            notice.value = data.message || 'Nu am putut incarca produsele.';
            return;
        }

        vcBalance.value = Number(data.vc || 0);
        shopClasses.value = Array.isArray(data.classes)
            ? data.classes.map((entry) => ({
                id: String(entry.id || ''),
                label: String(entry.label || readableClass(entry.id)),
                count: Number(entry.count || 0)
            }))
            : [];

        shopItems.value = Array.isArray(data.products)
            ? data.products.map((item) => ({
                id: Number(item.id || 0),
                title: String(item.title || 'Produs'),
                description: String(item.description || ''),
                details: item.details != null ? String(item.details) : '',
                class: String(item.class || 'misc'),
                vcPrice: Number(item.vcPrice || 0),
                image: String(item.image || ''),
                colors: item.colors || { primary: '#ff3251', secondary: '#11131a', accent: '#ffffff' },
                payload: item.payload || {}
            }))
            : [];

        const nextQuantities = {};
        for (const item of shopItems.value) {
            const id = Number(item.id || 0);
            if (!id) continue;
            nextQuantities[id] = clampQuantity(productQuantities.value[id] || 1);
        }
        productQuantities.value = nextQuantities;

        transactions.value = Array.isArray(data.transactions)
            ? data.transactions.map((entry) => ({
                id: String(entry.id || `${entry.type || 'trx'}-${Math.random()}`),
                type: String(entry.type || 'purchase'),
                title: String(entry.title || 'Tranzactie'),
                description: String(entry.description || ''),
                vcChange: Number(entry.vcChange || 0),
                status: String(entry.status || 'completed'),
                createdAt: entry.createdAt || null
            }))
            : [];

        activeCategory.value = 'all';
    } catch (error) {
        notice.value = 'Eroare la parsarea datelor de shop.';
    }
};

const onShopBuyResult = (payload) => {
    state.value.buyingId = null;
    try {
        const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};
        if (!data.success) {
            notice.value = data.message || 'Achizitie esuata.';
            if (typeof data.vc === 'number') vcBalance.value = Number(data.vc);
            return;
        }

        notice.value = data.message || 'Achizitie finalizata.';
        if (typeof data.vc === 'number') vcBalance.value = Number(data.vc);
        requestShopData();
    } catch {
        notice.value = 'Eroare la procesarea rezultatului.';
    }
};

const onShopRedeemResult = (payload) => {
    state.value.redeeming = false;

    try {
        const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};
        if (!data.success) {
            notice.value = data.message || 'Redeem esuat.';
            return;
        }

        notice.value = data.message || 'Cod redeem-uit cu succes.';
        if (typeof data.vc === 'number') {
            vcBalance.value = Number(data.vc);
        }
        redeemCode.value = '';
        showRedeemPanel.value = false;
        requestShopData();
    } catch {
        notice.value = 'Eroare la procesarea redeem-ului.';
    }
};

const onReferralResult = (payload) => {
    state.value.referralLoading = false;

    try {
        const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};
        if (!data.success) {
            notice.value = data.message || 'Eroare la activarea referralului.';
            return;
        }

        notice.value = data.message || 'Referral activat cu succes!';
        if (data.firstTime && data.rewards) {
            referralRewardData.value = data.rewards;
        }

        referralCode.value = '';
        showReferralPanel.value = false;
        requestReferralStatus();
    } catch {
        notice.value = 'Eroare la procesarea referralului.';
    }
};

const onReferralStatus = (payload) => {
    try {
        const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};
        referralStatus.value.hasRedeemed = data.hasRedeemed || false;
        referralStatus.value.referredBy = data.referredBy || null;
    } catch {
        referralStatus.value.hasRedeemed = false;
    }
};

const onReferralUsers = (payload) => {
    state.value.referralUsersLoading = false;

    try {
        const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};
        if (!data.success) {
            referralUsers.value = [];
            notice.value = data.message || 'Nu am putut incarca referral users.';
            return;
        }

        referralMyCode.value = Number(data.myCode || profile.value.dbid || 0);
        referralUsers.value = Array.isArray(data.users)
            ? data.users.map((entry) => ({
                id: Number(entry.id || 0),
                name: String(entry.name || 'Unknown'),
                usedAt: entry.usedAt || null,
                createdAt: entry.createdAt || null,
                boostActive: Boolean(entry.boostActive)
            }))
            : [];
    } catch {
        referralUsers.value = [];
        notice.value = 'Eroare la procesarea referral users.';
    }
};

const onWheelInfo = (payload) => {
    try {
        const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};
        if (data.success && data.wheelData) {
            wheelData.value = data.wheelData;
            wheelConfig.value = data.config || {};
            if (Array.isArray(data.config?.Prizes)) {
                wheelPrizes.value = data.config.Prizes;

                // Initialize default rotation
                if (wheelRotation.value === 0) {
                    wheelRotation.value = 0;
                    wheelTransition.value = 'none';
                }
            }
        }
    } catch (e) {
        wheelNotice.value = 'Eroare info roata.';
    }
};

const formatTransactionDate = (value) => {
    const date = new Date(value || Date.now());
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleString('ro-RO');
};

const onProfileUpdate = (payload) => {
    try {
        const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};
        profile.value = {
            name: String(data.name || 'Unknown'),
            dbid: Number(data.dbid || 0)
        };
    } catch {
        profile.value = { name: 'Unknown', dbid: 0 };
    }
};

const parsePayloadSafe = (payload) => {
    try {
        let data = payload;
        for (let i = 0; i < 3; i++) {
            if (typeof data !== 'string') break;
            data = JSON.parse(data);
        }
        return (data && typeof data === 'object') ? data : {};
    } catch {
        return null;
    }
};

const onEmotesData = (payload) => {
    console.log(payload)
    state.value.emotesLoading = false;
    const data = parsePayloadSafe(payload);
    if (!data) {
        emoteNotice.value = 'Eroare la parsarea catalogului de emote-uri.';
        return;
    }

    if (!data.success) {
        emoteNotice.value = data.message || 'Nu am putut incarca emote-urile.';
        return;
    }

    const categories = data.categories || {};
    emoteData.value = {
        emotes: Array.isArray(categories.emotes) ? categories.emotes : [],
        dances: Array.isArray(categories.dances) ? categories.dances : [],
        props: Array.isArray(categories.props) ? categories.props : [],
        shared: Array.isArray(categories.shared) ? categories.shared : [],
        expressions: Array.isArray(categories.expressions) ? categories.expressions : [],
        walks: Array.isArray(categories.walks) ? categories.walks : []
    };
};

const onEmotePlayResult = (payload) => {
    try {
        const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};
        emoteNotice.value = data.message || (data.success ? 'Actiune executata.' : 'Actiune esuata.');
    } catch {
        emoteNotice.value = 'Eroare la procesarea raspunsului emote.';
    }
};

const onSharedRequest = (payload) => {
    try {
        const data = typeof payload === 'string' ? JSON.parse(payload) : payload || {};
        const expiresAt = Number(data.expiresAt || (Date.now() + 15000));

        if (sharedCountdownInterval) {
            clearInterval(sharedCountdownInterval);
            sharedCountdownInterval = null;
        }

        incomingSharedRequest.value = {
            fromPlayerId: Number(data.fromPlayerId || 0),
            fromName: String(data.fromName || 'Unknown'),
            emoteName: String(data.emoteName || ''),
            displayName: String(data.displayName || 'Shared Emote'),
            expiresAt
        };

        const updateCountdown = () => {
            const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
            sharedRequestCountdown.value = remaining;
            if (remaining <= 0) {
                onSharedRequestClear();
            }
        };

        updateCountdown();
        sharedCountdownInterval = setInterval(updateCountdown, 250);
    } catch {
        incomingSharedRequest.value = null;
        sharedRequestCountdown.value = 0;
    }
};

const onSharedRequestClear = () => {
    if (sharedCountdownInterval) {
        clearInterval(sharedCountdownInterval);
        sharedCountdownInterval = null;
    }
    incomingSharedRequest.value = null;
    sharedRequestCountdown.value = 0;
};

const onEsc = (event) => {
    if (event.key !== 'Escape' || !state.value.visible) return;

    if (detailItem.value) {
        closeItemDetail();
        return;
    }

    if (state.value.activeTab !== 'none') {
        closeToRoot();
        return;
    }

    closePauseMenu();
};

const handlePauseMenuSetVisible = (visible) => {
    state.value.visible = Boolean(visible);
    if (!state.value.visible) {
        state.value.activeTab = 'none';
    }
};

const handlePauseMenuSetTab = (tab) => {
    state.value.activeTab = String(tab || 'none');
    if (state.value.activeTab === 'emotes') {
        requestEmoteData();
    }
};

onMounted(() => {
    window.addEventListener('keydown', onEsc);

    if (typeof mp !== 'undefined') {
        mp.events.add('PauseMenu:SetVisible', handlePauseMenuSetVisible);
        mp.events.add('PauseMenu:SetTab', handlePauseMenuSetTab);

        mp.events.add('PauseMenu:SetProfile', onProfileUpdate);
        mp.events.add('PauseMenu:ShopData', onShopData);
        mp.events.add('PauseMenu:ShopBuyResult', onShopBuyResult);
        mp.events.add('PauseMenu:ShopRedeemResult', onShopRedeemResult);
        mp.events.add('PauseMenu:ReferralResult', onReferralResult);
        mp.events.add('PauseMenu:ReferralStatus', onReferralStatus);
        mp.events.add('PauseMenu:ReferralUsers', onReferralUsers);
        mp.events.add('PauseMenu:EmotesData', onEmotesData);
        mp.events.add('PauseMenu:EmotePlayResult', onEmotePlayResult);
        mp.events.add('PauseMenu:SharedRequest', onSharedRequest);
        mp.events.add('PauseMenu:SharedRequestClear', onSharedRequestClear);

        mp.events.add('PauseMenu:WheelInfo', onWheelInfo);
        mp.events.add('PauseMenu:WheelSpinResult', onWheelSpinResult);
    }
});

onUnmounted(() => {
    window.removeEventListener('keydown', onEsc);

    if (sharedCountdownInterval) {
        clearInterval(sharedCountdownInterval);
        sharedCountdownInterval = null;
    }

    if (typeof mp !== 'undefined') {
        mp.events.remove('PauseMenu:SetVisible', handlePauseMenuSetVisible);
        mp.events.remove('PauseMenu:SetTab', handlePauseMenuSetTab);
        mp.events.remove('PauseMenu:SetProfile', onProfileUpdate);
        mp.events.remove('PauseMenu:ShopData', onShopData);
        mp.events.remove('PauseMenu:ShopBuyResult', onShopBuyResult);
        mp.events.remove('PauseMenu:ShopRedeemResult', onShopRedeemResult);
        mp.events.remove('PauseMenu:ReferralResult', onReferralResult);
        mp.events.remove('PauseMenu:ReferralStatus', onReferralStatus);
        mp.events.remove('PauseMenu:ReferralUsers', onReferralUsers);
        mp.events.remove('PauseMenu:EmotesData', onEmotesData);
        mp.events.remove('PauseMenu:EmotePlayResult', onEmotePlayResult);
        mp.events.remove('PauseMenu:SharedRequest', onSharedRequest);
        mp.events.remove('PauseMenu:SharedRequestClear', onSharedRequestClear);

        mp.events.remove('PauseMenu:WheelInfo', onWheelInfo);
        mp.events.remove('PauseMenu:WheelSpinResult', onWheelSpinResult);
    }
});
</script>
<style scoped>
/* Markdown content in item detail modal */
.prose-detail :deep(h1),
.prose-detail :deep(h2),
.prose-detail :deep(h3) {
    color: #fff;
    font-weight: 800;
    margin: 1rem 0 0.4rem;
    line-height: 1.25;
}

.prose-detail :deep(h1) {
    font-size: 1.25rem;
}

.prose-detail :deep(h2) {
    font-size: 1.05rem;
}

.prose-detail :deep(h3) {
    font-size: 0.95rem;
    color: rgba(255, 255, 255, 0.85);
}

.prose-detail :deep(p) {
    margin: 0.45rem 0;
}

.prose-detail :deep(ul),
.prose-detail :deep(ol) {
    padding-left: 1.3rem;
    margin: 0.5rem 0;
}

.prose-detail :deep(li) {
    margin: 0.25rem 0;
}

.prose-detail :deep(ul li)::marker {
    color: #ff3251;
}

.prose-detail :deep(ol li)::marker {
    color: #ff3251;
}

.prose-detail :deep(strong) {
    color: #fff;
    font-weight: 700;
}

.prose-detail :deep(em) {
    color: rgba(255, 255, 255, 0.65);
}

.prose-detail :deep(code) {
    background: rgba(255, 50, 81, 0.12);
    color: #ff7a8a;
    padding: 0.1em 0.4em;
    border-radius: 4px;
    font-size: 0.85em;
}

.prose-detail :deep(blockquote) {
    border-left: 3px solid #ff3251;
    padding-left: 0.85rem;
    color: rgba(255, 255, 255, 0.55);
    margin: 0.6rem 0;
}

.prose-detail :deep(hr) {
    border: none;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    margin: 0.75rem 0;
}

.prose-detail :deep(a) {
    color: #ff3251;
    text-decoration: underline;
}
</style>
