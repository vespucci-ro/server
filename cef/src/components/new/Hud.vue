<script setup>
import { ref, computed } from 'vue';

// --- Global Toggles ---
const showHud = ref(true); // Toggle entire HUD
const showTopRight = ref(true); // Player ID, Voice, Money (On by default)
const showBottomLeft = ref(true); // Street, Zone, Needs (On by default)
const showSpeedometer = ref(false); // Vehicle HUD (Off by default)
const showRadio = ref(false); // Radio List (Off by default)
const showProgressBar = ref(false); // Progress Bar (Off by default)
const showTextUI = ref(false); // Text UI Prompt (Off by default)
const showAnnounce = ref(false); // Server Announce (Off by default)
const mp = window.mp;

// --- HUD Data ---
const playerId = ref(888);
const serverId = ref(888);
const onlinePlayers = ref(888);
const voiceRange = ref(2); // 0, 1, 2, 3 (lines active)
const bankMoney = ref(1500755);
const cashMoney = ref(1500755);
const streetName = ref('St. Monroe Street');
const zoneName = ref('1233');



// --- Needs ---
const hunger = ref(45);
const thirst = ref(45);

// mp.events.add('Hud:Update', (data) => {
//     data = JSON.parse(data)
//     playerId.value = data.id;
//     onlinePlayers.value = data.onlinePlayers;
//     bankMoney.value = data.bank;
//     cashMoney.value = data.cash;
//     streetName.value = data.streetName;
//     zoneName.value = data.intersectionName;
//     hunger.value = data.hunger;
//     thirst.value = data.thirst;
//     hunger.value = data.hunger;
//     thirst.value = data.thirst;
// })

mp.events.add('ToggleHud', (state) => {
    showHud.value = state;
});
// --- Weapon ---
const weaponAmmo = ref(155);
const weaponMaxAmmo = ref(250);
const hasWeapon = ref(false); // Toggle pistol display inside TopRight HUD

// --- Radio Data ---
const radioFreq = ref(144.86);
const radioUsers = ref([
    { name: 'Felix.hff', talking: false },
    { name: 'Jasper.mpl', talking: true },
    { name: 'Owen.qrz', talking: false }
]);

// --- Progress Bar Data ---
const progressTitle = ref('Loading...');
const progressValue = ref(65); // 0-100
const progressDesc = ref('Press ESC to Cancel');

// Function to start progress
const StartProgress = (title, duration, progress = 100) => {
    showProgressBar.value = true;
    progressTitle.value = title;
    progressValue.value = 0;

    const intervalTime = 50;
    const step = progress / (duration / intervalTime);

    const timer = setInterval(() => {
        progressValue.value += step;
        if (progressValue.value >= progress) {
            progressValue.value = progress;
            clearInterval(timer);
            setTimeout(() => {
                showProgressBar.value = false;
            }, 500);
        }
    }, intervalTime);
};


// --- Text UI Data ---
const tasta = ref('E');
const text = ref('to open the trunk');
const titlu = ref('Actiune');
const actions = ref([]);
// showTextUI is used as isVisible

let hideTimer = null;

const setVisible = (v) => {
    showTextUI.value = v;
};

const scheduleHide = (duration = 500) => {
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
        setVisible(false);
        hideTimer = null;
    }, duration);
};

const onShowTextUI = (...args) => {
    // Handle case where arguments might be a single object or JSON string
    // args[0] = key/json, args[1] = value, args[2] = title, etc.
    let parsedData = {
        key: args[0],
        value: args[1],
        title: args[2],
        duration: args[3],
        extraActions: args[4] || []
    };

    if (args.length === 1 && typeof args[0] === 'string') {
        try {
            parsedData = JSON.parse(args[0]);
        } catch (e) {
            // Not JSON, treat as single key string or do nothing
            // If it's just a key string, defaults will handle the rest
        }
    } else if (args.length === 1 && typeof args[0] === 'object') {
        parsedData = args[0];
    }

    // Validate and set defaults
    const finalKey = parsedData.key && typeof parsedData.key === 'string' ? parsedData.key : 'E';
    const finalValue = parsedData.value && typeof parsedData.value === 'string' ? parsedData.value : 'Interact';
    const finalTitle = parsedData.title && typeof parsedData.title === 'string' ? parsedData.title : 'Actiune';
    const finalDuration = parsedData.duration && typeof parsedData.duration === 'number' ? parsedData.duration : 500;
    const finalExtraActions = Array.isArray(parsedData.extraActions) ? parsedData.extraActions : [];

    // Avoid flickering: if content is same and UI is visible, just extend timer
    if (showTextUI.value && tasta.value === finalKey && text.value === finalValue) {
        scheduleHide(finalDuration);
        return;
    }

    // Set reactive values
    tasta.value = finalKey;
    text.value = finalValue;
    titlu.value = finalTitle;
    actions.value = [
        { key: finalKey, label: finalValue },
        ...finalExtraActions
            .filter((action) => action && typeof action === 'object' && action.key && action.label)
            .map((action) => ({
                key: action.key,
                label: action.label
            }))
    ];

    setVisible(true);
    scheduleHide(finalDuration);
};

mp.events.add('textui:show', onShowTextUI);



// --- Speedometer Data ---
const speed = ref(150);
const fuel = ref(85);
const rpm = ref(0.6); // 0.0 to 1.0
const engineOn = ref(true);
const seatbeltOn = ref(false);
const doorsLocked = ref(true);

// --- Announcement Data ---
const announceText = ref('Some short Notification text... designed by Replace Studios');

// --- Computed Helpers ---
const formatMoney = (value) => {
    return new Intl.NumberFormat('de-DE').format(value) + ' $';
};

const rpmLines = computed(() => {
    const totalLines = 20;
    const activeLines = Math.round(rpm.value * totalLines);
    return Array.from({ length: totalLines }, (_, i) => i < activeLines);
});

const fuelLines = computed(() => {
    const totalLines = 12;
    const activeLines = Math.round((fuel.value / 100) * totalLines);
    return Array.from({ length: totalLines }, (_, i) => i < activeLines);
});

const progressLines = computed(() => {
    const totalLines = 21;
    const activeLines = Math.round((progressValue.value / 100) * totalLines);
    return Array.from({ length: totalLines }, (_, i) => i < activeLines);
});

const getNeedsLines = (val) => {
    const totalLines = 5;
    const activeLines = Math.round((val / 100) * totalLines);
    return Array.from({ length: totalLines }, (_, i) => i < activeLines);
};

const speedDigits = computed(() => {
    const val = Math.round(speed.value);
    const s = val.toString();
    const padded = s.padStart(3, '0');
    const leadingZeros = 3 - s.length;

    return padded.split('').map((char, i) => ({
        char,
        active: i >= leadingZeros
    }));
});

mp.events.add('speedometer', (data) => {
    data = JSON.parse(data)
    speed.value = Math.round(parseInt(data.speedInKm));
    rpm.value = data.rpm;

    seatbeltOn.value = data.seatbelt;
    engineOn.value = data.engine;
    doorsLocked.value = data.doorsLocked;
    if (!showSpeedometer.value) {
        showSpeedometer.value = true;

    }
})

