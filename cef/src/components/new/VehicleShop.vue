<template>
    <div class="VehicleShop !w-screen !h-screen">
        <svg class="absolute top-0 left-0 w-[214.78vh] h-[167.41vh]" width="1920" height="1080" viewBox="0 0 1920 1080"
            fill="none" xmlns="http://www.w3.org/2000/svg">
            <g filter="url(#filter0_fn_697_16)">
                <path d="M1919.5 900.5C904.126 900.5 535.551 872.277 637.935 458V-451H-486V1424H1919.5V900.5Z"
                    fill="url(#paint0_radial_697_16)" />
            </g>
            <defs>
                <filter id="filter0_fn_697_16" x="-778" y="-743" width="2989.5" height="2459"
                    filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                    <feFlood flood-opacity="0" result="BackgroundImageFix" />
                    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                    <feGaussianBlur stdDeviation="146" result="effect1_foregroundBlur_697_16" />
                    <feTurbulence type="fractalNoise" baseFrequency="5 5" stitchTiles="stitch" numOctaves="3"
                        result="noise" seed="8285" />
                    <feColorMatrix in="noise" type="luminanceToAlpha" result="alphaNoise" />
                    <feComponentTransfer in="alphaNoise" result="coloredNoise1">
                        <feFuncA type="discrete"
                            tableValues="0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 " />
                    </feComponentTransfer>
                    <feComposite operator="in" in2="effect1_foregroundBlur_697_16" in="coloredNoise1"
                        result="noise1Clipped" />
                    <feComponentTransfer in="alphaNoise" result="coloredNoise2">
                        <feFuncA type="discrete"
                            tableValues="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0 0 0 0 0 0 0 0 " />
                    </feComponentTransfer>
                    <feComposite operator="in" in2="effect1_foregroundBlur_697_16" in="coloredNoise2"
                        result="noise2Clipped" />
                    <feFlood flood-color="rgba(0, 0, 0, 0.28)" result="color1Flood" />
                    <feComposite operator="in" in2="noise1Clipped" in="color1Flood" result="color1" />
                    <feFlood flood-color="rgba(255, 255, 255, 0.12)" result="color2Flood" />
                    <feComposite operator="in" in2="noise2Clipped" in="color2Flood" result="color2" />
                    <feMerge result="effect2_noise_697_16">
                        <feMergeNode in="effect1_foregroundBlur_697_16" />
                        <feMergeNode in="color1" />
                        <feMergeNode in="color2" />
                    </feMerge>
                </filter>
                <radialGradient id="paint0_radial_697_16" cx="0" cy="0" r="1"
                    gradientTransform="matrix(-839.662 1053.28 -1171.15 -713.819 808.956 11.1234)"
                    gradientUnits="userSpaceOnUse">
                    <stop stop-color="#141414" stop-opacity="0.69" />
                    <stop offset="1" />
                </radialGradient>
            </defs>
        </svg>

        <div class="container">
            <div class="Top-VS">
                <div class="header">
                    <div class="left-part">
                        <div class="box"><i class="fa-solid fa-car"></i></div>
                        <span class="vehicle-title">MAGAZIN <span>AUTO</span></span>
                    </div>
                    <div class="right-part" @click="closeShop"><i class="fa-solid fa-x"></i></div>
                </div>
                <div class="info-part">
                    <i class="fa-solid fa-square-info"></i>
                    <span>Rasfoieste colectia noastra de vehicule premium si gaseste masina perfecta.</span>
                </div>

                <!-- Category Navigation -->
                <div class="car-navs">
                    <i class="fa-solid fa-angle-left left-right" @click="scrollCategories(-1)"></i>

                    <div v-for="cat in visibleCategories" :key="cat" class="category"
                        :class="{ active: selectedCategory === cat }" @click="selectCategory(cat)">
                        <i class="fa-solid fa-car"></i>
                        <span>{{ cat }}</span>
                    </div>

                    <i class="fa-solid fa-angle-right left-right" @click="scrollCategories(1)"></i>
                </div>

                <!-- Stats Panel (Only shows if a vehicle is selected) -->
                <div class="car-stats" v-if="selectedVehicle">
                    <!-- Engine Power -->
                    <div class="stats-box">
                        <div class="top-box">
                            <div class="label">
                                <span>PUTERE MOTOR</span>
                            </div>
                            <div class="value">{{ selectedVehicle.speed }} km/h</div>
                        </div>
                        <div class="lines">
                            <div v-for="i in Math.floor(selectedVehicle.speed / 10)" :key="'active-' + i"
                                class="line active"></div>
                            <div v-for="i in (40 - Math.floor(selectedVehicle.speed / 10))" :key="'inactive-' + i"
                                class="line"></div>
                        </div>
                    </div>

                    <!-- Acceleration -->
                    <div class="stats-box">
                        <div class="top-box">
                            <div class="label">
                                <span>ACCELERATIE</span>
                            </div>
                            <div class="value">{{ selectedVehicle.acc }} s</div>
                        </div>
                        <div class="lines">
                            <div v-for="i in Math.floor(100 / selectedVehicle.acc)" :key="'acc-active-' + i"
                                class="line active"></div>
                            <div v-for="i in (40 - Math.floor(100 / selectedVehicle.acc))" :key="'acc-inactive-' + i"
                                class="line"></div>
                        </div>
                    </div>

                    <!-- Trunk -->
                    <div class="stats-box">
                        <div class="top-box">
                            <div class="label">
                                <span>PORTBAGAJ</span>
                            </div>
                            <div class="value">{{ selectedVehicle.trunk }} kg</div>
                        </div>
                        <div class="lines">
                            <div v-for="i in Math.floor(selectedVehicle.trunk / 50)" :key="'trunk-active-' + i"
                                class="line active"></div>
                            <div v-for="i in (40 - Math.floor(selectedVehicle.trunk / 50))" :key="'trunk-inactive-' + i"
                                class="line"></div>
                        </div>
                    </div>

                    <!-- Seats -->
                    <div class="stats-box">
                        <div class="top-box">
                            <div class="label">
                                <span>LOCURI</span>
                            </div>
                            <div class="value">{{ selectedVehicle.seats }}</div>
                        </div>
                        <div class="lines">
                            <div v-for="i in (selectedVehicle.seats * 5)" :key="'seat-active-' + i" class="line active">
                            </div>
                            <div v-for="i in (40 - (selectedVehicle.seats * 5))" :key="'seat-inactive-' + i"
                                class="line"></div>
                        </div>
                    </div>

                    <!-- Colors -->
                    <div class="colors">
                        <div class="title-colors">
                            <div class="box"></div>
                            <div class="line"></div>
                            <div class="title">
                                <span>CULORI</span>
                                <span>Alege culoarea preferata pentru vehiculul tau.</span>
                            </div>
                        </div>
                        <div class="color-boxes">
                            <div v-for="(colId, idx) in colorIds.slice(0, 12)" :key="colId"
                                :class="['box', `box-${idx + 1}`, { active: selectedColor === colId }]"
                                @click="selectColor(colId)"></div>
                        </div>
                        <div class="color-boxes">
                            <div v-for="(colId, idx) in colorIds.slice(12, 24)" :key="colId"
                                :class="['box', `box-${idx + 13}`, { active: selectedColor === colId }]"
                                @click="selectColor(colId)"></div>
                        </div>
                    </div>

                    <!-- Total Price -->
                    <div class="totalprice-car">
                        <div class="top-totalprice">
                            <div class="title-price">
                                <div class="box"></div>
                                <span>PRET TOTAL</span>
                            </div>
                            <div class="price-container">
                                <span>$</span>
                                <span class="item-price">{{ formatPrice(selectedVehicle.price) }}</span>
                            </div>
                        </div>
                        <div class="buttons">
                            <div @click="buyVehicle('cash')" class="button">
                                <i class="fa-solid fa-money-bill"></i>
                                <span>NUMERAR</span>
                            </div>
                            <div @click="buyVehicle('card')" class="button">
                                <i class="fa-solid fa-credit-card"></i>
                                <span>CARD</span>
                            </div>
                            <div class="button" @click="startTestDrive">
                                <i class="fa-solid fa-flag-checkered"></i>
                                <span>TEST DRIVE</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Bottom Slider (Full Width) -->
                <div class="cars">
                    <i class="fa-solid fa-angle-left left-right"></i>
                    <div class="list">
                        <div v-for="(vehicle, index) in filteredVehicles" :key="vehicle.id" class="car"
                            :class="{ active: selectedVehicle && selectedVehicle.id === vehicle.id }"
                            @click="selectVehicle(vehicle)">
                            <div class="top-part-car">
                                <div class="line"></div>
                                <div class="car-data">
                                    <span class="car-name">{{ vehicle.name }}</span>
                                    <span class="car-type">{{ vehicle.category }}</span>
                                </div>
                            </div>

                            <!-- Fixed Image Source with Fallback -->
                            <img class="car-image" :src="`assets/vimages/${vehicle.model}.webp`"
                                @error="handleImageError($event, vehicle.model)" alt="car" />

                            <div
                                class="absolute bottom-0 flex flex-row items-center justify-between w-full p-3 text-white">
                                <!-- Stock moved here, redish background -->
                                <div class="price-container" style="background: rgba(255, 66, 66, 0.2);">
                                    <span>STOCK</span>
                                    <span class="item-price">{{ vehicle.stock || 0 }}</span>
                                </div>

                                <div class="price-container">
                                    <span>$</span>
                                    <span class="item-price">{{ formatPrice(vehicle.price) }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <i class="fa-solid fa-angle-right left-right"></i>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
    initialData: {
        type: [String, Object],
        default: null
    },
    openNonce: {
        type: Number,
        default: 0
    }
});

