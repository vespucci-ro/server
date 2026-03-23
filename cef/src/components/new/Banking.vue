<template>
    <Transition appear enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 scale-95 translate-y-4" enter-to-class="opacity-100 scale-100 translate-y-0"
        leave-active-class="transition-all duration-200 ease-in" leave-from-class="opacity-100 scale-100 translate-y-0"
        leave-to-class="opacity-0 scale-95 translate-y-4">
        <div class="fixed inset-0 w-full h-full z-[1000] bg-zinc-950/70 flex items-center justify-center select-none">

            <!-- Main Container -->
            <div class="relative w-[76vw] h-[84vh] bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden">

                <!-- Header -->
                <div class="w-full bg-[#ff3251] px-6 py-3 flex items-center justify-between flex-shrink-0">
                    <div class="flex items-center gap-3">
                        <i class="fas fa-building-columns text-white text-xl"></i>
                        <div>
                            <p class="text-white font-montserrat font-bold text-lg leading-none">Vespucci National Bank
                            </p>
                            <p class="text-white/70 font-montserrat text-xs">Bine ai venit, {{ playerName }}</p>
                        </div>
                    </div>
                    <!-- Tab Switcher in header -->
                    <div class="flex items-center gap-1 bg-black/20 rounded-lg p-1">
                        <button @click="activeTab = 'overview'"
                            :class="['px-4 py-1.5 rounded-md font-montserrat text-sm font-semibold transition-all', activeTab === 'overview' ? 'bg-white text-[#ff3251]' : 'text-white/70 hover:text-white']">
                            <i class="fas fa-chart-line mr-1.5 text-xs"></i>Acasa
                        </button>
                        <button @click="activeTab = 'transactions'"
                            :class="['px-4 py-1.5 rounded-md font-montserrat text-sm font-semibold transition-all', activeTab === 'transactions' ? 'bg-white text-[#ff3251]' : 'text-white/70 hover:text-white']">
                            <i class="fas fa-list mr-1.5 text-xs"></i>Tranzactii
                            <span v-if="transactions.length"
                                class="ml-1.5 bg-white/20 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">{{
                                transactions.length }}</span>
                        </button>
                    </div>
                    <button @click="closeBanking"
                        class="text-white hover:text-white/70 transition-colors w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10">
                        <i class="fas fa-times text-lg"></i>
                    </button>
                </div>

                <!-- Body -->
                <div class="flex flex-row flex-1 overflow-hidden">

                    <!-- Sidebar -->
                    <div
                        class="w-[210px] bg-zinc-800/50 border-r border-zinc-700/50 flex flex-col py-4 px-3 gap-1 flex-shrink-0">
                        <!-- Balance Cards -->
                        <div class="flex flex-col gap-2 mb-4">
                            <div class="bg-zinc-900/80 rounded-lg p-3 border border-zinc-700/50">
                                <p class="text-white/40 font-montserrat text-[10px] uppercase tracking-wider mb-0.5">
                                    Cont bancar</p>
                                <p class="text-white font-montserrat font-bold text-lg">${{ formatMoney(bankBalance) }}
                                </p>
                            </div>
                            <div class="bg-zinc-900/80 rounded-lg p-3 border border-zinc-700/50">
                                <p class="text-white/40 font-montserrat text-[10px] uppercase tracking-wider mb-0.5">
                                    Cash</p>
                                <p class="text-emerald-400 font-montserrat font-bold text-lg">${{
                                    formatMoney(cashBalance) }}</p>
                            </div>
                        </div>

                        <p class="text-white/30 font-montserrat text-[10px] uppercase tracking-widest px-2 mb-1">
                            Operatiuni</p>

                        <button @click="openModal('withdraw')"
                            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/70 hover:text-white hover:bg-[#ff3251]/10 hover:border-[#ff3251]/30 border border-transparent transition-all group">
                            <div
                                class="w-7 h-7 rounded-md bg-zinc-700/60 group-hover:bg-[#ff3251]/20 flex items-center justify-center transition-colors flex-shrink-0">
                                <i
                                    class="fas fa-arrow-up-from-bracket text-xs text-white/50 group-hover:text-[#ff3251]"></i>
                            </div>
                            <span class="font-montserrat text-sm font-medium">Retragere</span>
                        </button>
                        <button @click="openModal('deposit')"
                            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/70 hover:text-white hover:bg-[#ff3251]/10 hover:border-[#ff3251]/30 border border-transparent transition-all group">
                            <div
                                class="w-7 h-7 rounded-md bg-zinc-700/60 group-hover:bg-[#ff3251]/20 flex items-center justify-center transition-colors flex-shrink-0">
                                <i
                                    class="fas fa-arrow-down-to-bracket text-xs text-white/50 group-hover:text-[#ff3251]"></i>
                            </div>
                            <span class="font-montserrat text-sm font-medium">Depunere</span>
                        </button>
                        <button @click="openModal('transfer')"
                            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/70 hover:text-white hover:bg-[#ff3251]/10 hover:border-[#ff3251]/30 border border-transparent transition-all group">
                            <div
                                class="w-7 h-7 rounded-md bg-zinc-700/60 group-hover:bg-[#ff3251]/20 flex items-center justify-center transition-colors flex-shrink-0">
                                <i class="fas fa-right-left text-xs text-white/50 group-hover:text-[#ff3251]"></i>
                            </div>
                            <span class="font-montserrat text-sm font-medium">Transfer</span>
                        </button>

                        <div class="flex-1"></div>

                        <button @click="closeBanking"
                            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/40 hover:text-white hover:bg-red-500/10 border border-transparent hover:border-red-500/30 transition-all group mt-2">
                            <div
                                class="w-7 h-7 rounded-md bg-zinc-700/60 group-hover:bg-red-500/20 flex items-center justify-center transition-colors flex-shrink-0">
                                <i class="fas fa-right-from-bracket text-xs text-white/30 group-hover:text-red-400"></i>
                            </div>
                            <span class="font-montserrat text-sm">Inchide</span>
                        </button>
                    </div>

                    <!-- Main Content -->
                    <div class="flex-1 flex flex-col overflow-hidden">

                        <!-- ===== TAB: OVERVIEW ===== -->
                        <div v-if="activeTab === 'overview'"
                            class="flex-1 flex flex-col overflow-y-auto custom-scrollbar p-5 gap-4">

                            <!-- Stat Cards -->
                            <div class="grid grid-cols-4 gap-3 flex-shrink-0">
                                <div
                                    class="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-4 flex items-center gap-3">
                                    <div
                                        class="w-9 h-9 rounded-lg bg-[#ff3251]/15 flex items-center justify-center flex-shrink-0">
                                        <i class="fas fa-building-columns text-[#ff3251] text-xs"></i>
                                    </div>
                                    <div>
                                        <p class="text-white/40 font-montserrat text-[9px] uppercase tracking-wider">
                                            Cont bancar</p>
                                        <p class="text-white font-montserrat font-bold text-sm">${{
                                            formatMoney(bankBalance) }}</p>
                                    </div>
                                </div>
                                <div
                                    class="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-4 flex items-center gap-3">
                                    <div
                                        class="w-9 h-9 rounded-lg bg-emerald-500/15 flex items-center justify-center flex-shrink-0">
                                        <i class="fas fa-money-bill-wave text-emerald-400 text-xs"></i>
                                    </div>
                                    <div>
                                        <p class="text-white/40 font-montserrat text-[9px] uppercase tracking-wider">
                                            Cash</p>
                                        <p class="text-emerald-400 font-montserrat font-bold text-sm">${{
                                            formatMoney(cashBalance) }}</p>
                                    </div>
                                </div>
                                <div
                                    class="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-4 flex items-center gap-3">
                                    <div
                                        class="w-9 h-9 rounded-lg bg-blue-500/15 flex items-center justify-center flex-shrink-0">
                                        <i class="fas fa-wallet text-blue-400 text-xs"></i>
                                    </div>
                                    <div>
                                        <p class="text-white/40 font-montserrat text-[9px] uppercase tracking-wider">
                                            Total avere</p>
                                        <p class="text-blue-400 font-montserrat font-bold text-sm">${{
                                            formatMoney(bankBalance + cashBalance) }}</p>
                                    </div>
                                </div>
                                <div
                                    class="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-4 flex items-center gap-3">
                                    <div
                                        class="w-9 h-9 rounded-lg bg-amber-500/15 flex items-center justify-center flex-shrink-0">
                                        <i class="fas fa-receipt text-amber-400 text-xs"></i>
                                    </div>
                                    <div>
                                        <p class="text-white/40 font-montserrat text-[9px] uppercase tracking-wider">
                                            Tranzactii</p>
                                        <p class="text-amber-400 font-montserrat font-bold text-sm">{{
                                            transactions.length }}</p>
                                    </div>
                                </div>
                            </div>

                            <!-- Charts Row -->
                            <div class="grid grid-cols-[1fr_220px] gap-4 flex-shrink-0">

                                <!-- Bar Chart: Last 7 days -->
                                <div class="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-4">
                                    <div class="flex items-center justify-between mb-4">
                                        <p class="text-white font-montserrat font-semibold text-sm">Activitate (ultimele
                                            7 zile)</p>
                                        <div class="flex items-center gap-3">
                                            <div class="flex items-center gap-1.5">
                                                <div class="w-2.5 h-2.5 rounded-sm bg-emerald-500/70"></div>
                                                <span class="text-white/40 font-montserrat text-[10px]">Intrari</span>
                                            </div>
                                            <div class="flex items-center gap-1.5">
                                                <div class="w-2.5 h-2.5 rounded-sm bg-red-500/70"></div>
                                                <span class="text-white/40 font-montserrat text-[10px]">Iesiri</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="flex items-end gap-2 h-24">
                                        <div v-for="(day, i) in chartBars" :key="i"
                                            class="flex flex-col items-center gap-1 flex-1">
                                            <div class="w-full flex gap-0.5 items-end" style="height: 80px;">
                                                <!-- Income bar -->
                                                <div class="flex-1 rounded-t-sm bg-emerald-500/60 hover:bg-emerald-500/90 transition-all relative group"
                                                    :style="{ height: (day.incomeH || 2) + 'px' }">
                                                    <div v-if="day.income > 0"
                                                        class="absolute -top-6 left-1/2 -translate-x-1/2 bg-zinc-700 text-white text-[9px] font-montserrat px-1.5 py-0.5 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
                                                        +${{ formatMoney(day.income) }}
                                                    </div>
                                                </div>
                                                <!-- Expense bar -->
                                                <div class="flex-1 rounded-t-sm bg-red-500/60 hover:bg-red-500/90 transition-all relative group"
                                                    :style="{ height: (day.expenseH || 2) + 'px' }">
                                                    <div v-if="day.expense > 0"
                                                        class="absolute -top-6 left-1/2 -translate-x-1/2 bg-zinc-700 text-white text-[9px] font-montserrat px-1.5 py-0.5 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
                                                        -${{ formatMoney(day.expense) }}
                                                    </div>
                                                </div>
                                            </div>
                                            <span class="text-white/30 font-montserrat text-[9px]">{{ day.label
                                                }}</span>
                                        </div>
                                    </div>
                                </div>

                                <!-- Donut Chart: Income vs Expense -->
                                <div
                                    class="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-4 flex flex-col items-center">
                                    <p class="text-white font-montserrat font-semibold text-sm mb-3 self-start">
                                        Distributie</p>
                                    <div class="relative">
                                        <svg width="110" height="110" viewBox="0 0 110 110">
                                            <!-- Track -->
                                            <circle cx="55" cy="55" r="42" fill="none" stroke="#3f3f46"
                                                stroke-width="14" />
                                            <!-- Income arc (green) -->
                                            <circle cx="55" cy="55" r="42" fill="none" stroke="#10b981"
                                                stroke-width="14" :stroke-dasharray="`${incomeArc} ${circumference}`"
                                                stroke-dashoffset="0" stroke-linecap="round"
                                                transform="rotate(-90 55 55)"
                                                style="transition: stroke-dasharray 0.6s ease" />
                                            <!-- Expense arc (red) -->
                                            <circle cx="55" cy="55" r="42" fill="none" stroke="#ef4444"
                                                stroke-width="14" :stroke-dasharray="`${expenseArc} ${circumference}`"
                                                :stroke-dashoffset="`-${incomeArc}`" stroke-linecap="round"
                                                transform="rotate(-90 55 55)"
                                                style="transition: stroke-dasharray 0.6s ease" />
                                        </svg>
                                        <!-- Center text -->
                                        <div class="absolute inset-0 flex flex-col items-center justify-center">
                                            <span class="text-white font-montserrat font-bold text-base leading-none">{{
                                                incomePercent }}%</span>
                                            <span class="text-white/30 font-montserrat text-[9px]">intrari</span>
                                        </div>
                                    </div>
                                    <div class="flex flex-col gap-1.5 w-full mt-3">
                                        <div class="flex items-center justify-between">
                                            <div class="flex items-center gap-1.5">
                                                <div class="w-2 h-2 rounded-full bg-emerald-500"></div>
                                                <span class="text-white/50 font-montserrat text-[10px]">Intrari</span>
                                            </div>
                                            <span
                                                class="text-emerald-400 font-montserrat text-[11px] font-semibold">+${{
                                                formatMoney(totalIncome) }}</span>
                                        </div>
                                        <div class="flex items-center justify-between">
                                            <div class="flex items-center gap-1.5">
                                                <div class="w-2 h-2 rounded-full bg-red-500"></div>
                                                <span class="text-white/50 font-montserrat text-[10px]">Iesiri</span>
                                            </div>
                                            <span class="text-red-400 font-montserrat text-[11px] font-semibold">-${{
                                                formatMoney(totalExpense) }}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Quick Actions -->
                            <!-- <div class="flex-shrink-0">
                                <p class="text-white/30 font-montserrat text-[10px] uppercase tracking-widest mb-2">Actiuni rapide</p>
                                <div class="grid grid-cols-6 gap-2">
                                    <button v-for="(action, i) in quickActions" :key="i"
                                        @click="quickAction(action.type, action.amount)"
                                        :class="[
                                            'rounded-lg py-2.5 px-1 text-center transition-all border font-montserrat text-xs font-semibold',
                                            action.type === 'withdraw'
                                                ? 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20 hover:border-red-500/40'
                                                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500/40'
                                        ]">
                                        <i :class="action.type === 'withdraw' ? 'fas fa-minus' : 'fas fa-plus'" class="block mb-0.5 text-[10px]"></i>
                                        ${{ action.label }}
                                    </button>
                                </div>
                            </div> -->

                            <!-- Recent Transactions (last 5) -->
                            <div class="flex flex-col flex-shrink-0">
                                <div class="flex items-center justify-between mb-2">
                                    <p class="text-white/30 font-montserrat text-[10px] uppercase tracking-widest">
                                        Tranzactii recente</p>
                                    <button @click="activeTab = 'transactions'"
                                        class="text-[#ff3251] font-montserrat text-[10px] hover:underline">Vezi toate
                                        →</button>
                                </div>
                                <div class="flex flex-col gap-1">
                                    <div v-for="(t, i) in recentTransactions" :key="i"
                                        class="flex items-center justify-between px-3 py-2 rounded-lg bg-zinc-800/40 hover:bg-zinc-800/70 border border-zinc-700/20 transition-colors">
                                        <div class="flex items-center gap-2.5 min-w-0">
                                            <div
                                                :class="['w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0', isDebit(t.type) ? 'bg-red-500/15' : 'bg-emerald-500/15']">
                                                <i
                                                    :class="['text-[10px]', isDebit(t.type) ? 'fas fa-arrow-up text-red-400' : 'fas fa-arrow-down text-emerald-400']"></i>
                                            </div>
                                            <span class="text-white/70 font-montserrat text-xs truncate">{{
                                                t.description }}</span>
                                        </div>
                                        <div class="flex items-center gap-3 flex-shrink-0">
                                            <span class="text-white/25 font-montserrat text-[10px]">{{
                                                formatDate(t.date) }}</span>
                                            <span
                                                :class="['font-montserrat text-xs font-semibold w-20 text-right', isDebit(t.type) ? 'text-red-400' : 'text-emerald-400']">
                                                {{ isDebit(t.type) ? '-' : '+' }}${{ formatMoney(t.amount) }}
                                            </span>
                                        </div>
                                    </div>
                                    <div v-if="transactions.length === 0" class="flex items-center justify-center py-6">
                                        <span class="text-white/20 font-montserrat text-xs">Nicio tranzactie
                                            recenta.</span>
                                    </div>
                                </div>
                            </div>

                        </div>

                        <!-- ===== TAB: TRANSACTIONS ===== -->
                        <div v-else class="flex-1 flex flex-col overflow-hidden p-5 gap-3">

                            <!-- Search + Filters -->
                            <div class="flex items-center gap-3 flex-shrink-0">
                                <div class="relative flex-1">
                                    <i
                                        class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-white/25 text-xs"></i>
                                    <input v-model="searchQuery" type="text"
                                        class="w-full bg-zinc-800/60 border border-zinc-700/40 rounded-lg pl-8 pr-3 py-2 text-white outline-none focus:border-[#ff3251]/50 focus:ring-1 focus:ring-[#ff3251]/20 transition-all font-montserrat text-sm placeholder:text-white/20"
                                        placeholder="Cauta tranzactie..." />
                                </div>
                                <div
                                    class="flex items-center gap-1 bg-zinc-800/60 border border-zinc-700/40 rounded-lg p-1">
                                    <button v-for="f in txFilters" :key="f.key" @click="txFilter = f.key"
                                        :class="['px-3 py-1 rounded-md font-montserrat text-xs font-semibold transition-all', txFilter === f.key ? 'bg-[#ff3251] text-white' : 'text-white/40 hover:text-white']">
                                        {{ f.label }}
                                    </button>
                                </div>
                                <span class="text-white/20 font-montserrat text-xs flex-shrink-0">{{
                                    filteredTransactions.length }} rezultate</span>
                            </div>

                            <!-- Table Header -->
                            <div
                                class="grid grid-cols-[1fr_auto_auto] gap-3 px-3 py-2 bg-zinc-800/30 rounded-t-lg border border-zinc-700/30 border-b-0 flex-shrink-0">
                                <span
                                    class="text-white/30 font-montserrat text-[10px] uppercase tracking-wider">Descriere</span>
                                <span
                                    class="text-white/30 font-montserrat text-[10px] uppercase tracking-wider text-right w-36">Data</span>
                                <span
                                    class="text-white/30 font-montserrat text-[10px] uppercase tracking-wider text-right w-24">Suma</span>
                            </div>

                            <!-- Rows -->
                            <div
                                class="flex-1 overflow-y-auto border border-zinc-700/30 border-t-0 rounded-b-lg custom-scrollbar">
                                <div v-for="(t, i) in filteredTransactions" :key="i"
                                    class="grid grid-cols-[1fr_auto_auto] gap-3 px-3 py-2.5 border-b border-zinc-700/20 last:border-b-0 hover:bg-zinc-800/40 transition-colors items-center"
                                    :class="i % 2 === 0 ? 'bg-zinc-800/10' : ''">
                                    <div class="flex items-center gap-2.5 min-w-0">
                                        <div
                                            :class="['w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0', isDebit(t.type) ? 'bg-red-500/15' : 'bg-emerald-500/15']">
                                            <i
                                                :class="['text-[10px]', isDebit(t.type) ? 'fas fa-arrow-up text-red-400' : 'fas fa-arrow-down text-emerald-400']"></i>
                                        </div>
                                        <span class="text-white/80 font-montserrat text-sm truncate">{{ t.description
                                            }}</span>
                                    </div>
                                    <span class="text-white/30 font-montserrat text-xs w-36 text-right">{{
                                        formatDate(t.date) }}</span>
                                    <span
                                        :class="['font-montserrat text-sm font-semibold w-24 text-right', isDebit(t.type) ? 'text-red-400' : 'text-emerald-400']">
                                        {{ isDebit(t.type) ? '-' : '+' }}${{ formatMoney(t.amount) }}
                                    </span>
                                </div>
                                <div v-if="filteredTransactions.length === 0"
                                    class="flex flex-col items-center justify-center py-16 gap-3">
                                    <i class="fas fa-receipt text-white/10 text-4xl"></i>
                                    <span class="text-white/30 font-montserrat text-sm">Nicio tranzactie gasita.</span>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            <!-- Modal Overlay -->
            <Transition enter-active-class="transition-all duration-200 ease-out" enter-from-class="opacity-0 scale-95"
                enter-to-class="opacity-100 scale-100" leave-active-class="transition-all duration-150 ease-in"
                leave-from-class="opacity-100 scale-100" leave-to-class="opacity-0 scale-95">
                <div v-if="activeModal"
                    class="absolute inset-0 z-50 flex items-center justify-center bg-black/60 rounded-xl">
                    <div
                        class="w-[380px] bg-zinc-900 border border-zinc-700/50 rounded-xl shadow-2xl flex flex-col overflow-hidden">
                        <div class="bg-[#ff3251] px-5 py-3 flex items-center justify-between">
                            <div class="flex items-center gap-2.5">
                                <i :class="modalIcon" class="text-white text-sm"></i>
                                <span class="text-white font-montserrat font-bold text-base">{{ modalTitle }}</span>
                            </div>
                            <button @click="closeModal"
                                class="text-white/70 hover:text-white transition-colors w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/10">
                                <i class="fas fa-times text-sm"></i>
                            </button>
                        </div>
                        <div class="p-5 flex flex-col gap-4">
                            <div class="flex flex-col gap-1.5">
                                <label class="text-white/50 font-montserrat text-xs uppercase tracking-wider">Suma
                                    ($)</label>
                                <div class="relative">
                                    <i
                                        class="fas fa-dollar-sign absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm"></i>
                                    <input v-model="modalAmount" type="number"
                                        class="w-full bg-zinc-800 border border-zinc-700/50 rounded-lg pl-9 pr-3 py-2.5 text-white outline-none focus:border-[#ff3251]/50 focus:ring-1 focus:ring-[#ff3251]/20 transition-all font-montserrat text-base placeholder:text-white/15"
                                        placeholder="0.00" />
                                </div>
                            </div>
                            <div v-if="activeModal === 'transfer'" class="flex flex-col gap-1.5">
                                <label class="text-white/50 font-montserrat text-xs uppercase tracking-wider">Destinatar
                                    (Nume sau ID)</label>
                                <div class="relative">
                                    <i
                                        class="fas fa-user absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm"></i>
                                    <input v-model="targetId" type="text"
                                        class="w-full bg-zinc-800 border border-zinc-700/50 rounded-lg pl-9 pr-3 py-2.5 text-white outline-none focus:border-[#ff3251]/50 focus:ring-1 focus:ring-[#ff3251]/20 transition-all font-montserrat text-base placeholder:text-white/15"
                                        placeholder="ex: Ion Popescu / 5" />
                                </div>
                            </div>
                            <div
                                class="bg-zinc-800/60 rounded-lg px-3 py-2 flex justify-between border border-zinc-700/30">
                                <span class="text-white/30 font-montserrat text-xs">Disponibil</span>
                                <span class="text-white/60 font-montserrat text-xs font-semibold">
                                    {{ activeModal === 'withdraw' ? '$' + formatMoney(bankBalance) : '$' +
                                    formatMoney(cashBalance) }}
                                </span>
                            </div>
                            <div class="flex gap-2 pt-1">
                                <button @click="processAction"
                                    class="flex-1 py-2.5 bg-[#ff3251] hover:brightness-110 active:scale-[0.98] rounded-lg text-white font-montserrat font-bold text-sm transition-all shadow-lg shadow-[#ff3251]/20">
                                    Confirma
                                </button>
                                <button @click="closeModal"
                                    class="flex-1 py-2.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/50 active:scale-[0.98] rounded-lg text-white/60 hover:text-white font-montserrat text-sm transition-all">
                                    Anuleaza
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </Transition>

        </div>
    </Transition>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';

const props = defineProps({
    bankingData: { type: [String, Object], default: null },
    bankingHistory: { type: [String, Array], default: null },
    openNonce: { type: Number, default: 0 }
});

const emit = defineEmits(['request-close']);
const mp = window.mp || { events: { add: () => { }, call: () => { } }, trigger: () => { } };

// ── State ──────────────────────────────────────────────
const bankBalance = ref(0);
const cashBalance = ref(0);
const playerName = ref('Unknown');
const transactions = ref([]);

const activeTab = ref('overview');   // 'overview' | 'transactions'
const activeModal = ref(null);
const modalAmount = ref('');
const targetId = ref('');

const searchQuery = ref('');
const txFilter = ref('all');  // 'all' | 'income' | 'expense'

const txFilters = [
    { key: 'all', label: 'Toate' },
    { key: 'income', label: 'Intrari' },
    { key: 'expense', label: 'Iesiri' },
];

// ── Quick Actions ───────────────────────────────────────
const quickActions = [
    { type: 'withdraw', amount: 100, label: '100' },
    { type: 'withdraw', amount: 1000, label: '1K' },
    { type: 'withdraw', amount: 10000, label: '10K' },
    { type: 'deposit', amount: 100, label: '100' },
    { type: 'deposit', amount: 1000, label: '1K' },
    { type: 'deposit', amount: 10000, label: '10K' },
];

// ── Helpers ─────────────────────────────────────────────
const isDebit = (type) => type === 'withdraw' || type === 'transfer_sent';

const formatMoney = (amount) =>
    Number(amount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const formatDate = (dateString) =>
    new Date(dateString).toLocaleString('ro-RO', { hour12: false });

// ── Filtered Transactions ───────────────────────────────
const filteredTransactions = computed(() => {
    return transactions.value.filter(t => {
        const matchesFilter =
            txFilter.value === 'all' ||
            (txFilter.value === 'income' && !isDebit(t.type)) ||
            (txFilter.value === 'expense' && isDebit(t.type));
        const query = searchQuery.value.toLowerCase();
        const matchesSearch = !query || (t.description || '').toLowerCase().includes(query);
        return matchesFilter && matchesSearch;
    });
});

const recentTransactions = computed(() => transactions.value.slice(0, 5));

// ── Totals ───────────────────────────────────────────────
const totalIncome = computed(() => transactions.value.filter(t => !isDebit(t.type)).reduce((s, t) => s + (t.amount || 0), 0));
const totalExpense = computed(() => transactions.value.filter(t => isDebit(t.type)).reduce((s, t) => s + (t.amount || 0), 0));

// ── Donut Chart ──────────────────────────────────────────
const circumference = 2 * Math.PI * 42; // r = 42

const incomeArc = computed(() => {
    const total = totalIncome.value + totalExpense.value;
    if (total === 0) return 0;
    return (totalIncome.value / total) * circumference;
});
const expenseArc = computed(() => circumference - incomeArc.value);
const incomePercent = computed(() => {
    const total = totalIncome.value + totalExpense.value;
    if (total === 0) return 0;
    return Math.round((totalIncome.value / total) * 100);
});

// ── Bar Chart (last 7 days) ───────────────────────────────
const BAR_MAX_H = 80;

const chartBars = computed(() => {
    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        days.push({
            label: d.toLocaleDateString('ro-RO', { weekday: 'short' }),
            dateStr: d.toDateString(),
            income: 0,
            expense: 0,
        });
    }
    transactions.value.forEach(t => {
        const tStr = new Date(t.date).toDateString();
        const day = days.find(d => d.dateStr === tStr);
        if (!day) return;
        if (isDebit(t.type)) day.expense += t.amount || 0;
        else day.income += t.amount || 0;
    });
    const maxVal = Math.max(...days.map(d => Math.max(d.income, d.expense)), 1);
    return days.map(d => ({
        label: d.label,
        income: d.income,
        expense: d.expense,
        incomeH: (d.income / maxVal) * BAR_MAX_H,
        expenseH: (d.expense / maxVal) * BAR_MAX_H,
    }));
});

// ── Modal ────────────────────────────────────────────────
const modalTitle = computed(() => ({
    withdraw: 'Retragere Bancara',
    deposit: 'Depunere Bancara',
    transfer: 'Transfer Bancar',
}[activeModal.value] || ''));

const modalIcon = computed(() => ({
    withdraw: 'fas fa-arrow-up-from-bracket',
    deposit: 'fas fa-arrow-down-to-bracket',
    transfer: 'fas fa-right-left',
}[activeModal.value] || ''));

const openModal = (type) => { activeModal.value = type; modalAmount.value = ''; targetId.value = ''; };
const closeModal = () => { activeModal.value = null; };

const closeBanking = () => { mp.trigger('banking:close'); emit('request-close'); };

const processAction = () => {
    if (!modalAmount.value || modalAmount.value <= 0) return;
    const amount = parseInt(modalAmount.value);
    const action = activeModal.value;
    closeModal();
    if (action === 'withdraw') mp.trigger('banking:withdraw', amount);
    else if (action === 'deposit') mp.trigger('banking:deposit', amount);
    else if (action === 'transfer' && targetId.value) mp.trigger('banking:transfer', amount, targetId.value);
};

const quickAction = (type, amount) => {
    if (type === 'withdraw') mp.trigger('banking:withdraw', amount);
    else mp.trigger('banking:deposit', amount);
};

// ── Data Handlers ────────────────────────────────────────
const handleUpdate = (data) => {
    data = typeof data === 'string' ? JSON.parse(data) : data;
    if (!data) return;
    if (typeof data.bank === 'number') bankBalance.value = data.bank;
    if (typeof data.cash === 'number') cashBalance.value = data.cash;
    if (data.name) playerName.value = data.name;
};

const handleHistory = (data) => {
    const list = typeof data === 'string' ? JSON.parse(data) : data;
    if (Array.isArray(list)) transactions.value = list;
};

const handleEsc = (e) => {
    if (e.key === 'Escape') activeModal.value ? closeModal() : closeBanking();
};

watch(() => props.bankingData, (d) => { if (d != null) handleUpdate(d); }, { immediate: true });
watch(() => props.bankingHistory, (d) => { if (d != null) handleHistory(d); }, { immediate: true });
watch(() => props.openNonce, () => {
    activeModal.value = null;
    activeTab.value = 'overview';
    searchQuery.value = '';
    txFilter.value = 'all';
    if (props.bankingData != null) handleUpdate(props.bankingData);
    if (props.bankingHistory != null) handleHistory(props.bankingHistory);
    else transactions.value = [];
});

onMounted(() => window.addEventListener('keydown', handleEsc));
onBeforeUnmount(() => window.removeEventListener('keydown', handleEsc));
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
    width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.08);
    border-radius: 2px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.15);
}
</style>