mp.events.add('fuel:hudUpdate', (fuelLevel) => {
    fuel.value = Math.floor(fuelLevel);
});

mp.events.add('speedometerOff', () => {
    showSpeedometer.value = false;
})

</script>

<template>
    <div class="Hud !-z-[100]" v-if="showHud">

        <!-- TOP RIGHT HUD (Player Info) -->


        <!-- BOTTOM LEFT HUD (Street & Needs) -->
        <div class="UserInfo" v-if="showBottomLeft">
            <div class="street">
                <i class="fas fa-location-dot"></i>
                <span class="street-name">{{ streetName }}</span>
                <span>[{{ zoneName }}]</span>
            </div>
            <!-- Hunger -->
            <div class="status-component">
                <div class="box food">
                    <svg width="9" height="12" viewBox="0 0 9 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path fill-rule="evenodd" clip-rule="evenodd"
                            d="M1.93224 0.0438925C1.06859 0.256317 0.34506 1.364 0.0913817 2.86216C-0.0205298 3.52308 -0.0305521 4.20307 0.0662908 4.56284C0.238899 5.20394 0.65953 5.71486 1.26342 6.0169C1.36024 6.06532 1.44188 6.10699 1.44483 6.1095C1.44777 6.11201 1.40395 7.22187 1.34745 8.57585C1.28945 9.96521 1.25235 11.0836 1.26223 11.1432C1.32445 11.5182 1.55431 11.8113 1.88908 11.9427C2.08373 12.0191 2.41472 12.0191 2.60937 11.9427C2.94414 11.8113 3.17399 11.5182 3.23622 11.1432C3.2461 11.0836 3.20899 9.96521 3.15099 8.57585C3.0945 7.22187 3.05068 6.11208 3.05361 6.10964C3.05657 6.1072 3.11907 6.07705 3.19249 6.04266C3.79819 5.75885 4.2579 5.21009 4.43215 4.56284C4.529 4.20307 4.51897 3.52308 4.40706 2.86216C4.18685 1.5616 3.62047 0.557019 2.89034 0.171981C2.5754 0.0058883 2.2588 -0.0364324 1.93224 0.0438925ZM5.37117 0.0879726C5.37131 0.136369 5.34352 0.957142 5.3094 1.91194C5.26151 3.25177 5.25295 3.69384 5.27186 3.84916C5.31968 4.24162 5.48947 4.60606 5.76223 4.90157C5.8974 5.04803 6.14765 5.23761 6.29346 5.304C6.35021 5.32985 6.35666 5.3451 6.35622 5.45221C6.35596 5.51788 6.30423 6.80145 6.24126 8.30461C6.17638 9.85359 6.13437 11.0834 6.1443 11.1432C6.20645 11.5181 6.43633 11.8113 6.77112 11.9427C6.96577 12.0191 7.29676 12.0191 7.49141 11.9427C7.82621 11.8113 8.05609 11.5181 8.11824 11.1432C8.12817 11.0834 8.08615 9.85359 8.02128 8.30461C7.9583 6.80145 7.90657 5.51788 7.90631 5.45221C7.90587 5.3451 7.91232 5.32985 7.96908 5.304C8.11488 5.23761 8.36513 5.04803 8.50031 4.90157C8.77307 4.60606 8.94286 4.24162 8.99067 3.84916C9.00959 3.69384 9.00102 3.25177 8.95314 1.91194C8.91901 0.957142 8.89122 0.136369 8.89136 0.0879726L8.89162 0H8.57778H8.26392L8.24947 0.252188C8.24153 0.390903 8.21278 1.19584 8.18558 2.04096C8.15837 2.88609 8.13218 3.59076 8.12732 3.60688C8.11488 3.64842 7.64982 3.64842 7.63738 3.60688C7.63252 3.59076 7.60633 2.88609 7.57912 2.04096C7.55192 1.19584 7.52317 0.390903 7.51523 0.252188L7.50078 0H7.13127H6.76176L6.7473 0.252188C6.73937 0.390903 6.71061 1.19584 6.68341 2.04096C6.65621 2.88609 6.63001 3.59076 6.62515 3.60688C6.61271 3.64842 6.14765 3.64842 6.13521 3.60688C6.13035 3.59076 6.10416 2.88609 6.07696 2.04096C6.04975 1.19584 6.021 0.390903 6.01307 0.252188L5.99861 0H5.68475H5.37091L5.37117 0.0879726Z"
                            fill="white" />
                    </svg>
                </div>
                <div class="comp-data">
                    <span class="comp-label">Food</span>
                    <div class="lines-container">
                        <div class="line food" v-for="active in getNeedsLines(hunger)" :key="active"
                            :class="{ 'active': active }"></div>
                    </div>
                </div>
                <span class="procent">{{ hunger }}%</span>
            </div>
            <!-- Thirst -->
            <div class="status-component">
                <div class="box drink">
                    <svg width="9" height="12" viewBox="0 0 9 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path fill-rule="evenodd" clip-rule="evenodd"
                            d="M4.38105 0.0281578C4.34912 0.0440761 4.28184 0.122918 4.23153 0.20333C4.18121 0.283742 3.85262 0.732105 3.50131 1.19969C2.1972 2.93535 1.53833 3.90016 0.963952 4.91525C0.291578 6.1035 0 6.9399 0 7.68038C0 9.62731 1.40402 11.3686 3.3699 11.8599C5.78359 12.463 8.23045 11.0644 8.86414 8.71959C9.00743 8.18936 9.04014 7.56925 8.94908 7.10903C8.73124 6.00811 7.81956 4.30023 6.36107 2.26083C5.6233 1.22923 4.70464 0.0573922 4.60482 0.0206089C4.524 -0.00916475 4.45094 -0.00670316 4.38105 0.0281578Z"
                            fill="white" />
                    </svg>
                </div>
                <div class="comp-data">
                    <span class="comp-label">Drink</span>
                    <div class="lines-container">
                        <div class="line drink" v-for="active in getNeedsLines(thirst)" :key="active"
                            :class="{ 'active': active }"></div>
                    </div>
                </div>
                <span class="procent">{{ thirst }}%</span>
            </div>
        </div>

        <!-- CENTER BOTTOM (Progress Bar & Text UI) -->
        <div class="bottom-part" v-if="showProgressBar || showTextUI">
            <div class="shadow"></div>
            <!-- Progress Bar -->
            <div class="ProgressBar" v-if="showProgressBar">
                <div class="data">
                    <span class="title">{{ progressTitle }}</span>
                    <span class="procent">{{ Math.floor(progressValue) }}<span>%</span></span>
                </div>
                <div class="lines">
                    <div class="line" v-for="active in progressLines" :key="active"
                        :class="{ 'active': active, 'non-active': !active }"></div>
                </div>
                <span class="desc !font-gilroy-bold">{{ progressDesc }}</span>
            </div>
            <!-- Text UI -->
            <Transition name="slide-up">
                <div class="TextUI" v-if="showTextUI">
                    <div class="key-box">
                        <span>{{ tasta }}</span>
                    </div>
                    <div class="line"></div>
                    <div class="textui-desc !font-gilroy-bold">{{ text }}</div>
                </div>
            </Transition>
        </div>

        <!-- SPEEDOMETER -->
        <div class="Speedometer" v-if="showSpeedometer">
            <div class="speedometer-shadow"></div>
            <div class="container">
                <!-- Speedometer Background SVGs -->
                <svg class="svg1" width="51" height="28" viewBox="0 0 51 28" fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                        d="M49.6095 21.7799L49.6095 3.62996C49.6095 2.29343 48.526 1.20996 47.1895 1.20996L4.83945 1.20996"
                        stroke="white" stroke-opacity="0.24" stroke-width="1.21" />
                    <rect width="2.42" height="2.42" transform="matrix(-1 0 0 1 50.8204 25.4102)" fill="white" />
                    <rect width="2.42" height="2.42" transform="matrix(-1 0 0 1 2.42 0)" fill="white" />
                </svg>
                <svg class="svg2" width="51" height="28" viewBox="0 0 51 28" fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                        d="M49.6095 21.7799L49.6095 3.62996C49.6095 2.29343 48.526 1.20996 47.1895 1.20996L4.83945 1.20996"
                        stroke="white" stroke-opacity="0.24" stroke-width="1.21" />
                    <rect width="2.42" height="2.42" transform="matrix(-1 0 0 1 50.8204 25.4102)" fill="white" />
                    <rect width="2.42" height="2.42" transform="matrix(-1 0 0 1 2.42 0)" fill="white" />
                </svg>

                <div class="Top">
                    <div class="km-data">
                        <span class="km-label !mr-3">KM/H</span>
                        <div class="km-value !tabular-nums flex items-center justify-center">
                            <span v-for="(digit, i) in speedDigits" :key="i" class="w-[2.3vh] text-center inline-block"
                                :class="digit.active ? 'text-white' : 'text-white/50'">{{ digit.char
                                }}</span>
                        </div>
                    </div>
                    <!-- Status Icons -->
                    <div class="veh-data">
                        <div class="data-group">
                            <div class="data" :class="{ 'active': seatbeltOn }">
                                <svg width="18" height="18" viewBox="0 0 13 15" fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <path fill-rule="evenodd" clip-rule="evenodd"
                                        d="M5.38686 0.0295405C4.34284 0.177895 3.48523 0.612932 2.71457 1.38513C2.16004 1.94074 1.82443 2.46802 1.58599 3.15823C1.38837 3.73029 1.35034 4.10763 1.35034 5.49569V6.60165L1.0404 6.6127C0.783299 6.62187 0.705856 6.63574 0.586289 6.69398C0.380455 6.79421 0.158678 7.02526 0.0770822 7.2245L0.00964359 7.38919L0.00145522 10.4255C-0.00344627 12.2317 0.00430967 13.5406 0.0205711 13.6562C0.0702779 14.0097 0.283348 14.3 0.600647 14.4467L0.759282 14.52L6.05 14.52L11.3407 14.52L11.4994 14.4467C11.8167 14.3 12.0297 14.0097 12.0794 13.6562C12.0957 13.5406 12.1034 12.2317 12.0985 10.4255L12.0904 7.38919L12.0229 7.2245C11.9413 7.02526 11.7195 6.79421 11.5137 6.69398C11.3941 6.63574 11.3167 6.62187 11.0596 6.6127L10.7497 6.60165V5.49569C10.7497 4.10763 10.7116 3.73029 10.514 3.15823C10.2756 2.46802 9.93996 1.94074 9.38543 1.38513C8.6622 0.660461 7.85279 0.229913 6.88651 0.0558478C6.54736 -0.00523288 5.7323 -0.0195229 5.38686 0.0295405ZM6.72263 2.05963C7.65244 2.30021 8.39501 3.02883 8.65081 3.95163C8.71006 4.16535 8.71445 4.25132 8.72454 5.39342L8.73526 6.60793L6.05 6.60793L3.36474 6.60793L3.37546 5.39342C3.38558 4.24578 3.38971 4.16638 3.44994 3.95163C3.73105 2.94937 4.54031 2.21092 5.56971 2.01728C5.85824 1.96298 6.43036 1.98401 6.72263 2.05963Z"
                                        fill="currentColor" />
                                </svg>
                            </div>
                            <div class="line" :class="{ 'active': !seatbeltOn }"></div>
                        </div>
                        <div class="data-group">
                            <div class="data" :class="{ 'active': engineOn }">
                                <svg width="18" height="18" viewBox="0 0 16 16" fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <path fill-rule="evenodd" clip-rule="evenodd"
                                        d="M2.87514 0.0410365C2.82446 0.06399 2.16544 0.702969 1.41064 1.46099C0.208243 2.66846 0.0356854 2.85344 0.0173485 2.95441C-0.0333313 3.23375 -0.055569 3.20533 1.19447 4.45951C1.83003 5.09719 2.39426 5.6399 2.44829 5.66556C2.56375 5.72035 2.74395 5.72622 2.83877 5.67828C2.93417 5.63001 5.61901 2.94857 5.67221 2.8484C5.72424 2.75044 5.72924 2.5858 5.68385 2.46476C5.64244 2.35436 3.40083 0.105042 3.27056 0.0431875C3.1509 -0.0135971 2.9976 -0.0144574 2.87514 0.0410365ZM5.48592 0.0408521C5.43524 0.0636827 5.3114 0.166743 5.21071 0.269834C5.10914 0.373812 5.10978 0.540045 5.21214 0.643243L5.70605 1.14121C6.41999 1.86103 6.49921 1.96667 6.59191 2.32274C6.67376 2.63715 6.63383 2.98729 6.48124 3.29333C6.39161 3.47309 3.51693 6.35512 3.32069 6.46196C3.0179 6.62684 2.65408 6.67312 2.3282 6.58819C1.97227 6.49545 1.86667 6.41621 1.14714 5.70197L0.64941 5.20789C0.546257 5.10549 0.380012 5.10484 0.276061 5.20643C-0.0185881 5.49441 -0.0669643 5.68409 0.091894 5.92896C0.191994 6.08321 3.63429 9.52568 3.7456 9.58283C3.83772 9.63012 4.06194 9.63034 4.15473 9.58326C4.25652 9.53161 9.51896 4.27139 9.57557 4.16474C9.6421 4.03937 9.63472 3.82729 9.55969 3.70733C9.46641 3.55817 5.99321 0.103321 5.87907 0.0461373C5.76039 -0.0133205 5.61053 -0.0153485 5.48592 0.0408521ZM7.36522 4.17779C7.49634 4.22733 7.61797 4.35918 7.65314 4.4898C7.72029 4.73925 7.73288 4.72382 6.23131 6.22686C4.72498 7.73457 4.74581 7.71758 4.49047 7.64881C4.34974 7.61089 4.19607 7.45083 4.16514 7.30992C4.10976 7.05767 4.08491 7.088 5.55564 5.61329C6.30936 4.85755 6.96829 4.21836 7.01992 4.19285C7.13123 4.13791 7.24641 4.13287 7.36522 4.17779ZM7.53541 7.53355L6.42778 8.64178C6.13633 8.93338 6.13727 9.4063 6.42988 9.69674C6.84881 10.1126 6.98632 10.2309 7.08433 10.2598C7.35002 10.3383 7.32041 10.3623 8.85398 8.82411C10.162 7.51213 10.2577 7.40895 10.2769 7.28905C10.312 7.07006 10.2293 6.94748 9.67395 6.39602C9.39606 6.12006 8.9473 6.1209 8.67045 6.3979L7.53541 7.53355ZM12.2115 6.80436C12.0809 6.86885 6.83274 12.1298 6.79297 12.2361C6.75153 12.3468 6.75162 12.5059 6.79318 12.6162C6.83379 12.7239 9.61249 15.5193 9.79973 15.6408C10.0445 15.7996 10.2342 15.7512 10.5218 15.4567C10.6234 15.3526 10.623 15.1864 10.5209 15.0829L10.1513 14.7081C9.84696 14.3995 9.5623 14.0847 9.51874 14.0086C9.27047 13.5753 9.28377 12.9868 9.55124 12.5722C9.68421 12.366 12.4554 9.61036 12.6272 9.51345C13.0427 9.27909 13.5983 9.27952 14.0093 9.51449C14.0854 9.55797 14.4 9.84307 14.7085 10.1481L15.0833 10.5186C15.1866 10.6208 15.3528 10.6213 15.4568 10.5197C15.7512 10.2319 15.7996 10.0422 15.6408 9.79731C15.5194 9.61 12.7251 6.83017 12.6175 6.78955C12.4961 6.74379 12.3212 6.75015 12.2115 6.80436ZM13.1658 10.2752C13.0706 10.3091 12.743 10.6203 11.6707 11.695C10.4913 12.8772 10.293 13.0889 10.2651 13.1953C10.1963 13.4579 10.2048 13.4692 11.3168 14.5871C11.877 15.1502 12.3867 15.6376 12.4493 15.6702C12.5842 15.7403 12.715 15.7455 12.8508 15.6864C12.9783 15.6309 15.6544 12.9466 15.6973 12.8313C15.7453 12.7021 15.7363 12.5754 15.6702 12.448C15.6377 12.3853 15.1505 11.8754 14.5875 11.315C13.4388 10.1714 13.4449 10.1758 13.1658 10.2752Z"
                                        fill="currentColor" />
                                </svg>
                            </div>
                            <div class="line" :class="{ 'active': !engineOn }"></div>
                        </div>
                        <div class="data-group">
                            <div class="data" :class="{ 'active': doorsLocked }">
                                <svg width="23" height="23" viewBox="0 0 20 15" fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <path fill-rule="evenodd" clip-rule="evenodd"
                                        d="M6.7032 0.0809241C6.3326 0.266232 6.2362 0.796707 6.51766 1.10206C6.65899 1.25543 6.80263 1.30479 7.17202 1.32707L7.21086 1.32941C7.38835 1.34011 7.5268 1.48717 7.5268 1.66498C7.5268 1.84027 7.38555 1.98282 7.21027 1.98441L6.19365 1.99368C4.70601 2.00728 4.72034 2.00484 4.51263 2.27974C4.44378 2.37085 4.40572 2.48151 4.40396 2.5957L4.39501 3.17766L4.39394 3.24746C4.38805 3.62921 4.07715 3.93573 3.69535 3.9362C3.10899 3.93692 2.98498 3.94739 2.85605 4.00722C2.50243 4.17125 2.45894 4.31182 2.45894 5.29051V5.49048C2.45894 5.8133 2.19725 6.07499 1.87443 6.07499C1.55062 6.07499 1.28715 5.81431 1.2837 5.49051L1.27877 5.02699C1.26826 4.0376 1.26326 3.9731 1.18963 3.87357C1.05064 3.68567 0.923678 3.61644 0.691351 3.60192C0.40895 3.5843 0.214291 3.69109 0.0880102 3.93287C0.0298835 4.04419 -0.000306412 4.16798 4.16564e-05 4.29356L0.00953399 7.71842L0.0190689 11.1587C0.0193852 11.2728 0.0567434 11.3838 0.125528 11.4748C0.262436 11.6562 0.424267 11.7386 0.643584 11.7386C0.902537 11.7386 1.12117 11.6006 1.24397 11.3597C1.27234 11.3041 1.28652 10.9381 1.28652 10.2613V9.82986C1.28652 9.50753 1.54783 9.24623 1.87016 9.24623C2.1938 9.24623 2.45739 9.50624 2.46183 9.82985L2.46582 10.1216L2.47528 10.8097C2.47694 10.9311 2.51868 11.0485 2.59399 11.1436C2.80692 11.4126 2.85748 11.4238 3.85827 11.4248C4.42017 11.4254 4.95152 11.6807 5.30302 12.1191L5.89794 12.861C6.53097 13.6504 7.10825 14.3421 7.18086 14.398C7.26649 14.464 7.37148 14.4999 7.47958 14.5002L11.0247 14.5099L14.5464 14.5195C14.6711 14.5198 14.7941 14.4893 14.9042 14.4306C15.0091 14.3747 15.1035 14.2851 15.1564 14.1913C15.2324 14.0563 15.2409 13.9887 15.2415 13.5159L15.2417 13.3084C15.2419 13.1328 15.3843 12.9906 15.5599 12.9906C15.7368 12.9906 15.8815 13.1315 15.8862 13.3083L15.8917 13.5159C15.9073 14.1046 15.9417 14.2129 16.1688 14.3879C16.3496 14.5272 16.5807 14.5503 16.7965 14.4508C17.0245 14.3455 19.2059 12.4377 19.296 12.2646C19.3618 12.1382 19.3651 11.997 19.3555 9.66651L19.3461 7.35346C19.3457 7.25495 19.315 7.15895 19.2582 7.07848C19.1796 6.96718 17.1516 5.37613 16.857 5.19464C16.6901 5.09183 16.3984 5.09504 16.2254 5.20156C15.9451 5.37411 15.8915 5.53553 15.8879 6.21827L15.8867 6.44126C15.8858 6.61908 15.7413 6.76273 15.5635 6.76273C15.386 6.76273 15.2421 6.6188 15.2421 6.44126V6.1686C15.2421 5.51654 15.2217 5.43501 15.0153 5.25956C14.8391 5.10971 14.6756 5.08205 13.9656 5.08182C13.6052 5.08169 13.3131 4.78961 13.3128 4.42919L13.3124 3.81118C13.3117 2.65716 13.3052 2.52649 13.2415 2.38493C13.151 2.18353 13.0158 2.07881 12.7804 2.0278C12.6735 2.00464 12.1716 1.98676 11.6284 1.98676L10.9906 1.98676C10.8113 1.98676 10.6659 1.84136 10.6659 1.662V1.57361C10.6659 1.44291 10.7715 1.33682 10.9022 1.33631C11.3734 1.33444 11.6283 1.22112 11.7635 0.953474C11.9365 0.610941 11.7687 0.177399 11.4103 0.040615C11.3395 0.0135639 10.5607 -3.81711e-05 9.08442 4.27375e-08C6.90024 3.82595e-05 6.86238 0.00129926 6.7032 0.0809241Z"
                                        fill="currentColor" />
                                </svg>
                            </div>
                            <div class="line" :class="{ 'active': !doorsLocked }"></div>
                        </div>
                    </div>
                </div>

                <div class="Middle">
                    <div class="left">
                        <i class="fas fa-gas-pump"></i>
                        <span><span class="fuel">{{ fuel }}</span>%</span>
                    </div>
                    <div class="lines">
                        <div class="line" v-for="active in fuelLines" :key="active" :class="{ 'active': active }"></div>
                    </div>
                </div>

                <div class="Bottom">
                    <div class="line" v-for="active in rpmLines" :key="active" :class="{ 'active': active }"></div>
                </div>
            </div>
        </div>

        <div class="announces-part" v-if="showAnnounce">
            <div class="shadow"></div>
            <div class="Announce">
                <div class="shadow1"></div>
                <div class="shadow2"></div>
                <div class="title">
                    <i class="fa-solid fa-bell-ring"></i>
                    <span class="label">server <span>announce</span></span>
                    <i class="fa-solid fa-bell-ring"></i>
                </div>
                <div class="announce-text">{{ announceText }}</div>
                <div class="lines">
                    <div class="line" v-for="i in 32" :key="i" :class="{ 'active': i < 8 }"></div>
                </div>
            </div>
        </div>
    </div>