const emit = defineEmits(['request-close']);

// --- Data ---
// --- Data ---
const categories = ref([]);
const currentCatIndex = ref(0);
const selectedCategory = ref('toate');
const selectedVehicle = ref(null);
const selectedColor = ref(0);
const vehicles = ref([]);
const shopName = ref('MAGAZIN AUTO');

// Simple mapping of some color IDs (RAGE MP IDs)
// Colors: 0:Black, 112:White, 27:Red, 88:Orange, 49:Dark Green, 55:Lime?
// Let's just use indices 0-24 and map them to standard IDs loosely for now or just passthrough
// box-1 (Red) -> 27, box-2 (Orange) -> 38, box-3 (Yellow) -> 88 or 89
// We will define a map.
const colorIds = [
    27, 38, 88, 55, 92, 64, // Row 1
    0, 112, 149, 145, 13, 107, // ...
    27, 38, 88, 55, 92, 64, // Filling up for visual demo
    0, 112, 149, 145, 13, 107
];

const mp = window.mp;

const applyShopData = (shopInput) => {
    try {
        const shop = typeof shopInput === 'string' ? JSON.parse(shopInput) : shopInput;
        if (!shop) return;

        shopName.value = shop.name || 'MAGAZIN AUTO';

        if (shop.categories && shop.categories.length > 0) {
            categories.value = [...shop.categories];
        } else {
            const shopVehicles = Array.isArray(shop.vehicles) ? shop.vehicles : [];
            const cats = new Set(shopVehicles.map((vehicle) => vehicle.category));
            categories.value = Array.from(cats);
        }

        if (!categories.value.includes('toate')) {
            categories.value.unshift('toate');
        }

        vehicles.value = shop.vehicles || [];
        selectedCategory.value = categories.value[0] || 'toate';
        currentCatIndex.value = 0;

        if (vehicles.value.length > 0) {
            selectVehicle(vehicles.value[0]);
        } else {
            selectedVehicle.value = null;
        }
    } catch (e) {
        console.error('Failed to parse vehicle shop data', e);
    }
};