</template>

<style>
/*
   Global Variables and Fonts
   Updated with new branding colors:
   Main: #FF72EC (Pink)
   Secondary: #FF21E1 (Darker Pink)
*/
:root {
    --main-color: #FF72EC;
    --second-color: #FF21E1;
    --red-color: #FF4242;
    --white-color: #FFFFFF;
    --star-color: #FFB06A;
    --gray-light: #6B6B6B;
    --silver: #D9D9D9;
    --bg-dark: rgba(16, 6, 14, 0.75);
    /* Slight pink tint to dark bg */
    --bg-shadow: #0F000A;
    --notify-error: #FF6E61;
    --notify-error-light: rgba(255, 110, 97, 0.901961);
    --notify-error-dark: #E76458;
    --notify-error-darker: #943F37;
    --notify-warning: #EDD56C;
    --notify-warning-dark: #B8A54A;
    --notify-success: #6CED88;
    --notify-success-dark: #4AAF63;
    --speed-line-red: #FF775F;
    --fuel-green: #BFFF00;
    --fuel-green-dark: #6E9300;
    --radio-green: #7BFF5E;
    --xp-gold: #FFC452;
    --xp-gold-dark: #D9A53F;
    --xp-gold-darker: #94712D;
    --warning-red: #FF1100;
    --warning-red-dark: #D11500;
    --warning-red-darker: #ED1605;
    --warning-red-darkest: #8D413B;
    --blue-primary: #00A2FF;
    --blue-dark: #005F96;
    --white-opacity-10: rgba(255, 255, 255, 0.1);
    --white-opacity-20: rgba(255, 255, 255, 0.2);
    --white-opacity-30: rgba(255, 255, 255, 0.3);
    --white-opacity-40: rgba(255, 255, 255, 0.4);
    --white-opacity-50: rgba(255, 255, 255, 0.5);
    --main-opacity-40: rgba(255, 114, 236, 0.4);
    --main-opacity-60: rgba(255, 114, 236, 0.6);
    --main-opacity-20: rgba(255, 114, 236, 0.2);
    --main-opacity-50: rgba(255, 114, 236, 0.5);
    --main-opacity-70: rgba(255, 114, 236, 0.7);
    --main-opacity-68: rgba(255, 114, 236, 0.68);
    --second-dark: #991487;
    --second-darker: #8F127E;
    --brown-dark: rgba(132, 20, 113, 0.36);
    --gray-opacity-40: rgba(77, 77, 77, 0.4);
}