// --- Computed ---
const visibleCategories = computed(() => {
    const visible = [];
    const len = categories.value.length;
    for (let i = 0; i < 3; i++) {
        visible.push(categories.value[(currentCatIndex.value + i) % len]);
    }
    return visible;
});

const buyVehicle = (paymentMethod) => {
    console.log(selectedVehicle.value)
    mp.events.call('VehicleShop:BuyVehicle', JSON.stringify(selectedVehicle.value), paymentMethod);
    closeShop()
};

const filteredVehicles = computed(() => {
    if (selectedCategory.value === 'toate') {
        return vehicles.value;
    }
    return vehicles.value.filter(v => v.category === selectedCategory.value);
});

// --- Methods ---
const formatPrice = (price) => {
    return new Intl.NumberFormat('ro-RO').format(price);
};

const scrollCategories = (direction) => {
    const len = categories.value.length;
    currentCatIndex.value = (currentCatIndex.value + direction + len) % len;
};

const selectCategory = (cat) => {
    selectedCategory.value = cat;
};

const selectVehicle = (vehicle) => {
    selectedVehicle.value = vehicle;
    if (mp) mp.trigger('VehicleShop:SelectVehicle', vehicle.model);
    console.log("Selected Vehicle Details:", JSON.parse(JSON.stringify(vehicle)));
};