.Hud {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    user-select: none;
    overflow: hidden;
}

.UserInfo {
    position: absolute;
    left: 29.67vh;
    bottom: 3.2vh;
    display: flex;
    flex-direction: column-reverse;
    gap: 1.67vh;
    width: 26.67vh;
    height: 16.67vh;
}

.UserInfo .street {
    display: flex;
    align-items: center;
    gap: 0.67vh;
    font-family: 'Purista Semibold';
    font-style: normal;
    font-weight: 600;
    font-size: 1.17vh;
    line-height: 1.33vh;
    color: var(--white-color);
}

.UserInfo .street i {
    color: var(--white-color);
    font-size: 1.17vh;
    filter: drop-shadow(0vh 0vh 0.67vh rgba(255, 255, 255, 0.58));
}

.UserInfo .street .street-name {
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 700;
    font-size: 1.5vh;
    line-height: 1.83vh;
    color: var(--white-color);
}

.UserInfo .street span:last-child {
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 700;
    font-size: 1.5vh;
    line-height: 1.83vh;
    color: var(--white-opacity-30);
}

.UserInfo .status-component {
    display: flex;
    align-items: center;
    gap: 1vh;
    margin-left: 1.4vw;
    scale: 1.2;
}

.UserInfo .status-component .box {
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    width: 2.17vh;
    height: 2.17vh;
    border-radius: 0.17vh;
}