const selectColor = (colorId) => {
    selectedColor.value = colorId;
    if (mp) mp.trigger('VehicleShop:SelectColor', colorId);
};

const startTestDrive = () => {
    if (selectedVehicle.value && mp) {
        // Send shop ID and model
        mp.trigger('VehicleShop:TestDriveRequest', selectedVehicle.value.model);
    }
};

const closeShop = () => {
    if (mp) {
        mp.trigger('VehicleShop:Close');
    }
    emit('request-close');
};

const handleImageError = (event, model) => {
    event.target.src = `https://docs.fivem.net/vehicles/${model}.png`;
};

const handleKeydown = (event) => {
    if (event.key === 'Escape') {
        closeShop();
    }
};

watch(
    () => props.initialData,
    (data) => {
        if (data == null) return;
        applyShopData(data);
    },
    { immediate: true }
);

watch(
    () => props.openNonce,
    () => {
        if (props.initialData == null) return;
        applyShopData(props.initialData);
    }
);

// --- Lifecycle ---
onMounted(() => {
    document.addEventListener('keydown', handleKeydown);

    // Debug mode for browser development without receiving event
    if (!mp) {
        categories.value = ['toate', 'compact', 'sedan', 'suv', 'sport'];
        vehicles.value = [
            { id: 1, name: 'Audi RS6', model: 'rs6', price: 150000, category: 'sport', speed: 320, acc: 3.6, trunk: 500, seats: 5 },
            { id: 9, name: 'Dacia Logan', model: 'logan', price: 15000, category: 'sedan', speed: 170, acc: 11.2, trunk: 510, seats: 5 },
        ];
        selectedCategory.value = 'toate';
        selectVehicle(vehicles.value[0]);
    }
});

onUnmounted(() => {
    document.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
:root {
    --main-color: #FF72EC;
    --second-color: #FF21E1;
    --red-color: #FF4242;
    --white-color: #FFFFFF;
    --gray-light: #6B6B6B;
}

.VehicleShop {
    position: absolute;
    inset: 0;
    display: flex;
    justify-content: start;
    align-items: center;
    flex-direction: row;
    user-select: none;
    overflow: hidden;
}

.VehicleShop .container {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: start;
    gap: 1.67vh;
    width: 100%;
    height: 100%;
    padding-top: 0.89vh;
    padding-bottom: 0.89vh;
    padding-left: 3.36vh;
    box-sizing: border-box;
}

/* Decorative Lines */
.container .vs-1 {
    position: absolute;
    top: 1vh;
    left: 0;
}

.container .vs-2 {
    position: absolute;
    bottom: 1vh;
    transform: scaleY(-1);
    left: 0;
}

/* Top Section */
.VehicleShop .Top-VS {
    display: flex;
    flex-direction: column;
    width: 32.95vh;
    padding-top: 1.4vh;
}

.VehicleShop .Top-VS .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
}

.VehicleShop .Top-VS .header .left-part {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0.8vh;
}

.VehicleShop .Top-VS .header .left-part .box {
    width: 3.6vh;
    height: 3.6vh;
    background: radial-gradient(100% 100% at 50% 0%, rgba(255, 255, 255, 0.44) 0%, rgba(77, 77, 77, 0.36) 100%);
    border: 0.09vh solid rgba(255, 255, 255, 0.23);
    border-radius: 0.18vh;
    display: flex;
    justify-content: center;
    align-items: center;
    color: var(--white-color);
}

.VehicleShop .Top-VS .header .left-part .vehicle-title {
    font-family: 'Agency FB', sans-serif;
    font-weight: 700;
    font-size: 4.14vh;
    background: radial-gradient(116.65% 138.39% at 50% 9.82%, var(--white-color) 0%, var(--gray-light) 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    text-transform: uppercase;
}

.VehicleShop .Top-VS .header .left-part .vehicle-title span {
    background: linear-gradient(90deg, var(--main-color) 0%, var(--second-color) 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    text-shadow: 0vh 0vh 1.701vh var(--main-color);
}

.VehicleShop .Top-VS .header .right-part {
    width: 4vh;
    height: 4vh;
    background: radial-gradient(151.98% 89.53% at 50% 50%, rgba(255, 69, 69, 0.1674) 0%, rgba(70, 17, 17, 0.0999) 100%);
    border-radius: 0.2vh;
    display: flex;
    justify-content: center;
    align-items: center;
    color: var(--red-color);
    cursor: pointer;
}

.VehicleShop .Top-VS .info-part {
    display: flex;
    flex-direction: row;
    align-items: center;
    margin-top: 1vh;
    width: 25.45vh;
    gap: 0.8vh;
}

.VehicleShop .Top-VS .info-part i {
    color: var(--white-color);
    font-size: 1.2vh;
}

.VehicleShop .Top-VS .info-part span {
    font-family: sans-serif;
    font-weight: 500;
    font-size: 1.1vh;
    color: rgba(255, 255, 255, 0.5);
}

/* Categories */
.VehicleShop .Top-VS .car-navs {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    margin-top: 2.1vh;
}

.VehicleShop .Top-VS .car-navs .left-right,
.VehicleShop .Top-VS .car-navs .category {
    background: radial-gradient(100% 100% at 50% 0%, rgba(255, 255, 255, 0.33) 0%, rgba(77, 77, 77, 0.27) 100%);
    border: 0.09vh solid rgba(255, 255, 255, 0.17);
    border-radius: 0.18vh;
    cursor: pointer;
    transition: all 0.25s ease;
    display: flex;
    justify-content: center;
    align-items: center;
}

.VehicleShop .Top-VS .car-navs .left-right {
    width: 3.57vh;
    height: 6.16vh;
    color: rgba(255, 255, 255, 0.34);
}

.VehicleShop .Top-VS .car-navs .category {
    width: 8.04vh;
    height: 6.16vh;
    flex-direction: column;
    gap: 0.63vh;
}

.VehicleShop .Top-VS .car-navs .category.active,
.VehicleShop .Top-VS .car-navs .category:hover,
.VehicleShop .Top-VS .car-navs .left-right:hover {
    background: radial-gradient(100% 100% at 50% 0%, rgba(255, 168, 0, 0.44) 0%, rgba(132, 94, 20, 0.36) 100%);
    border-color: #FFA800;
    box-shadow: 0 0.36vh 0 rgba(255, 168, 0, 0.19);
}

.VehicleShop .Top-VS .car-navs .category.active i,
.VehicleShop .Top-VS .car-navs .category.active span {
    color: #FFA800;
}

.VehicleShop .Top-VS .car-navs .category i {
    font-size: 1.8vh;
    color: rgba(255, 255, 255, 0.34);
}

.VehicleShop .Top-VS .car-navs .category span {
    font-family: 'Agency FB';
    font-weight: 700;
    font-size: 1.25vh;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.34);
}

/* Stats */
.VehicleShop .Top-VS .car-stats {
    display: flex;
    flex-direction: column;
    margin-top: 2.5vh;
    gap: 2.4vh;
    width: 100%;
}

.VehicleShop .Top-VS .car-stats .stats-box {
    display: flex;
    flex-direction: column;
    gap: 0.5vh;
}

.VehicleShop .Top-VS .car-stats .stats-box .top-box {
    display: flex;
    justify-content: space-between;
}

.VehicleShop .Top-VS .car-stats .stats-box .label {
    display: flex;
    gap: 0.6vh;
    color: #FFF;
    font-family: 'Agency FB';
    font-weight: 700;
    font-size: 1.61vh;
    text-transform: uppercase;
}

.VehicleShop .Top-VS .car-stats .stats-box .value {
    color: #FFA800;
    font-family: 'Agency FB';
    font-size: 1.61vh;
}

.VehicleShop .Top-VS .car-stats .stats-box .lines {
    display: flex;
    justify-content: space-between;
    gap: 0.09vh;
    width: 100%;
    height: 1.43vh;
    background: rgba(255, 255, 255, 0.05);
    border: 0.04vh solid rgba(255, 255, 255, 0.1);
    border-radius: 0.18vh;
}

.VehicleShop .Top-VS .car-stats .stats-box .lines .line {
    width: 0.54vh;
    height: 1.07vh;
    background: rgba(255, 255, 255, 0.1);
    transform: matrix(1, 0, -0.21, 0.98, 0, 0);
    margin: auto 0;
}

.VehicleShop .Top-VS .car-stats .stats-box .lines .line.active {
    background: linear-gradient(180deg, #FFA800 0%, #996500 100%);
}

/* Colors */
.VehicleShop .Top-VS .colors {
    display: flex;
    flex-direction: column;
    margin-top: 2vh;
    gap: 1vh;
}

.VehicleShop .Top-VS .colors .title-colors {
    display: flex;
    align-items: center;
    gap: 1.25vh;
}

.VehicleShop .Top-VS .colors .title-colors .box {
    width: 2.86vh;
    height: 2.86vh;
    background: rgba(255, 255, 255, 0.44);
    border-radius: 0.18vh;
}

.VehicleShop .Top-VS .colors .title-colors .title {
    display: flex;
    flex-direction: column;
}

.VehicleShop .Top-VS .colors .title-colors .title span:nth-child(1) {
    font-family: 'Agency FB';
    font-weight: 700;
    font-size: 1.79vh;
    color: #FFF;
}

.VehicleShop .Top-VS .colors .title-colors .title span:nth-child(2) {
    font-size: 1.07vh;
    color: rgba(255, 255, 255, 0.5);
}

.VehicleShop .Top-VS .colors .color-boxes {
    display: flex;
    justify-content: space-between;
    margin-bottom: 0.5vh;
}

.VehicleShop .Top-VS .colors .color-boxes .box {
    width: 2.23vh;
    height: 2.23vh;
    border-radius: 0.27vh;
    cursor: pointer;
}

.box-1 {
    background: #FF4747;
}

.box-2 {
    background: #FFA947;
}

.box-3 {
    background: #FFED47;
}

.box-4 {
    background: #84FF47;
}

.box-5 {
    background: #47FFA0;
}

.box-6 {
    background: #47A0FF;
}

/* Price */
.VehicleShop .Top-VS .totalprice-car {
    margin-top: 1.5vh;
    gap: 1vh;
    display: flex;
    flex-direction: column;
}

.VehicleShop .Top-VS .totalprice-car .top-totalprice {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.VehicleShop .Top-VS .totalprice-car .title-price {
    display: flex;
    align-items: center;
    gap: 1vh;
    color: #FFF;
    font-family: 'Agency FB';
    font-weight: 700;
    font-size: 2vh;
}

.VehicleShop .Top-VS .totalprice-car .title-price .box {
    width: 2.86vh;
    height: 2.86vh;
    background: rgba(255, 255, 255, 0.44);
}

.VehicleShop .Top-VS .totalprice-car .price-container {
    display: flex;
    align-items: center;
}

.VehicleShop .Top-VS .totalprice-car .price-container span:first-child {
    background: #191919;
    color: #73FF7D;
    padding: 0.4vh;
    font-family: monospace;
}

.VehicleShop .Top-VS .totalprice-car .price-container span:last-child {
    background: linear-gradient(270deg, #358844, #5DEE77);
    color: #FFF;
    padding: 0.4vh 1vh;
    font-family: 'Agency FB';
    font-weight: 700;
}

.VehicleShop .Top-VS .totalprice-car .buttons {
    display: flex;
    gap: 0.8vh;
    height: 3vh;
    margin-top: 1vh;
}

.VehicleShop .Top-VS .totalprice-car .buttons .button {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5vh;
    background: radial-gradient(100% 100% at 50% 0%, rgba(255, 255, 255, 0.33) 0%, rgba(77, 77, 77, 0.27) 100%);
    border: 0.09vh solid rgba(255, 255, 255, 0.17);
    border-radius: 0.18vh;
    color: rgba(255, 255, 255, 0.5);
    font-size: 1.1vh;
    cursor: pointer;
}

.VehicleShop .Top-VS .totalprice-car .buttons .button:hover {
    background: radial-gradient(100% 100% at 50% 0%, rgba(255, 168, 0, 0.44) 0%, rgba(132, 94, 20, 0.36) 100%);
    border-color: #FFA800;
    color: #FFA800;
}

/* CAR SLIDER */
.VehicleShop .cars {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 1.43vh;
    width: 100vw;
    margin-left: -3.36vh;
    padding: 0 3.36vh;
    box-sizing: border-box;
    position: absolute;
    bottom: 2vh;
    height: 15vh;
}

.VehicleShop .cars .left-right {
    width: 3.57vh;
    height: 100%;
    background: radial-gradient(100% 100% at 50% 0%, rgba(255, 255, 255, 0.33) 0%, rgba(77, 77, 77, 0.27) 100%);
    border: 0.09vh solid rgba(255, 255, 255, 0.17);
    border-radius: 0.18vh;
    display: flex;
    justify-content: center;
    align-items: center;
    color: rgba(255, 255, 255, 0.34);
    cursor: pointer;
    z-index: 10;
}

.VehicleShop .cars .left-right:hover {
    background: radial-gradient(100% 100% at 50% 0%, rgba(255, 168, 0, 0.44) 0%, rgba(132, 94, 20, 0.36) 100%);
    color: #FFA800;
    border-color: #FFA800;
}

.VehicleShop .cars .list {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 1.07vh;
    height: 100%;
    overflow-x: auto;
    width: 100%;
    scrollbar-width: none;
}

.VehicleShop .cars .list::-webkit-scrollbar {
    display: none;
}

.VehicleShop .cars .list .car {
    position: relative;
    /* Reverted to original width so items fit */
    width: 24.96vh;
    min-width: 24.96vh;
    height: 100%;
    background: radial-gradient(100% 100% at 50% 0%, rgba(255, 255, 255, 0.15) 0%, rgba(77, 77, 77, 0.1125) 100%);
    border: 0.09vh solid rgba(255, 255, 255, 0.17);
    border-radius: 0.18vh;
    cursor: pointer;
    transition: all 0.2s ease;
}

.VehicleShop .cars .list .car:hover {
    background: radial-gradient(100% 100% at 50% 0%, rgba(255, 255, 255, 0.25) 0%, rgba(77, 77, 77, 0.2) 100%);
    border-color: rgba(255, 255, 255, 0.5);
}

.VehicleShop .cars .list .car.active {
    background: radial-gradient(100% 100% at 50% 0%, rgba(255, 168, 0, 0.2) 0%, rgba(132, 94, 20, 0.15) 100%);
    border-color: #FFA800;
    box-shadow: 0 0 1vh rgba(255, 168, 0, 0.3);
}

.VehicleShop .cars .list .car .top-part-car {
    position: absolute;
    top: 0.89vh;
    left: 0.89vh;
    display: flex;
    gap: 0.89vh;
    align-items: center;
}

.VehicleShop .cars .list .car .top-part-car .line {
    width: 0.27vh;
    height: 1.79vh;
    background: #FFF;
    box-shadow: 0 0 0.6vh rgba(255, 255, 255, 0.5);
    border-radius: 0.45vh;
}

.VehicleShop .cars .list .car .top-part-car .car-data {
    display: flex;
    flex-direction: column;
}

.VehicleShop .cars .list .car .top-part-car .car-data .car-name {
    font-family: 'Agency FB';
    font-weight: 700;
    font-size: 1.43vh;
    color: #FFF;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 12vh;
}

.VehicleShop .cars .list .car .top-part-car .car-data .car-type {
    font-family: sans-serif;
    font-size: 1.07vh;
    color: #FFA800;
    text-transform: uppercase;
}

.VehicleShop .cars .list .car .car-image {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    max-width: 90%;
    max-height: 60%;
    object-fit: contain;
}

/* FIXED SECTION: Bottom Part Layout without scaling issues */
.VehicleShop .cars .list .car .bottom-part {
    position: absolute;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    box-sizing: border-box;
    padding: 0.36vh 0.63vh;
    width: max-content;
    bottom: 0.63vh;
    left: 0.63vh;
    height: 3.04vh;
    background: rgba(255, 255, 255, 0.04);

    overflow: hidden;
}

.VehicleShop .cars .list .car .priceee {
    font-family: 'Agency FB';
    font-weight: 700;
    font-size: 1.2vh;
    color: #FFFFFF;
    text-transform: uppercase;
    white-space: nowrap;
    flex-shrink: 0;
}

.VehicleShop .cars .list .car .price-container {
    display: flex;
    flex-direction: row;
    align-items: center;
    height: 1.8vh;
    /* Explicit height */
    /* Removed transform: scale(0.75) to fix overflow/layout calculation */
}

.VehicleShop .cars .list .car .price-container span:first-child {
    background: #191919;
    color: #73FF7D;
    padding: 0.2vh 0.4vh;
    /* Reduced padding */
    font-family: monospace;
    font-weight: 600;
    font-size: 1.1vh;
    /* Reduced size */
}

.VehicleShop .cars .list .car .price-container span:last-child {
    background: linear-gradient(270deg, #358844, #5DEE77);
    color: #FFF;
    padding: 0.2vh 0.5vh;
    /* Reduced padding */
    font-family: 'Agency FB';
    font-weight: 700;
    font-size: 1.3vh;
    /* Reduced size */
}
</style>