/* Updated Food Box to inherit from main color correctly as requested */
.UserInfo .status-component .box.food {
    background: radial-gradient(100% 100% at 50% 0%, var(--main-opacity-40) 0%, var(--brown-dark) 100%);
    border: 0.08vh solid var(--main-opacity-60);
    box-shadow: 0vh 0.33vh 0vh var(--main-opacity-20), inset 0vh -0.25vh 0.65vh var(--main-opacity-50);
}

.UserInfo .status-component .box.drink {
    background: radial-gradient(100% 100% at 50% 0%, rgba(0, 162, 255, 0.44) 0%, rgba(0, 95, 150, 0.36) 100%);
    border: 0.08vh solid rgba(0, 162, 255, 0.62);
    box-shadow: 0vh 0.33vh 0vh rgba(0, 162, 255, 0.2), inset 0vh -0.25vh 0.65vh rgba(0, 162, 255, 0.5);
}

.UserInfo .status-component .comp-data {
    display: flex;
    flex-direction: column;
    gap: 0.5vh;
}

.UserInfo .status-component .comp-data .comp-label {
    font-family: 'Purista Semibold';
    font-style: normal;
    font-weight: 600;
    font-size: 1vh;
    line-height: 1.17vh;
    color: var(--white-color);
}

.UserInfo .status-component .comp-data .lines-container {
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    padding: 0.17vh;
    gap: 0.08vh;
    width: 3.87vh;
    height: 1.33vh;
    background: var(--white-opacity-10);
    border: 0.04vh solid var(--white-opacity-20);
    border-radius: 0.17vh;
}

.UserInfo .status-component .comp-data .lines-container .line {
    box-sizing: border-box;
    margin: 0 auto;
    width: 0.5vh;
    height: 1vh;
    background-color: var(--white-color);
    opacity: 0.15;
    border-radius: 0.08vh;
    transform: matrix(1, 0, -0.21, 0.98, 0, 0);
}

/* Ensure Food progress bar inherits from main color (pink) */
.UserInfo .status-component .comp-data .lines-container .line.active.food {
    opacity: 1;
    background: linear-gradient(180deg, var(--main-color) 0%, var(--second-dark) 100%);
    border: 0.06vh solid var(--main-color);
}

.UserInfo .status-component .comp-data .lines-container .line.active.drink {
    opacity: 1;
    background: linear-gradient(180deg, var(--blue-primary) 0%, var(--blue-dark) 100%);
    border: 0.06vh solid var(--blue-primary);
}

.UserInfo .status-component .procent {
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 700;
    font-size: 1.33vh;
    line-height: 1.58vh;
    color: var(--white-color);
}

.RightHud {
    position: absolute;
    top: 2vh;
    right: 2vh;
    display: flex;
    flex-direction: column;
    gap: 0.83vh;
}

.RightHud .shadow {
    position: absolute;
    width: 59.5vh;
    height: 30.58vh;
    right: -33.33vh;
    filter: blur(12.5vh);
    top: -10.83vh;
    background: var(--bg-shadow);
    z-index: 1;
}

.RightHud .Top {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 1.25vh;
    z-index: 2;
}

.RightHud .Top .server-name {
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 700;
    font-size: 3vh;
    background: radial-gradient(116.65% 138.39% at 50% 9.82%, var(--white-color) 0%, var(--gray-light) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    color: transparent;
    text-transform: uppercase;
}

.RightHud .Top .server-name span {
    background: linear-gradient(90deg, var(--main-color) 0%, var(--second-color) 100%);
    -webkit-text-fill-color: transparent;
    background-clip: text;
    color: transparent;
    text-shadow: 0vh 0vh 1.701vh var(--main-color);
}

.RightHud .Middle-Section {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: end;
    gap: 1.25vh;
    z-index: 2;
}

.RightHud .Middle-Section .box-data {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0.67vh;
}

.RightHud .Middle-Section .box-data .box {
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    padding: 0.75vh 0.83vh;
    gap: 0.83vh;
    box-sizing: border-box;
    width: 2vh;
    height: 2vh;
    background: radial-gradient(100% 100% at 50% 0%, var(--main-opacity-40) 0%, var(--brown-dark) 100%);
    border: 0.08vh solid var(--main-opacity-60);
    box-shadow: 0vh 0.33vh 0vh var(--main-opacity-20), inset 0vh -0.25vh 0.65vh var(--main-opacity-50);
    border-radius: 0.17vh;
}

.RightHud .Middle-Section .box-data .box i {
    font-size: 0.83vh;
    font-weight: 600;
    line-height: 1.42vh;
    color: var(--main-color);
}

.RightHud .Middle-Section .box-data .data {
    display: flex;
    flex-direction: column;
}

.RightHud .Middle-Section .box-data .data .label {
    font-family: 'Purista SemiBold';
    font-style: normal;
    font-weight: 600;
    font-size: 1vh;
    color: var(--white-color);
    text-align: right;
}

.RightHud .Middle-Section .box-data .data .value {
    font-family: 'Purista SemiBold';
    font-style: normal;
    font-weight: 600;
    font-size: 1vh;
    text-align: right;
    color: var(--main-color);
}

.RightHud .Middle-Section .box-data .box i.users {
    font-size: 0.83vh;
}

.RightHud .Middle-Section .box-data .box i.id {
    font-size: 1.08vh;
}

.RightHud .Middle-Section .box-data .data .line {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: flex-end;
    padding: 0vh;
    gap: 0.83vh;
    box-sizing: border-box;
    width: 3.42vh;
    height: 0.33vh;
    background: var(--white-opacity-20);
    border-radius: 0.17vh;
}

.RightHud .Middle-Section .box-data .data .line .value {
    display: flex;
    height: 100%;
    background: linear-gradient(90deg, var(--main-color) 0%, var(--second-dark) 100%);
    border-radius: 0.17vh;
}

.RightHud .UserData {
    display: flex;
    position: relative;
    z-index: 2;
    flex-direction: column;
    align-items: end;
    gap: 1.42vh;
    margin-right: 0.83vh;
    margin-top: 2.75vh;
}

.RightHud .UserData .box-data {
    position: relative;
    display: flex;
    flex-direction: row;
    align-items: end;
    justify-content: center;
    gap: 0.83vh;
}

.RightHud .UserData .box-data .box {
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    padding: 0.58vh;
    gap: 0.83vh;
    box-sizing: border-box;
    width: 2.75vh;
    height: 2.75vh;
    background: radial-gradient(100% 100% at 50% 0%, rgba(255, 255, 255, 0.44) 0%, var(--gray-opacity-40) 100%);
    border: 0.08vh solid rgba(255, 255, 255, 0.23);
    border-radius: 0.17vh;
}

.RightHud .UserData .box-data .box i {
    filter: drop-shadow(0vh 0vh 0.67vh rgba(255, 255, 255, 0.58));
    color: white;
}

.RightHud .UserData .box-data .box i.bank {
    font-size: 1.04vh;
}

.RightHud .UserData .box-data .data {
    display: flex;
    flex-direction: column;
    gap: 0vh;
    align-items: end;
}

.RightHud .UserData .box-data .data .label {
    font-family: 'Purista Medium';
    font-style: normal;
    font-weight: 500;
    font-size: 1vh;
    text-align: right;
    color: var(--main-color);
}

.RightHud .UserData .box-data .data .value {
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 700;
    font-size: 1.33vh;
    background: radial-gradient(116.65% 138.39% at 50% 9.82%, #FFFFFF 0%, #6B6B6B 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    text-fill-color: transparent;
}

.RightHud .UserData .box-data .line {
    position: absolute;
    width: 0.17vh;
    height: 1vh;
    background: var(--white-color);
    box-shadow: 0vh 0vh 0.59vh var(--white-opacity-50);
    border-radius: 0.42vh;
    top: 50%;
    right: -2.75vh;
    transform: translateY(-50%);
}

.RightHud .Pistol {
    display: flex;
    position: relative;
    z-index: 2;
    flex-direction: row-reverse;
    align-items: center;
    gap: 1vh;
    margin-right: 0.83vh;
    margin-top: 1.67vh;
}

.RightHud .Pistol .line {
    display: flex;
    width: 0.17vh;
    height: 1vh;
    background: var(--white-color);
    box-shadow: 0vh 0vh 0.59vh var(--white-opacity-50);
    border-radius: 0.42vh;
}

.RightHud .Pistol .data {
    display: flex;
    flex-direction: column;
    gap: 0.25vh;
    align-items: end;
}

.RightHud .Pistol .data .label {
    font-family: 'Purista Medium';
    font-style: normal;
    font-weight: 500;
    font-size: 1.08vh;
    text-align: right;
    color: var(--main-color);
}

.RightHud .Pistol .data .value {
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 700;
    font-size: 1.33vh;
    color: var(--white-color);
}

.RightHud .Pistol .data .value span {
    color: var(--white-opacity-40);
}

.RightHud .Radio {
    display: flex;
    position: relative;
    z-index: 2;
    flex-direction: column;
    align-items: end;
    gap: 1vh;
    margin-right: 0.83vh;
    margin-top: 1.67vh;
}

.RightHud .Radio .freq {
    display: flex;
    align-items: center;
    flex-direction: row;
    gap: 0.67vh;
    justify-content: end;
}

.RightHud .Radio .freq .label {
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    padding: 0.33vh;
    gap: 0.5vh;
    line-height: 1vh;
    box-sizing: border-box;
    background: radial-gradient(100% 100% at 50% 0%, var(--main-opacity-40) 0%, var(--brown-dark) 100%);
    border: 0.08vh solid var(--main-opacity-60);
    box-shadow: 0vh 0.17vh 0vh var(--main-opacity-20), inset 0vh -0.25vh 0.65vh var(--main-opacity-50);
    border-radius: 0.17vh;
}

.RightHud .Radio .freq .label span {
    font-family: 'Purista Medium';
    font-style: normal;
    font-weight: 500;
    font-size: 1.08vh;
    text-align: right;
    color: var(--white-color);
    margin-bottom: -0.17vh;
}

.RightHud .Radio .freq .label i {
    font-size: 1vh;
    color: var(--white-color);
}

.RightHud .Radio .freq .freq-number {
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 700;
    font-size: 1.17vh;
    color: var(--white-color);
}

.RightHud .Radio .list {
    display: flex;
    align-items: end;
    flex-direction: column;
    gap: 0.33vh;
}

.RightHud .Radio .list .user {
    display: flex;
    gap: 0.5vh;
    align-items: center;
}

.RightHud .Radio .list .user svg.green path {
    fill: #7BFF5E;
}

.RightHud .Radio .list .user .user-name {
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 400;
    font-size: 1.25vh;
}

.RightHud .Radio .list .user .user-name.green {
    color: var(--radio-green);
}

.RightHud .Radio .list .user .user-name.active {
    color: var(--white-color);
}

.RightHud .Radio .list .user .user-name.non-active {
    color: #FFFFFF34;
}

.RightHud .Radio .list .user svg.active path {
    fill: var(--white-color);
}

.RightHud .Radio .list .user svg.non-active path {
    fill: #FFFFFF34;
}

.bottom-part {
    position: absolute;
    display: flex;
    flex-direction: column-reverse;
    bottom: 1.67vh;
    left: 50%;
    align-items: center;
    justify-content: center;
    transform: translateX(-50%);
    gap: 2.5vh;
}

.bottom-part .shadow {
    position: absolute;
    width: 48.67vh;
    height: 29.83vh;
    left: calc(50% - 48.67vh/2);
    bottom: -25vh;
    background: var(--bg-shadow);
    filter: blur(12.5vh);
}

.ProgressBar {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.83vh;
    position: relative;
    z-index: 2;
}

.ProgressBar .data {
    display: flex;
    flex-direction: row;
    align-items: center;
    width: 100%;
    justify-content: space-between;
}

.ProgressBar .data .title {
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 400;
    font-size: 1.33vh;
    color: var(--white-color);
}

.ProgressBar .data .procent {
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 400;
    font-size: 1.33vh;
    color: var(--white-color);
}

.ProgressBar .data .procent span {
    color: var(--main-color);
}

.ProgressBar .lines {
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    padding: 0.2vh 0.4vh;
    gap: 0.1vh;
    width: 21.19vh;
    height: 2.02vh;
    background: var(--white-opacity-10);
    border: 0.05vh solid var(--white-opacity-20);
    border-radius: 0.2vh;
}

.ProgressBar .lines .line {
    box-sizing: border-box;
    width: 0.67vh;
    height: 1vh;
    border-radius: 0.1vh;
    transform: matrix(1, 0, -0.21, 0.98, 0, 0);
}

.line.non-active {
    background: var(--white-opacity-20);
}

.line.active {
    background: linear-gradient(180deg, var(--main-color) 0%, var(--second-dark) 100%);
    border: 0.06vh solid var(--main-color);
}

.ProgressBar .desc {
    width: 100%;
    font-family: 'Purista Medium';
    font-style: normal;
    font-weight: 500;
    font-size: 1.08vh;
    text-align: center;
    color: var(--white-opacity-40);
}

.ProgressBar .desc span {
    color: var(--red-color);
}

.TextUI {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    flex-direction: column;
    justify-content: center;
    gap: 1.33vh;
}

.TextUI .key-box {
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    padding: 0.75vh 0.83vh;
    gap: 0.83vh;
    box-sizing: border-box;
    width: 3.33vh;
    height: 3.33vh;
    background: radial-gradient(100% 100% at 50% 0%, var(--main-opacity-40) 0%, var(--brown-dark) 100%);
    border: 0.08vh solid var(--main-opacity-60);
    box-shadow: 0vh 0.33vh 0vh var(--main-opacity-20), inset 0vh -0.25vh 0.65vh var(--main-opacity-50);
    border-radius: 0.17vh;
}

.TextUI .key-box span {
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 700;
    font-size: 2vh;
    text-align: right;
    color: var(--white-color);
}

.TextUI .line {
    width: 1.33vh;
    height: 0.17vh;
    background: var(--white-color);
    box-shadow: 0vh 0vh 1vh var(--white-color);
    border-radius: 0.42vh;
}

.TextUI .textui-desc {
    width: 12.83vh;
    text-align: center;
    font-style: normal;
    font-weight: 300;
    font-size: 1.25vh;
    margin-top: -0.67vh;
    color: var(--white-color);
}

.TextUI .textui-desc span {
    color: var(--main-color);
}

.Speedometer {
    position: absolute;
    width: 20.57vh;
    bottom: 4.17vh;
    right: 4.17vh;
}

.Speedometer .speedometer-shadow {
    position: absolute;
    width: 48.67vh;
    height: 29.83vh;
    bottom: -16.67vh;
    right: -25vh;
    background: var(--bg-shadow);
    filter: blur(12.5vh);
}

.Speedometer .container {
    position: relative;
    width: 100%;
    height: 100%;
}

.Speedometer .container .svg1 {
    position: absolute;
    top: -0.67vh;
    right: -1.08vh;
}

.Speedometer .container .svg2 {
    position: absolute;
    bottom: -1.08vh;
    right: -1.08vh;
    transform: scaleY(-1);
}

.Speedometer .container .Top {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: end;
}

.Speedometer .container .Top .km-data {
    display: flex;
    width: 95px;
    flex-direction: column;
    align-items: end;
}

.Speedometer .container .Top .km-data .km-label {
    font-family: 'Purista Medium';
    font-style: normal;
    font-weight: 500;
    font-size: 1.61vh;
    line-height: 1.61vh;
    text-align: center;
    letter-spacing: 0.04em;
    color: var(--silver);
    margin-bottom: -0.5vh;
}

.Speedometer .container .Top .km-data .km-value {
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 700;
    font-size: 5.24vh;
    line-height: 5.24vh;
    text-align: center;
    color: var(--white-color);
    text-shadow: 0vh 0.4vh 1.82vh rgba(255, 255, 255, 0.5);
    width: 9vh;
}

.Speedometer .container .Top .veh-data {
    display: flex;
    flex-direction: row-reverse;
    align-items: center;
    margin-bottom: 0.67vh;
    gap: 0.58vh;
}

.Speedometer .container .Top .veh-data .data-group {
    display: flex;
    flex-direction: row;
    align-items: center;
}

.Speedometer .container .Top .veh-data .data {
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    padding: 0.71vh;
    width: 2.42vh;
    height: 2.42vh;
    background: radial-gradient(100% 100% at 50% 0%, rgba(255, 255, 255, 0.44) 0%, var(--gray-opacity-40) 100%);
    border: 0.1vh solid rgba(255, 255, 255, 0.23);
    border-radius: 0.2vh;
    color: white;
}

.Speedometer .container .Top .veh-data .data.active {
    background: radial-gradient(100% 100% at 50% 0%, var(--main-opacity-40) 0%, var(--brown-dark) 100%);
    border-color: var(--main-color);
    color: var(--main-color);
}

.Speedometer .container .Top .veh-data .data svg {
    scale: 1.2;
}

.Speedometer .container .Top .veh-data .line {
    width: 0.2vh;
    height: 1.01vh;
    background: var(--white-opacity-20);
    box-shadow: none;
    border-radius: 0.5vh;
    margin-left: 0.5vh;
    margin-right: 0.5vh;
}

.Speedometer .container .Top .veh-data .line.active {
    background: var(--speed-line-red);
    box-shadow: 0vh 0vh 0.72vh rgba(255, 119, 95, 0.45);
}

.Middle {
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    padding: 0.2vh 0.4vh;
    gap: 0.1vh;
    width: 100%;
    height: 2.02vh;
    background: var(--white-opacity-10);
    border: 0.05vh solid var(--white-opacity-20);
    border-radius: 0.2vh;
}

.Middle .left {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 1vh;
}

.Middle .left i {
    color: var(--fuel-green);
    text-shadow: 0vh 0.4vh 1.82vh #bfff0069;
    font-size: 1vh;
}

.Middle .left span {
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 700;
    font-size: 1.41vh;
    line-height: 1.67vh;
    color: var(--fuel-green);
}

.Middle .left span .fuel {
    color: var(--white-color);
}

.Middle .lines {
    display: flex;
    flex-direction: row;
    gap: 0.33vh;
}

.Middle .lines .line {
    display: flex;
    width: 0.61vh;
    height: 1.01vh;
    transition: 0.3s ease;
    background: var(--white-opacity-20);
    border-radius: 0.1vh;
    transform: matrix(1, 0, -0.21, 0.98, 0, 0);
}

.Middle .lines .line.active {
    background: linear-gradient(180deg, var(--fuel-green) 0%, var(--fuel-green-dark) 100%);
    border: none;
}

.Bottom {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    padding: 0vh;
    gap: 0.3vh;
    width: 100%;
    height: 2.52vh;
    margin-top: 1vh;
    margin-bottom: 0.5vh;
}

.Bottom .line {
    margin: 0 auto;
    width: 0.71vh;
    height: 100%;
    background: rgba(26, 17, 0, 0.55);
    border-radius: 0.2vh;
}

.Bottom .line.active {
    background: linear-gradient(180deg, var(--main-color) 0%, var(--second-dark) 100%);
    border: 0.1vh solid var(--main-color);
}

.announces-part {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    top: 3.08vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.67vh;
}

.announces-part .shadow {
    position: absolute;
    width: 68.33vh;
    height: 29.83vh;
    left: 50%;
    transform: translateX(-50%);
    top: -14.92vh;
    background: var(--bg-shadow);
    z-index: -1;
    filter: blur(13.54vh);
}

.Announce {
    position: relative;
    box-sizing: border-box;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0.83vh 0vh;
    gap: 1vh;
    width: 29.17vh;
    z-index: 2;
    min-height: 8.24vh;
    background: var(--bg-dark);
    border-radius: 0.33vh;
}

.Announce .shadow1 {
    position: absolute;
    width: 5.67vh;
    height: 2.58vh;
    left: -1.17vh;
    top: -2.25vh;
    background: var(--main-color);
    filter: blur(2.92vh);
}

.Announce .shadow2 {
    position: absolute;
    width: 5.17vh;
    height: 1.75vh;
    left: 20vh;
    top: 8vh;
    background: var(--main-color);
    filter: blur(3.35vh);
}

.Announce .title {
    display: flex;
    width: 100%;
    justify-content: center;
    align-items: center;
    gap: 0.83vh;
}

.Announce .title .label {
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 700;
    font-size: 2vh;
    margin-bottom: -0.42vh;
    background: radial-gradient(116.65% 138.39% at 50% 9.82%, var(--white-color) 0%, var(--gray-light) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    text-shadow: 0vh 0vh 1.53vh rgba(255, 255, 255, 0.42);
    text-transform: uppercase;
}

.Announce .title .label span {
    background: linear-gradient(90deg, var(--main-color) 0%, var(--second-color) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    text-fill-color: transparent;
    text-shadow: 0vh 0vh 1.58vh var(--main-opacity-68);
}

.Announce .title i {
    font-size: 1.08vh;
    color: var(--white-color);
    margin-bottom: -0.25vh;
}

.Announce .announce-text {
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    padding: 0.33vh;
    gap: 0.83vh;
    width: 90%;
    min-height: 2.5vh;
    border: 0.04vh solid var(--white-opacity-10);
    border-radius: 0.33vh;
    font-family: 'Purista Medium';
    font-style: normal;
    font-weight: 500;
    font-size: 1vh;
    color: var(--white-opacity-40);
}

.Announce .lines {
    display: flex;
    flex-direction: row;
    align-items: center;
    width: 90%;
    gap: 0.25vh;
}

.Announce .lines .line {
    margin: 0 auto;
    width: 0.67vh;
    height: 0.33vh;
    background: var(--white-opacity-20);
    border-radius: 0.1vh;
    transform: matrix(1, 0, -0.21, 0.98, 0, 0);
}

.Announce .lines .line.active {
    box-sizing: border-box;
    background: linear-gradient(180deg, var(--main-color) 0%, var(--second-darker) 100%);
    border: 0.06vh solid var(--main-color);
}

.slide-up-enter-active,
.slide-up-leave-active {
    transition: all 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
    transform: translateY(5vh);
    opacity: 0;
}
</style>
