<script setup>
import { ref, onMounted, onBeforeUnmount, computed, watch } from 'vue';

const mp = window.mp; // RAGE Multiplayer object

// --- State ---
const charCreatorVisible = ref(false);

const character = ref({
    nume: '',
    prenume: '',
    varsta: 21,
    inaltime: 175,
    gender: 'male',
    similarity: 25,
    fatherId: 0,
    motherId: 21,
    eyes: { size: 25, colorId: 0 },
    eyebrows: { height: 25, thickness: 25 },
    hair: { primaryColorId: 0, secondaryColorId: 0, facialColorId: 0 },
    noseLips: {
        height: 25, thickness1: 25, thickness2: 25, thickness3: 25,
        thickness4: 25, thickness5: 25, thickness6: 25
    },
    cheeks: { height: 25, thickness1: 25, thickness2: 25 },
    lowerFace: {
        height: 25, thickness1: 25, thickness2: 25, thickness3: 25,
        thickness4: 25, thickness5: 25, thickness6: 25
    }
});

// --- Data Options ---
const momOptions = ref([
    { id: 21, name: 'Hannah' }, { id: 23, name: 'Jasmine' }, { id: 24, name: 'Giselle' },
    { id: 25, name: 'Amelia' }, { id: 26, name: 'Isabella' }, { id: 27, name: 'Zoe' },
    { id: 28, name: 'Ava' }, { id: 29, name: 'Camila' }, { id: 30, name: 'Violet' },
    { id: 31, name: 'Sophia' }, { id: 32, name: 'Evelyn' }, { id: 33, name: 'Nicole' },
    { id: 34, name: 'Ashley' }, { id: 35, name: 'Grace' }, { id: 36, name: 'Brianna' },
    { id: 37, name: 'Natalie' }, { id: 38, name: 'Olivia' }, { id: 39, name: 'Elizabeth' },
    { id: 40, name: 'Charlotte' }, { id: 41, name: 'Emma' }, { id: 42, name: 'Misty' }
]);

const dadOptions = ref([
    { id: 0, name: 'Benjamin' }, { id: 1, name: 'Daniel' }, { id: 2, name: 'Joshua' },
    { id: 3, name: 'Noah' }, { id: 4, name: 'Andrew' }, { id: 5, name: 'Juan' },
    { id: 6, name: 'Alex' }, { id: 7, name: 'Isaac' }, { id: 8, name: 'Evan' },
    { id: 9, name: 'Ethan' }, { id: 10, name: 'Vincent' }, { id: 11, name: 'Diego' },
    { id: 12, name: 'Adrian' }, { id: 13, name: 'Gabriel' }, { id: 14, name: 'Michael' },
    { id: 15, name: 'Santiago' }, { id: 16, name: 'Kevin' }, { id: 17, name: 'Louis' },
    { id: 18, name: 'Samuel' }, { id: 19, name: 'Anthony' }, { id: 20, name: 'John' },
    { id: 44, name: 'Claude' }, { id: 45, name: 'Niko' }, { id: 46, name: 'John' }
]);

const maleHairOptions = ref([
    { id: 0, name: 'Ras Complet' }, { id: 1, name: 'Scurt Militar' }, { id: 2, name: 'Creasta Falsa' },
    { id: 3, name: 'Hipster' }, { id: 4, name: 'Carare Laterala' }, { id: 5, name: 'Tuns Scurt' },
    { id: 6, name: 'Motociclist' }, { id: 7, name: 'Coada de Cal' }, { id: 8, name: 'Codite Afro' },
    { id: 9, name: 'Dat pe Spate' }, { id: 10, name: 'Scurt Periat' }, { id: 11, name: 'tepos' },
    { id: 12, name: 'Caesar' }, { id: 13, name: 'Filat' }, { id: 14, name: 'Dread-uri' },
    { id: 15, name: 'Par Lung' }, { id: 16, name: 'Bucle Rebele' }
]);

const femaleHairOptions = ref([
    { id: 0, name: 'Ras Complet' }, { id: 1, name: 'Scurt' }, { id: 2, name: 'Bob Stratificat' },
    { id: 3, name: 'Codite' }, { id: 4, name: 'Coada de Cal' }, { id: 5, name: 'Creasta Împletita' },
    { id: 6, name: 'Împletituri' }, { id: 7, name: 'Bob' }, { id: 8, name: 'Creasta Falsa' },
    { id: 9, name: 'Coc Frantuzesc' }, { id: 10, name: 'Bob Lung' }, { id: 11, name: 'Prins Lejer' }
]);

const hairColors = ref([
    { hex: '#1c1f21', id: 0 }, { hex: '#272a2c', id: 1 }, { hex: '#312e2c', id: 2 },
    { hex: '#35261c', id: 3 }, { hex: '#4b321f', id: 4 }, { hex: '#5c3b24', id: 5 },
    { hex: '#6d4c35', id: 6 }, { hex: '#6b503b', id: 7 }, { hex: '#765c45', id: 8 },
    { hex: '#7f684e', id: 9 }, { hex: '#99815d', id: 10 }, { hex: '#a79369', id: 11 },
    { hex: '#bba063', id: 13 }, { hex: '#d6b97b', id: 14 }, { hex: '#dac38e', id: 15 },
    { hex: '#9f7f59', id: 16 }, { hex: '#845039', id: 17 }, { hex: '#682b1f', id: 18 },
    { hex: '#61120c', id: 19 }, { hex: '#640f0a', id: 20 }, { hex: '#7c140f', id: 21 },
    { hex: '#a02e19', id: 22 }, { hex: '#b64b28', id: 23 }, { hex: '#a2502f', id: 24 },
    { hex: '#aa4e2b', id: 25 }, { hex: '#626262', id: 26 }, { hex: '#808080', id: 27 },
    { hex: '#aaaaaa', id: 28 }, { hex: '#c5c5c5', id: 29 }, { hex: '#463955', id: 30 }
]);

const facialHairOptions = ref([
    { id: 255, name: 'Barbierit' }, { id: 0, name: 'Barba Scurta' },
    { id: 1, name: 'Balbo' }, { id: 2, name: 'Barba Rotunda' }, { id: 3, name: 'Cioc' }
]);

const nationalityOptions = ref(['Nicio', 'Roman', 'American', 'Francez', 'German', 'Italian', 'Spaniol']);
const nationalityIndex = ref(0);

// --- Computed & Logic ---
const hairTypeOptions = computed(() => character.value.gender === 'male' ? maleHairOptions.value : femaleHairOptions.value);
const hairTypeIndex = ref(0);
const facialHairIndex = ref(0);

// Calendar
const selectedYear = ref(2000);
const selectedMonth = ref(0);
const selectedDay = ref(1);
const months = ['IANUARIE', 'FEBRUARIE', 'MARTIE', 'APRILIE', 'MAI', 'IUNIE', 'IULIE', 'AUGUST', 'SEPTEMBRIE', 'OCTOMBRIE', 'NOIEMBRIE', 'DECEMBRIE'];
const daysInMonth = computed(() => new Date(selectedYear.value, selectedMonth.value + 1, 0).getDate());
const startDayOffset = computed(() => new Date(selectedYear.value, selectedMonth.value, 1).getDay());

const calendarDays = computed(() => {
    let days = [];
    let prevMonthDays = new Date(selectedYear.value, selectedMonth.value, 0).getDate();
    for (let i = startDayOffset.value - 1; i >= 0; i--) {
        days.push({ num: prevMonthDays - i, current: false });
    }
    for (let i = 1; i <= daysInMonth.value; i++) {
        days.push({ num: i, current: true });
    }
    return days;
});

// Face Features Tabs
const featureTab = ref('nose'); // 'nose', 'cheeks', 'chin'
const noseLipsSliders = ref([
    { label: 'Inaltime Nas', key: 'height' }, { label: 'Latime Nas', key: 'thickness1' },
    { label: 'Lungime Nas', key: 'thickness2' }, { label: 'Punte Nas', key: 'thickness3' },
    { label: 'Varf Nas', key: 'thickness4' }, { label: 'Deplasare Nas', key: 'thickness5' },
    { label: 'Grosime Buze', key: 'thickness6' }
]);
const cheeksSliders = ref([
    { label: 'Inaltime Obraji', key: 'height' }, { label: 'Latime Obraji', key: 'thickness1' },
    { label: 'Adancime Obraji', key: 'thickness2' }
]);
const lowerFaceSliders = ref([
    { label: 'Inaltime Barbie', key: 'height' }, { label: 'Latime Barbie', key: 'thickness1' },
    { label: 'Adancime Barbie', key: 'thickness2' }, { label: 'Latime Maxilar', key: 'thickness3' },
    { label: 'Inaltime Maxilar', key: 'thickness4' }
]);

// --- Helper Functions ---
const getRangeStyle = (val, max = 100, min = 0) => {
    const percent = ((val - min) / (max - min)) * 100;
    return {
        background: `linear-gradient(to right, #FF72EC 0%, #FF72EC ${percent}%, rgba(255, 255, 255, 0.15) ${percent}%, rgba(255, 255, 255, 0.15) 100%)`
    };
};

const changeMonth = (dir) => {
    let newMonth = selectedMonth.value + dir;
    if (newMonth > 11) { newMonth = 0; selectedYear.value++; }
    if (newMonth < 0) { newMonth = 11; selectedYear.value--; }
    selectedMonth.value = newMonth;
    updateAge();
};

const selectDay = (day) => {
    if (day.current) {
        selectedDay.value = day.num;
        updateAge();
    }
};

const updateAge = () => {
    const birthDate = new Date(selectedYear.value, selectedMonth.value, selectedDay.value);
    const diff = Date.now() - birthDate.getTime();
    const ageDate = new Date(diff);
    character.value.varsta = Math.abs(ageDate.getUTCFullYear() - 1970);
};
const validateYear = () => {
    // Ensure it's a number
    let year = parseInt(selectedYear.value);

    // Fallback if empty or NaN
    if (isNaN(year)) year = 2000;

    // Clamp values
    if (year > 2024) year = 2024;
    if (year < 1900) year = 1900;

    selectedYear.value = year;
    updateAge(); // Recalculate age after validation
};
// Year input watcher
// watch(selectedYear, () => {
//     if (selectedYear.value > 2024) selectedYear.value = 2024;
//     if (selectedYear.value < 1900) selectedYear.value = 1900;
//     updateAge();
// });

// Selection Helpers
const selectMother = (id) => { character.value.motherId = id; updateParents(); };
const selectFather = (id) => { character.value.fatherId = id; updateParents(); };
const setGender = (g) => {
    character.value.gender = g;
    // Immediately update the model when gender is selected
    if (mp) {
        const model = g === 'male' ? 'mp_m_freemode_01' : 'mp_f_freemode_01';
        mp.trigger('cl:setPlayerModel', model);
        // Reset hair to first option for new gender
        hairTypeIndex.value = 0;
        updateHairType();
    }
};

const prevNat = () => { nationalityIndex.value = (nationalityIndex.value - 1 + nationalityOptions.value.length) % nationalityOptions.value.length; };
const nextNat = () => { nationalityIndex.value = (nationalityIndex.value + 1) % nationalityOptions.value.length; };

const prevHair = () => { hairTypeIndex.value = (hairTypeIndex.value - 1 + hairTypeOptions.value.length) % hairTypeOptions.value.length; updateHairType(); };
const nextHair = () => { hairTypeIndex.value = (hairTypeIndex.value + 1) % hairTypeOptions.value.length; updateHairType(); };

const prevBeard = () => { facialHairIndex.value = (facialHairIndex.value - 1 + facialHairOptions.value.length) % facialHairOptions.value.length; updateFacialHair(); };
const nextBeard = () => { facialHairIndex.value = (facialHairIndex.value + 1) % facialHairOptions.value.length; updateFacialHair(); };

// RAGE Logic
function updateParents() {
    if (!mp) return;
    const sim = 1 - character.value.similarity / 50;
    mp.trigger('cl:updateCharacterAppearance', character.value.fatherId, character.value.motherId, sim);
}
function updateHairType() {
    if (!mp) return;
    const drawable = hairTypeOptions.value[hairTypeIndex.value].id;
    mp.trigger('cl:updateComponent', 2, drawable, 0);
}
function updateFacialHair() {
    if (!mp) return;
    const style = facialHairOptions.value[facialHairIndex.value].id;
    mp.trigger('cl:updateAppearance', 1, style, 1.0, 0);
}
function updateFeature(index, val) {
    if (!mp) return;
    const featureVal = (val - 25) / 25;
    mp.trigger('cl:updateFeature', index, featureVal);
}
function updateHairColor(colorId) {
    character.value.hair.primaryColorId = colorId;
    if (mp) mp.trigger('cl:updateHairColor', colorId, colorId);
}

// Gender watcher is now handled in setGender function for immediate feedback
// watch(() => character.value.similarity, updateParents);

// Final Actions
const confirmCharacter = () => {
    if (!mp) return;
    const nationality = nationalityOptions.value[nationalityIndex.value];
    mp.trigger('cl:createCharacter', character.value.gender === 'male' ? 'mp_m_freemode_01' : 'mp_f_freemode_01',
        character.value.nume, character.value.prenume, character.value.varsta, character.value.inaltime, nationality, character.value.gender);
    charCreatorVisible.value = false;
};

const randomize = () => {
    character.value.gender = Math.random() < 0.5 ? 'male' : 'female';
    character.value.nume = "Random";
    character.value.prenume = "User";
    character.value.inaltime = Math.floor(Math.random() * 40 + 160);
    character.value.similarity = Math.floor(Math.random() * 50);
    const mIdx = Math.floor(Math.random() * momOptions.value.length);
    const fIdx = Math.floor(Math.random() * dadOptions.value.length);
    character.value.motherId = momOptions.value[mIdx].id;
    character.value.fatherId = dadOptions.value[fIdx].id;
    updateParents();
    for (let k in character.value.noseLips) character.value.noseLips[k] = Math.floor(Math.random() * 50);
    for (let k in character.value.cheeks) character.value.cheeks[k] = Math.floor(Math.random() * 50);
    for (let k in character.value.lowerFace) character.value.lowerFace[k] = Math.floor(Math.random() * 50);
};

// Zoom functionality - Ctrl+Scroll to zoom, normal scroll for UI
const handleWheelOnCharacter = (e) => {
    if (!charCreatorVisible.value || !mp) return;

    // Only zoom if Ctrl key is pressed
    if (e.ctrlKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? 1 : -1;
        mp.trigger('zoomCamera', delta);
    }
    // Otherwise allow normal scrolling
};



// onMounted(() => {
//     window.addEventListener('wheel', handleWheelOnCharacter, { passive: false });
// });

// onBeforeUnmount(() => {
//     window.removeEventListener('wheel', handleWheelOnCharacter);
// });
</script>

<template>
    <div class="CharacterCreator !z-[100000]" v-if="charCreatorVisible">
        <img :src='`assets/bgtuning2.webp`' alt="bg" class="bg" />
        <div class="container">
            <div class="line"></div>
            <div class="shadow1"></div>
            <div class="shadow2"></div>

            <svg class="svg1" width="42" height="23" viewBox="0 0 42 23" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 18L1 3C1 1.89543 1.89543 1 3 1L38 1" stroke="white" stroke-opacity="0.24" />
                <rect y="21" width="2" height="2" fill="white" />
                <rect x="40" width="2" height="2" fill="white" />
            </svg>
            <svg class="svg2" width="42" height="23" viewBox="0 0 42 23" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 18L1 3C1 1.89543 1.89543 1 3 1L38 1" stroke="white" stroke-opacity="0.24" />
                <rect y="21" width="2" height="2" fill="white" />
                <rect x="40" width="2" height="2" fill="white" />
            </svg>

            <div class="content-container">
                <!-- Header -->
                <div class="header">
                    <div class="box">
                        <svg width="15" height="14" viewBox="0 0 15 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path
                                d="M7.49703 2.24793C7.35116 2.24801 7.20848 2.29062 7.08646 2.37054C6.96444 2.45047 6.86837 2.56424 6.81003 2.69793C6.68988 2.97124 6.46609 3.18562 6.18788 3.29393C5.90967 3.40223 5.59983 3.39558 5.32653 3.27543C5.05322 3.15529 4.83883 2.9315 4.73053 2.65329C4.62223 2.37508 4.62888 2.06524 4.74903 1.79193C4.94065 1.35636 5.23314 0.972616 5.60235 0.672396C5.97156 0.372176 6.40689 0.164092 6.87239 0.0653265C7.33789 -0.0334387 7.82021 -0.0200512 8.27951 0.104383C8.73882 0.228818 9.16193 0.46073 9.51392 0.780967C9.86591 1.1012 10.1367 1.50058 10.3038 1.94612C10.471 2.39165 10.5298 2.87056 10.4753 3.3433C10.4209 3.81603 10.2547 4.26904 9.99066 4.66489C9.72657 5.06075 9.3721 5.38811 8.95653 5.61993C8.87207 5.66567 8.7922 5.71942 8.71803 5.78043L13.6995 8.66493C14.1931 8.95037 14.5787 9.39065 14.7966 9.91754C15.0144 10.4444 15.0524 11.0285 14.9046 11.5791C14.7567 12.1298 14.4314 12.6163 13.9789 12.9632C13.5264 13.3101 12.9722 13.4981 12.402 13.4979H2.59203C2.02237 13.4973 1.46875 13.3092 1.01659 12.9627C0.564423 12.6162 0.238838 12.1305 0.0900628 11.5807C-0.0587126 11.0308 -0.0224114 10.4472 0.193366 9.91999C0.409143 9.39278 0.792406 8.95122 1.28403 8.66343L4.30503 6.90093C4.56282 6.75056 4.86979 6.70874 5.1584 6.7847C5.44702 6.86065 5.69365 7.04814 5.84402 7.30593C5.9944 7.56372 6.03621 7.87069 5.96026 8.15931C5.88431 8.44793 5.69682 8.69456 5.43902 8.84493L2.41803 10.6074C2.35384 10.6461 2.30398 10.7046 2.27599 10.7741C2.24799 10.8436 2.24339 10.9203 2.26288 10.9927C2.28237 11.065 2.32488 11.1291 2.38399 11.1751C2.44311 11.2212 2.5156 11.2467 2.59053 11.2479H12.4005C12.4759 11.2487 12.5493 11.2244 12.6094 11.1789C12.6695 11.1334 12.7128 11.0693 12.7325 10.9966C12.7522 10.9239 12.7473 10.8466 12.7184 10.777C12.6896 10.7074 12.6384 10.6494 12.573 10.6119L7.40703 7.62093C7.09143 7.43908 6.82941 7.17717 6.64742 6.86165C6.46543 6.54613 6.36992 6.18817 6.37053 5.82393C6.37053 5.21943 6.63453 4.73643 6.92553 4.39893C7.20903 4.06593 7.55553 3.82293 7.85853 3.65493C8.00428 3.57468 8.11921 3.44825 8.18523 3.29552C8.25125 3.14279 8.2646 2.97245 8.2232 2.8113C8.1818 2.65015 8.08798 2.50734 7.95652 2.40535C7.82505 2.30336 7.66341 2.24798 7.49703 2.24793Z"
                                fill="white" />
                        </svg>
                    </div>
                    <span class="cc-title">CREARE <span>CARACTER</span></span>
                </div>
                <div class="desc">Personalizeaza detaliile caracterului mai jos. Odata creat, acestea nu mai pot fi
                    modificate.
                </div>
                <div class="dline"></div>

                <!-- Gender Selection -->
                <div class="character-gender">
                    <div class="header">
                        <div class="box">
                            <svg width="17" height="16" viewBox="0 0 17 16" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M1.66612 14.0278L0.957789 13.7361C0.527234 13.5556 0.239178 13.2431 0.0936225 12.7986C-0.051933 12.3542 -0.0277665 11.9167 0.166122 11.4861L1.66612 8.23611V14.0278ZM4.99946 15.8611C4.54112 15.8611 4.1489 15.6981 3.82279 15.3719C3.49668 15.0458 3.33334 14.6533 3.33279 14.1944V9.19444L5.54112 15.3194C5.58279 15.4167 5.62446 15.5106 5.66612 15.6011C5.70779 15.6917 5.76334 15.7783 5.83279 15.8611H4.99946ZM9.29112 15.7778C8.84668 15.9444 8.41612 15.9236 7.99946 15.7153C7.58279 15.5069 7.29112 15.1806 7.12446 14.7361L3.41612 4.56944C3.24946 4.125 3.26334 3.69111 3.45779 3.26778C3.65223 2.84444 3.97168 2.55611 4.41612 2.40278L10.7078 0.111111C11.1522 -0.055556 11.5828 -0.0347222 11.9995 0.173611C12.4161 0.381944 12.7078 0.708333 12.8745 1.15278L16.5828 11.3194C16.7495 11.7639 16.7356 12.1981 16.5411 12.6219C16.3467 13.0458 16.0272 13.3339 15.5828 13.4861L9.29112 15.7778ZM7.49946 5.86111C7.73557 5.86111 7.93362 5.78111 8.09362 5.62111C8.25362 5.46111 8.33335 5.26333 8.33279 5.02778C8.33223 4.79222 8.25251 4.59444 8.09362 4.43444C7.93473 4.27444 7.73668 4.19444 7.49946 4.19444C7.26223 4.19444 7.06446 4.27444 6.90612 4.43444C6.74779 4.59444 6.66779 4.79222 6.66612 5.02778C6.66446 5.26333 6.74446 5.46139 6.90612 5.62194C7.06779 5.7825 7.26557 5.86222 7.49946 5.86111Z"
                                    fill="white" />
                            </svg>
                        </div>
                        <span class="label">GEN</span>
                    </div>
                    <span class="desc">Selecteaza genul caracterului tau.</span>
                    <div class="buttons">
                        <div class="button boy" @click="setGender('male')"
                            :class="{ active: character.gender === 'male' }">
                            <span>Barbat</span>
                        </div>
                        <div class="button women" @click="setGender('female')"
                            :class="{ active: character.gender === 'female' }">
                            <span>Femeie</span>
                        </div>
                    </div>
                </div>

                <!-- Input: First Name -->
                <div class="input-group">
                    <div class="header">
                        <div class="box"><svg width="17" height="16" viewBox="0 0 17 16" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M1.66612 14.0278L0.957789 13.7361C0.527234 13.5556 0.239178 13.2431 0.0936225 12.7986C-0.051933 12.3542 -0.0277665 11.9167 0.166122 11.4861L1.66612 8.23611V14.0278ZM4.99946 15.8611C4.54112 15.8611 4.1489 15.6981 3.82279 15.3719C3.49668 15.0458 3.33334 14.6533 3.33279 14.1944V9.19444L5.54112 15.3194C5.58279 15.4167 5.62446 15.5106 5.66612 15.6011C5.70779 15.6917 5.76334 15.7783 5.83279 15.8611H4.99946ZM9.29112 15.7778C8.84668 15.9444 8.41612 15.9236 7.99946 15.7153C7.58279 15.5069 7.29112 15.1806 7.12446 14.7361L3.41612 4.56944C3.24946 4.125 3.26334 3.69111 3.45779 3.26778C3.65223 2.84444 3.97168 2.55611 4.41612 2.40278L10.7078 0.111111C11.1522 -0.055556 11.5828 -0.0347222 11.9995 0.173611C12.4161 0.381944 12.7078 0.708333 12.8745 1.15278L16.5828 11.3194C16.7495 11.7639 16.7356 12.1981 16.5411 12.6219C16.3467 13.0458 16.0272 13.3339 15.5828 13.4861L9.29112 15.7778ZM7.49946 5.86111C7.73557 5.86111 7.93362 5.78111 8.09362 5.62111C8.25362 5.46111 8.33335 5.26333 8.33279 5.02778C8.33223 4.79222 8.25251 4.59444 8.09362 4.43444C7.93473 4.27444 7.73668 4.19444 7.49946 4.19444C7.26223 4.19444 7.06446 4.27444 6.90612 4.43444C6.74779 4.59444 6.66779 4.79222 6.66612 5.02778C6.66446 5.26333 6.74446 5.46139 6.90612 5.62194C7.06779 5.7825 7.26557 5.86222 7.49946 5.86111Z"
                                    fill="white" />
                            </svg></div>
                        <span class="label">Prenume</span>
                    </div>
                    <div class="input-div" :class="{ active: character.prenume.length > 0 }">
                        <div class="corect-line" v-if="character.prenume.length > 0"></div>
                        <input type="text" placeholder='Prenume' v-model="character.prenume" />
                    </div>
                </div>

                <!-- Input: Last Name -->
                <div class="input-group">
                    <div class="header">
                        <div class="box"><svg width="17" height="16" viewBox="0 0 17 16" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M1.66612 14.0278L0.957789 13.7361C0.527234 13.5556 0.239178 13.2431 0.0936225 12.7986C-0.051933 12.3542 -0.0277665 11.9167 0.166122 11.4861L1.66612 8.23611V14.0278ZM4.99946 15.8611C4.54112 15.8611 4.1489 15.6981 3.82279 15.3719C3.49668 15.0458 3.33334 14.6533 3.33279 14.1944V9.19444L5.54112 15.3194C5.58279 15.4167 5.62446 15.5106 5.66612 15.6011C5.70779 15.6917 5.76334 15.7783 5.83279 15.8611H4.99946ZM9.29112 15.7778C8.84668 15.9444 8.41612 15.9236 7.99946 15.7153C7.58279 15.5069 7.29112 15.1806 7.12446 14.7361L3.41612 4.56944C3.24946 4.125 3.26334 3.69111 3.45779 3.26778C3.65223 2.84444 3.97168 2.55611 4.41612 2.40278L10.7078 0.111111C11.1522 -0.055556 11.5828 -0.0347222 11.9995 0.173611C12.4161 0.381944 12.7078 0.708333 12.8745 1.15278L16.5828 11.3194C16.7495 11.7639 16.7356 12.1981 16.5411 12.6219C16.3467 13.0458 16.0272 13.3339 15.5828 13.4861L9.29112 15.7778ZM7.49946 5.86111C7.73557 5.86111 7.93362 5.78111 8.09362 5.62111C8.25362 5.46111 8.33335 5.26333 8.33279 5.02778C8.33223 4.79222 8.25251 4.59444 8.09362 4.43444C7.93473 4.27444 7.73668 4.19444 7.49946 4.19444C7.26223 4.19444 7.06446 4.27444 6.90612 4.43444C6.74779 4.59444 6.66779 4.79222 6.66612 5.02778C6.66446 5.26333 6.74446 5.46139 6.90612 5.62194C7.06779 5.7825 7.26557 5.86222 7.49946 5.86111Z"
                                    fill="white" />
                            </svg></div>
                        <span class="label">Nume</span>
                    </div>
                    <div class="input-div" :class="{ active: character.nume.length > 0 }">
                        <div class="corect-line" v-if="character.nume.length > 0"></div>
                        <input type="text" placeholder='Nume' v-model="character.nume" />
                    </div>
                </div>

                <!-- Range: Height -->
                <div class="range-group">
                    <div class="header">
                        <div class="box">
                            <svg width="13" height="15" viewBox="0 0 13 15" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M10.4863 0L8.0885 2.39766L8.88406 3.19322L9.92378 2.1535V12.4374L8.88406 11.3977L8.0885 12.1932L10.4863 14.5909L12.8841 12.1932L12.0885 11.3977L11.0488 12.4374V2.1535L12.0885 3.19325L12.8841 2.39766L10.4863 0ZM2.90994 0.00806248C2.17975 0.102906 1.51766 0.959437 1.51766 2.06853C1.51766 2.67972 1.72925 3.22028 2.03937 3.594L2.40938 4.03972L1.84009 4.14672C1.43697 4.2225 1.14141 4.43547 0.88875 4.78222C0.636094 5.129 0.442937 5.61216 0.307562 6.16894C0.0624687 7.17769 0.0085625 8.40934 0 9.49506H1.33963L1.70747 14.4274C2.64166 14.6383 3.63906 14.6309 4.53878 14.4282L4.86422 9.49506H6.13972C6.13888 8.39606 6.12481 7.14741 5.90272 6.131C5.78028 5.57059 5.59466 5.08816 5.33897 4.74531C5.08319 4.4025 4.77397 4.19078 4.32138 4.12066L3.74038 4.03066L4.10713 3.57116C4.40384 3.19938 4.605 2.665 4.605 2.06859C4.605 0.886156 3.86578 0.0109687 3.06128 0.0109687L2.90994 0.00806248Z"
                                    fill="white" />
                            </svg>
                        </div>
                        <span class="label">Inaltime</span>
                    </div>
                    <div class='desc-data'>
                        <span class="desc">Ajusteaza Inaltimea caracterului.</span>
                        <span class="data-value">{{ character.inaltime }}<span>cm</span></span>
                    </div>
                    <input type="range" min="120" max="200" v-model="character.inaltime" class="input-range"
                        :style="getRangeStyle(character.inaltime, 200, 120)" />
                </div>

                <!-- Nationality -->
                <div class="selector">
                    <div class="header">
                        <div class="box"><svg width="17" height="16" viewBox="0 0 17 16" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M1.66612 14.0278L0.957789 13.7361C0.527234 13.5556 0.239178 13.2431 0.0936225 12.7986C-0.051933 12.3542 -0.0277665 11.9167 0.166122 11.4861L1.66612 8.23611V14.0278ZM4.99946 15.8611C4.54112 15.8611 4.1489 15.6981 3.82279 15.3719C3.49668 15.0458 3.33334 14.6533 3.33279 14.1944V9.19444L5.54112 15.3194C5.58279 15.4167 5.62446 15.5106 5.66612 15.6011C5.70779 15.6917 5.76334 15.7783 5.83279 15.8611H4.99946ZM9.29112 15.7778C8.84668 15.9444 8.41612 15.9236 7.99946 15.7153C7.58279 15.5069 7.29112 15.1806 7.12446 14.7361L3.41612 4.56944C3.24946 4.125 3.26334 3.69111 3.45779 3.26778C3.65223 2.84444 3.97168 2.55611 4.41612 2.40278L10.7078 0.111111C11.1522 -0.055556 11.5828 -0.0347222 11.9995 0.173611C12.4161 0.381944 12.7078 0.708333 12.8745 1.15278L16.5828 11.3194C16.7495 11.7639 16.7356 12.1981 16.5411 12.6219C16.3467 13.0458 16.0272 13.3339 15.5828 13.4861L9.29112 15.7778ZM7.49946 5.86111C7.73557 5.86111 7.93362 5.78111 8.09362 5.62111C8.25362 5.46111 8.33335 5.26333 8.33279 5.02778C8.33223 4.79222 8.25251 4.59444 8.09362 4.43444C7.93473 4.27444 7.73668 4.19444 7.49946 4.19444C7.26223 4.19444 7.06446 4.27444 6.90612 4.43444C6.74779 4.59444 6.66779 4.79222 6.66612 5.02778C6.66446 5.26333 6.74446 5.46139 6.90612 5.62194C7.06779 5.7825 7.26557 5.86222 7.49946 5.86111Z"
                                    fill="white" />
                            </svg></div>
                        <span class="label">Nationalitate</span>
                    </div>
                    <div class="inputs">
                        <i class="fa-solid fa-angle-left left-right" @click="prevNat"></i>
                        <span>{{ nationalityOptions[nationalityIndex] }}</span>
                        <i class="fa-solid fa-angle-right left-right" @click="nextNat"></i>
                    </div>
                </div>

                <!-- Birth Date Calendar -->
                <div class="birthdate-group">
                    <div class="dline"></div>
                    <div class="header">
                        <div class="box"><svg width="15" height="16" viewBox="0 0 15 16" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M4.31184 0.5625C4.31184 0.413316 4.25258 0.270242 4.14709 0.164752C4.0416 0.0592632 3.89853 0 3.74934 0C3.60016 0 3.45709 0.0592632 3.3516 0.164752C3.24611 0.270242 3.18684 0.413316 3.18684 0.5625V1.7475C2.10684 1.83375 1.39884 2.04525 0.878344 2.5665C0.357094 3.087 0.145594 3.79575 0.0585938 4.875H14.9401C14.8531 3.795 14.6416 3.087 14.1203 2.5665C13.5998 2.04525 12.8911 1.83375 11.8118 1.74675V0.5625C11.8118 0.413316 11.7526 0.270242 11.6471 0.164752C11.5416 0.0592632 11.3985 0 11.2493 0C11.1002 0 10.9571 0.0592632 10.8516 0.164752C10.7461 0.270242 10.6868 0.413316 10.6868 0.5625V1.69725C10.1881 1.6875 9.62859 1.6875 8.99934 1.6875H5.99934C5.37009 1.6875 4.81059 1.6875 4.31184 1.69725V0.5625Z"
                                    fill="white" />
                            </svg></div>
                        <span class="label">Data Nasterii</span>
                    </div>
                    <span class="desc">Selecteaza data nasterii. Varsta: <b style="color:#FF72EC">{{
                        character.varsta }}</b></span>
                    <div class="bd-data">
                        <div class="bd-year">
                            <i class="fa-solid fa-angle-left lr" @click="changeMonth(-1)"></i>
                            <span class='luna'>{{ months[selectedMonth] }}</span>
                            <input type="number" v-model="selectedYear" class='an-input' min="1900" max="2000"
                                @blur="validateYear" @keydown.enter="validateYear" />
                            <i class="fa-solid fa-angle-right lr" @click="changeMonth(1)"></i>
                        </div>
                        <div class="bd-days">
                            <!-- Headers -->
                            <div class="day-days" v-for="d in ['DU', 'LU', 'MA', 'MI', 'JO', 'VI', 'SA']" :key="d">
                                <p>{{ d }}</p>
                            </div>
                        </div>
                        <div style="display: flex; flex-wrap: wrap; gap: 6px; width: 100%; justify-content: center;">
                            <!-- Days -->
                            <div class="day-days" v-for="(day, idx) in calendarDays" :key="idx"
                                style="margin-bottom: 5px;">
                                <span
                                    :class="{ 'active': day.current && day.num === selectedDay, 'non-active': !day.current }"
                                    @click="selectDay(day)">
                                    {{ String(day.num).padStart(2, '0') }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Parents -->
                <div class="parent-group">
                    <div class="dline"></div>
                    <div class="parent-header">
                        <div class="box"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M6.66667 0C2.98 0 0 3 0 6.66667C0 8.43478 0.702379 10.1305 1.95262 11.3807C2.57168 11.9998 3.30661 12.4908 4.11544 12.8259C4.92428 13.1609 5.79119 13.3333 6.66667 13.3333C8.43478 13.3333 10.1305 12.631 11.3807 11.3807C12.631 10.1305 13.3333 8.43478 13.3333 6.66667C13.3333 5.79119 13.1609 4.92428 12.8259 4.11544C12.4908 3.30661 11.9998 2.57168 11.3807 1.95262C10.7617 1.33356 10.0267 0.842501 9.21789 0.50747C8.40905 0.172438 7.54215 0 6.66667 0ZM9 4C9.26522 4 9.51957 4.10536 9.70711 4.29289C9.89464 4.48043 10 4.73478 10 5C10 5.26522 9.89464 5.51957 9.70711 5.70711C9.51957 5.89464 9.26522 6 9 6C8.73478 6 8.48043 5.89464 8.29289 5.70711C8.10536 5.51957 8 5.26522 8 5C8 4.73478 8.10536 4.48043 8.29289 4.29289C8.48043 4.10536 8.73478 4 9 4ZM4.33333 4C4.59855 4 4.8529 4.10536 5.04044 4.29289C5.22798 4.48043 5.33333 4.73478 5.33333 5C5.33333 5.26522 5.22798 5.51957 5.04044 5.70711C4.8529 5.89464 4.59855 6 4.33333 6C4.06812 6 3.81376 5.89464 3.62623 5.70711C3.43869 5.51957 3.33333 5.26522 3.33333 5C3.33333 4.73478 3.43869 4.48043 3.62623 4.29289C3.81376 4.10536 4.06812 4 4.33333 4ZM6.66667 10.3333C5.11333 10.3333 3.79333 9.36 3.26 8H10.0733C9.53333 9.36 8.22 10.3333 6.66667 10.3333Z"
                                    fill="white" />
                            </svg></div>
                        <span class="label">Mama</span>
                    </div>
                    <div class="choises">
                        <div v-for="mother in momOptions" :key="mother.id" class="parent-box"
                            :class="{ active: character.motherId === mother.id }" @click="selectMother(mother.id)">
                            <img :src="`/assets/characters/CharacterCreator-GTAO-Parent-Female-${mother.name}.webp`"
                                alt="momy" class='momy object-cover' />
                            <span class='parent-name'>{{ mother.name }}</span>
                        </div>
                    </div>
                </div>
                <div class="parent-group">
                    <div class="dline"></div>
                    <div class="parent-header">
                        <div class="box"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M6.66667 0C2.98 0 0 3 0 6.66667C0 8.43478 0.702379 10.1305 1.95262 11.3807C2.57168 11.9998 3.30661 12.4908 4.11544 12.8259C4.92428 13.1609 5.79119 13.3333 6.66667 13.3333C8.43478 13.3333 10.1305 12.631 11.3807 11.3807C12.631 10.1305 13.3333 8.43478 13.3333 6.66667C13.3333 5.79119 13.1609 4.92428 12.8259 4.11544C12.4908 3.30661 11.9998 2.57168 11.3807 1.95262C10.7617 1.33356 10.0267 0.842501 9.21789 0.50747C8.40905 0.172438 7.54215 0 6.66667 0ZM9 4C9.26522 4 9.51957 4.10536 9.70711 4.29289C9.89464 4.48043 10 4.73478 10 5C10 5.26522 9.89464 5.51957 9.70711 5.70711C9.51957 5.89464 9.26522 6 9 6C8.73478 6 8.48043 5.89464 8.29289 5.70711C8.10536 5.51957 8 5.26522 8 5C8 4.73478 8.10536 4.48043 8.29289 4.29289C8.48043 4.10536 8.73478 4 9 4ZM4.33333 4C4.59855 4 4.8529 4.10536 5.04044 4.29289C5.22798 4.48043 5.33333 4.73478 5.33333 5C5.33333 5.26522 5.22798 5.51957 5.04044 5.70711C4.8529 5.89464 4.59855 6 4.33333 6C4.06812 6 3.81376 5.89464 3.62623 5.70711C3.43869 5.51957 3.33333 5.26522 3.33333 5C3.33333 4.73478 3.43869 4.48043 3.62623 4.29289C3.81376 4.10536 4.06812 4 4.33333 4ZM6.66667 10.3333C5.11333 10.3333 3.79333 9.36 3.26 8H10.0733C9.53333 9.36 8.22 10.3333 6.66667 10.3333Z"
                                    fill="white" />
                            </svg></div>
                        <span class="label">Tata</span>
                    </div>
                    <div class="choises">
                        <div v-for="dad in dadOptions" :key="dad.id" class="parent-box"
                            :class="{ active: character.fatherId === dad.id }" @click="selectFather(dad.id)">
                            <img :src="`/assets/characters/CharacterCreator-GTAO-Parent-Male-${dad.name}.webp`"
                                alt="dady" class='dady' />
                            <span class='parent-name'>{{ dad.name }}</span>
                        </div>
                    </div>
                </div>

                <!-- Similarity Slider -->
                <div class="range-group">
                    <div class="header">
                        <span class="label">Asemanare</span>
                    </div>
                    <div class='desc-data'>
                        <span class="desc">Mama &lt;--&gt; Tata</span>
                    </div>
                    <input type="range" min="0" max="50" v-model="character.similarity" class="input-range"
                        @change="updateParents" :style="getRangeStyle(character.similarity, 50)" />
                </div>

                <!-- Feature Tabs -->
                <div class="feature-group">
                    <div class="dline"></div>
                    <div class="tabs-header">
                        <div class="tab" :class="{ active: featureTab === 'nose' }" @click="featureTab = 'nose'">Nas
                        </div>
                        <div class="tab" :class="{ active: featureTab === 'cheeks' }" @click="featureTab = 'cheeks'">
                            Obraji</div>
                        <div class="tab" :class="{ active: featureTab === 'chin' }" @click="featureTab = 'chin'">Barbie
                        </div>
                    </div>

                    <!-- Nose & Lips -->
                    <div v-if="featureTab === 'nose'" class="tab-content">
                        <div class="range-group" v-for="(slider, index) in noseLipsSliders" :key="'nose' + index">
                            <div class="header">
                                <span class="label">{{ slider.label }}</span>
                            </div>
                            <div class='desc-data'><span class="data-value">{{ character.noseLips[slider.key] }}</span>
                            </div>
                            <input type="range" min="0" max="50" v-model="character.noseLips[slider.key]"
                                @change="updateFeature(index > 6 ? 12 : index, character.noseLips[slider.key])"
                                class="input-range" :style="getRangeStyle(character.noseLips[slider.key], 50)" />
                        </div>
                    </div>

                    <!-- Cheeks -->
                    <div v-if="featureTab === 'cheeks'" class="tab-content">
                        <div class="range-group" v-for="(slider, index) in cheeksSliders" :key="'cheek' + index">
                            <div class="header"><span class="label">{{ slider.label }}</span></div>
                            <div class='desc-data'><span class="data-value">{{ character.cheeks[slider.key] }}</span>
                            </div>
                            <input type="range" min="0" max="50" v-model="character.cheeks[slider.key]"
                                @change="updateFeature(8 + index, character.cheeks[slider.key])" class="input-range"
                                :style="getRangeStyle(character.cheeks[slider.key], 50)" />
                        </div>
                    </div>

                    <!-- Lower Face -->
                    <div v-if="featureTab === 'chin'" class="tab-content">
                        <div class="range-group" v-for="(slider, index) in lowerFaceSliders" :key="'lower' + index">
                            <div class="header"><span class="label">{{ slider.label }}</span></div>
                            <div class='desc-data'><span class="data-value">{{ character.lowerFace[slider.key] }}</span>
                            </div>
                            <input type="range" min="0" max="50" v-model="character.lowerFace[slider.key]"
                                @change="updateFeature(15 + index > 19 ? (15 + index - 5) : 15 + index, character.lowerFace[slider.key])"
                                class="input-range" :style="getRangeStyle(character.lowerFace[slider.key], 50)" />
                        </div>
                    </div>
                </div>

                <!-- Hair & Colors -->
                <div class="selector">
                    <div class="header">
                        <div class="box"><svg width="17" height="16" viewBox="0 0 17 16" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M1.66612 14.0278L0.957789 13.7361C0.527234 13.5556 0.239178 13.2431 0.0936225 12.7986C-0.051933 12.3542 -0.0277665 11.9167 0.166122 11.4861L1.66612 8.23611V14.0278ZM4.99946 15.8611C4.54112 15.8611 4.1489 15.6981 3.82279 15.3719C3.49668 15.0458 3.33334 14.6533 3.33279 14.1944V9.19444L5.54112 15.3194C5.58279 15.4167 5.62446 15.5106 5.66612 15.6011C5.70779 15.6917 5.76334 15.7783 5.83279 15.8611H4.99946ZM9.29112 15.7778C8.84668 15.9444 8.41612 15.9236 7.99946 15.7153C7.58279 15.5069 7.29112 15.1806 7.12446 14.7361L3.41612 4.56944C3.24946 4.125 3.26334 3.69111 3.45779 3.26778C3.65223 2.84444 3.97168 2.55611 4.41612 2.40278L10.7078 0.111111C11.1522 -0.055556 11.5828 -0.0347222 11.9995 0.173611C12.4161 0.381944 12.7078 0.708333 12.8745 1.15278L16.5828 11.3194C16.7495 11.7639 16.7356 12.1981 16.5411 12.6219C16.3467 13.0458 16.0272 13.3339 15.5828 13.4861L9.29112 15.7778ZM7.49946 5.86111C7.73557 5.86111 7.93362 5.78111 8.09362 5.62111C8.25362 5.46111 8.33335 5.26333 8.33279 5.02778C8.33223 4.79222 8.25251 4.59444 8.09362 4.43444C7.93473 4.27444 7.73668 4.19444 7.49946 4.19444C7.26223 4.19444 7.06446 4.27444 6.90612 4.43444C6.74779 4.59444 6.66779 4.79222 6.66612 5.02778C6.66446 5.26333 6.74446 5.46139 6.90612 5.62194C7.06779 5.7825 7.26557 5.86222 7.49946 5.86111Z"
                                    fill="white" />
                            </svg></div>
                        <span class="label">Stil Par</span>
                    </div>
                    <div class="inputs">
                        <i class="fa-solid fa-angle-left left-right" @click="prevHair"></i>
                        <span>{{ hairTypeOptions[hairTypeIndex].name }}</span>
                        <i class="fa-solid fa-angle-right left-right" @click="nextHair"></i>
                    </div>
                </div>

                <div class='colorways-group'>
                    <div class="dline"></div>
                    <div class="header">
                        <div class="box"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M10.875 6.75C10.5766 6.75 10.2905 6.63147 10.0795 6.4205C9.86853 6.20952 9.75 5.92337 9.75 5.625C9.75 5.32663 9.86853 5.04048 10.0795 4.8295C10.2905 4.61853 10.5766 4.5 10.875 4.5C11.1734 4.5 11.4595 4.61853 11.6705 4.8295C11.8815 5.04048 12 5.32663 12 5.625C12 5.92337 11.8815 6.20952 11.6705 6.4205C11.4595 6.63147 11.1734 6.75 10.875 6.75ZM8.625 3.75C8.32663 3.75 8.04048 3.63147 7.8295 3.4205C7.61853 3.20952 7.5 2.92337 7.5 2.625C7.5 2.32663 7.61853 2.04048 7.8295 1.8295C8.04048 1.61853 8.32663 1.5 8.625 1.5C8.92337 1.5 9.20952 1.61853 9.4205 1.8295C9.63147 2.04048 9.75 2.32663 9.75 2.625C9.75 2.92337 9.63147 3.20952 9.4205 3.4205C9.20952 3.63147 8.92337 3.75 8.625 3.75ZM4.875 3.75C4.57663 3.75 4.29048 3.63147 4.0795 3.4205C3.86853 3.20952 3.75 2.92337 3.75 2.625C3.75 2.32663 3.86853 2.04048 4.0795 1.8295C4.29048 1.61853 4.57663 1.5 4.875 1.5C5.17337 1.5 5.45952 1.61853 5.6705 1.8295C5.88147 2.04048 6 2.32663 6 2.625C6 2.92337 5.88147 3.20952 5.6705 3.4205C5.45952 3.63147 5.17337 3.75 4.875 3.75ZM2.625 6.75C2.32663 6.75 2.04048 6.63147 1.8295 6.4205C1.61853 6.20952 1.5 5.92337 1.5 5.625C1.5 5.32663 1.61853 5.04048 1.8295 4.8295C2.04048 4.61853 2.32663 4.5 2.625 4.5C2.92337 4.5 3.20952 4.61853 3.4205 4.8295C3.63147 5.04048 3.75 5.32663 3.75 5.625C3.75 5.92337 3.63147 6.20952 3.4205 6.4205C3.20952 6.63147 2.92337 6.75 2.625 6.75ZM6.75 0C4.95979 0 3.2429 0.711159 1.97703 1.97703C0.711159 3.2429 0 4.95979 0 6.75C0 8.54021 0.711159 10.2571 1.97703 11.523C3.2429 12.7888 4.95979 13.5 6.75 13.5C7.04837 13.5 7.33452 13.3815 7.5455 13.1705C7.75647 12.9595 7.875 12.6734 7.875 12.375C7.875 12.0825 7.7625 11.82 7.5825 11.625C7.41 11.4225 7.2975 11.16 7.2975 10.875C7.2975 10.5766 7.41603 10.2905 7.62701 10.0795C7.83798 9.86853 8.12413 9.75 8.4225 9.75H9.75C10.7446 9.75 11.6984 9.35491 12.4017 8.65165C13.1049 7.94839 13.5 6.99456 13.5 6C13.5 2.685 10.4775 0 6.75 0Z"
                                    fill="white" />
                            </svg></div>
                        <span class="label">Culoare Par</span>
                    </div>
                    <div class="c-li"></div>
                    <div class="colors-wrap">
                        <div v-for="color in hairColors" :key="color.id" class="color-box"
                            :style="{ backgroundColor: color.hex }"
                            :class="{ active: character.hair.primaryColorId === color.id }"
                            @click="updateHairColor(color.id)">
                        </div>
                    </div>
                </div>

                <div class="selector">
                    <div class="header">
                        <div class="box"><svg width="17" height="16" viewBox="0 0 17 16" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M1.66612 14.0278L0.957789 13.7361C0.527234 13.5556 0.239178 13.2431 0.0936225 12.7986C-0.051933 12.3542 -0.0277665 11.9167 0.166122 11.4861L1.66612 8.23611V14.0278ZM4.99946 15.8611C4.54112 15.8611 4.1489 15.6981 3.82279 15.3719C3.49668 15.0458 3.33334 14.6533 3.33279 14.1944V9.19444L5.54112 15.3194C5.58279 15.4167 5.62446 15.5106 5.66612 15.6011C5.70779 15.6917 5.76334 15.7783 5.83279 15.8611H4.99946ZM9.29112 15.7778C8.84668 15.9444 8.41612 15.9236 7.99946 15.7153C7.58279 15.5069 7.29112 15.1806 7.12446 14.7361L3.41612 4.56944C3.24946 4.125 3.26334 3.69111 3.45779 3.26778C3.65223 2.84444 3.97168 2.55611 4.41612 2.40278L10.7078 0.111111C11.1522 -0.055556 11.5828 -0.0347222 11.9995 0.173611C12.4161 0.381944 12.7078 0.708333 12.8745 1.15278L16.5828 11.3194C16.7495 11.7639 16.7356 12.1981 16.5411 12.6219C16.3467 13.0458 16.0272 13.3339 15.5828 13.4861L9.29112 15.7778ZM7.49946 5.86111C7.73557 5.86111 7.93362 5.78111 8.09362 5.62111C8.25362 5.46111 8.33335 5.26333 8.33279 5.02778C8.33223 4.79222 8.25251 4.59444 8.09362 4.43444C7.93473 4.27444 7.73668 4.19444 7.49946 4.19444C7.26223 4.19444 7.06446 4.27444 6.90612 4.43444C6.74779 4.59444 6.66779 4.79222 6.66612 5.02778C6.66446 5.26333 6.74446 5.46139 6.90612 5.62194C7.06779 5.7825 7.26557 5.86222 7.49946 5.86111Z"
                                    fill="white" />
                            </svg></div>
                        <span class="label">Barba</span>
                    </div>
                    <div class="inputs">
                        <i class="fa-solid fa-angle-left left-right" @click="prevBeard"></i>
                        <span>{{ facialHairOptions[facialHairIndex].name }}</span>
                        <i class="fa-solid fa-angle-right left-right" @click="nextBeard"></i>
                    </div>
                </div>

                <div class="continue-back">
                    <span class="button continue" @click="confirmCharacter">Confirma</span>
                    <span class="button back" @click="randomize">Aleatoriu</span>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.CharacterCreator {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    user-select: none;
    overflow: hidden;
}

.bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: -1;
    filter: brightness(0.4) blur(2px);
}

.CharacterCreator .container {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 440px;
    height: 100%;
    left: 104px;
    top: 0px;
    padding: 25px;
    box-sizing: border-box;
    background: linear-gradient(135deg, rgba(20, 20, 25, 0.95) 0%, rgba(15, 15, 20, 0.92) 100%);
    border-right: 1px solid rgba(255, 114, 236, 0.2);
    box-shadow:
        4px 0 40px rgba(255, 114, 236, 0.15),
        inset 0 0 100px rgba(255, 114, 236, 0.03);
}

.CharacterCreator .container .line {
    position: absolute;
    width: 280px;
    height: 6px;
    left: 50%;
    transform: translateX(-50%);
    top: 0px;
    background: linear-gradient(90deg, transparent 0%, #FF72EC 50%, transparent 100%);
    box-shadow:
        0px 0px 40px #FF72EC,
        0px 0px 20px #FF72EC,
        0px 2px 15px rgba(255, 114, 236, 0.8);
    border-radius: 0px 0px 75px 75px;
}

.CharacterCreator .container .shadow1 {
    position: absolute;
    width: 350px;
    height: 350px;
    left: 50%;
    transform: translateX(-50%);
    bottom: -100px;
    background: radial-gradient(circle, rgba(255, 114, 236, 0.2) 0%, transparent 70%);
    pointer-events: none;
}

.CharacterCreator .container .shadow2 {
    position: absolute;
    width: 350px;
    height: 350px;
    left: 50%;
    transform: translateX(-50%);
    top: -100px;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, transparent 70%);
    pointer-events: none;
}

.CharacterCreator .container .svg1 {
    position: absolute;
    top: 20px;
    left: 20px;
    opacity: 0.6;
}

.CharacterCreator .container .svg2 {
    position: absolute;
    bottom: 20px;
    right: 10px;
    transform: scaleY(-1) scaleX(-1);
    opacity: 0.6;
}

.CharacterCreator .container .content-container {
    position: relative;
    display: flex;
    justify-content: start;
    flex-direction: column;
    width: 100%;
    height: 96.6%;
    padding: 12px;
    overflow-y: auto;
    box-sizing: border-box;
}

.CharacterCreator .container .content-container::-webkit-scrollbar {
    width: 5px;
}

.CharacterCreator .container .content-container::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, #FF72EC 0%, #FF21E1 100%);
    border-radius: 10px;
    box-shadow: 0 0 10px rgba(255, 114, 236, 0.5);
}

.CharacterCreator .container .content-container::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.3);
    border-radius: 10px;
}

/* Header */
.CharacterCreator .container .content-container .header {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 12px;
    margin-bottom: 8px;
}

.CharacterCreator .container .content-container .header .box {
    width: 40px;
    height: 40px;
    background: linear-gradient(135deg, rgba(255, 114, 236, 0.2) 0%, rgba(255, 114, 236, 0.05) 100%);
    border: 2px solid rgba(255, 114, 236, 0.4);
    border-radius: 6px;
    display: flex;
    justify-content: center;
    align-items: center;
    color: #FF72EC;
    font-size: 20px;
    text-shadow: 0 0 15px rgba(255, 114, 236, 0.8);
    box-shadow:
        0 0 20px rgba(255, 114, 236, 0.3),
        inset 0 0 20px rgba(255, 114, 236, 0.1);
}

.CharacterCreator .container .content-container .header .cc-title {
    font-family: 'Agency FB';
    font-weight: 700;
    font-size: 38px;
    text-transform: uppercase;
    color: #FFFFFF;
    text-shadow:
        0 0 20px rgba(255, 255, 255, 0.4),
        0 2px 10px rgba(0, 0, 0, 0.8);
    letter-spacing: 1px;
}

.CharacterCreator .container .content-container .header .cc-title span {
    background: linear-gradient(135deg, #FF72EC 0%, #FF21E1 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    text-shadow: none;
    filter: drop-shadow(0 0 15px rgba(255, 114, 236, 0.6));
}

.CharacterCreator .container .content-container .desc {
    width: 100%;
    font-family: 'Inter';
    font-weight: 400;
    font-size: 12.5px;
    color: rgba(255, 255, 255, 0.6);
    margin-top: 10px;
    margin-bottom: 20px;
    line-height: 1.5;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
}

.dline {
    width: 100%;
    height: 1px;
    background: linear-gradient(90deg,
            transparent 0%,
            rgba(255, 114, 236, 0.3) 20%,
            rgba(255, 114, 236, 0.5) 50%,
            rgba(255, 114, 236, 0.3) 80%,
            transparent 100%);
    margin-bottom: 15px;
    box-shadow: 0 0 10px rgba(255, 114, 236, 0.3);
}

/* Sections */
.character-gender,
.input-group,
.range-group,
.selector,
.birthdate-group,
.parent-group,
.colorways-group,
.feature-group {
    display: flex;
    flex-direction: column;
    width: 100%;
    margin-top: 25px;
}

/* Headers within groups */
.character-gender .header,
.input-group .header,
.range-group .header,
.selector .header,
.birthdate-group .header,
.parent-group .parent-header,
.colorways-group .header {
    margin-bottom: 15px;
}

.label {
    font-family: 'Agency FB';
    font-weight: 700;
    font-size: 18px;
    color: #FFFFFF;
    text-transform: uppercase;
    text-shadow: 0 0 15px rgba(255, 255, 255, 0.5), 0 2px 5px rgba(0, 0, 0, 0.8);
    letter-spacing: 0.5px;
}

/* Gender Buttons */
.buttons {
    display: flex;
    flex-direction: row;
    gap: 10px;
    width: 100%;
}

.buttons .button {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 45px;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.3s ease;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.01) 100%);
    border: 2px solid rgba(255, 255, 255, 0.1);
    position: relative;
    overflow: hidden;
}

.buttons .button::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, transparent 0%, rgba(255, 255, 255, 0.05) 100%);
    opacity: 0;
    transition: opacity 0.3s ease;
}

.buttons .button:hover::before {
    opacity: 1;
}

.buttons .button.boy.active {
    background: linear-gradient(135deg, rgba(99, 165, 227, 0.2) 0%, rgba(99, 165, 227, 0.1) 100%);
    border: 2px solid #63A5E3;
    box-shadow:
        0 0 25px rgba(99, 165, 227, 0.4),
        0 0 50px rgba(99, 165, 227, 0.2),
        inset 0 0 20px rgba(99, 165, 227, 0.1);
    transform: translateY(-2px);
}

.buttons .button.women.active {
    background: linear-gradient(135deg, rgba(255, 121, 152, 0.2) 0%, rgba(255, 121, 152, 0.1) 100%);
    border: 2px solid #FF7998;
    box-shadow:
        0 0 25px rgba(255, 121, 152, 0.4),
        0 0 50px rgba(255, 121, 152, 0.2),
        inset 0 0 20px rgba(255, 121, 152, 0.1);
    transform: translateY(-2px);
}

.buttons .button span {
    font-family: 'Agency FB';
    font-weight: 700;
    font-size: 18px;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.5);
    transition: all 0.3s ease;
    position: relative;
    z-index: 1;
}

.buttons .button:hover span {
    color: rgba(255, 255, 255, 0.8);
}

.buttons .button.boy.active span {
    color: #63A5E3;
    text-shadow: 0 0 15px rgba(99, 165, 227, 0.8);
}

.buttons .button.women.active span {
    color: #FF7998;
    text-shadow: 0 0 15px rgba(255, 121, 152, 0.8);
}

/* Inputs */
.input-div {
    display: flex;
    width: 100%;
    align-items: center;
    position: relative;
    box-sizing: border-box;
    height: 52px;
    border-radius: 6px;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0.02) 100%);
    border: 2px solid rgba(255, 255, 255, 0.12);
    transition: all 0.3s ease;
    overflow: hidden;
}

.input-div::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    width: 0;
    height: 100%;
    background: linear-gradient(90deg, transparent 0%, rgba(255, 114, 236, 0.1) 100%);
    transition: width 0.3s ease;
}

.input-div.active::before {
    width: 100%;
}

.input-div.active {
    background: linear-gradient(135deg, rgba(255, 114, 236, 0.08) 0%, rgba(255, 114, 236, 0.03) 100%);
    border: 2px solid rgba(255, 114, 236, 0.5);
    box-shadow:
        0 0 20px rgba(255, 114, 236, 0.3),
        inset 0 0 20px rgba(255, 114, 236, 0.08);
}

.input-div input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    padding-left: 18px;
    font-family: 'Agency FB';
    font-weight: 700;
    font-size: 19px;
    color: #FFFFFF;
    position: relati2px;
    width: 100%;
}

.data-value {
    padding: 4px 12px;
    background: linear-gradient(135deg, rgba(255, 114, 236, 0.15) 0%, rgba(255, 114, 236, 0.05) 100%);
    border: 1px solid rgba(255, 114, 236, 0.3);
    border-radius: 4px;
    font-family: 'Agency FB';
    font-weight: 700;
    font-size: 15px;
    color: #FF72EC;
    text-shadow: 0 0 10px rgba(255, 114, 236, 0.5);
    box-shadow: 0 0 15px rgba(255, 114, 236, 0.2);
    min-width: 35px;
    text-align: center;
}

.input-range {
    -webkit-appearance: none;
    width: 100%;
    height: 6px;
    border-radius: 3px;
    background: rgba(0, 0, 0, 0.3);
    outline: none;
    margin: 0;
    padding: 0;
    box-shadow: inset 0 1px 5px rgba(0, 0, 0, 0.5);
}

/* Thumb */
.input-range::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 18px;
    height: 18px;
    background: linear-gradient(135deg, #FF72EC 0%, #FF21E1 100%);
    border-radius: 50%;
    cursor: pointer;
    box-shadow:
        0 0 15px rgba(255, 114, 236, 0.8),
        0 0 30px rgba(255, 114, 236, 0.4),
        0 2px 5px rgba(0, 0, 0, 0.5);
    margin-top: -6px;
    transition: transform 0.2s ease;
    border: 2px solid rgba(255, 255, 255, 0.3);
}

.input-range::-webkit-slider-thumb:hover {
    transform: scale(1.2);
}

.input-range::-moz-range-thumb {
    width: 18px;
    height: 18px;
    background: linear-gradient(135deg, #FF72EC 0%, #FF21E1 100%);
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.3);
    cursor: pointer;
    box-shadow:
        0 0 15px rgba(255, 114, 236, 0.8),
        0 0 30px rgba(255, 114, 236, 0.4),
        0 2px 5px rgba(0, 0, 0, 0.5);
    transition: transform 0.2s ease;
}

.input-range::-moz-range-thumb:hover {
    transform: scale(1.2);
}

/* Track */
.input-range::-webkit-slider-runnable-track {
    width: 100%;
    height: 6px;
    cursor: pointer;
    border-radius: 3px;
    background: transparent;
}

.input-range::-moz-range-track {
    width: 100%;
    height: 6px;
    cursor: pointer;
    border-radius: 3px;
    background: transparent;
    height: 12px;
    background: #fff;
    border-radius: 50%;
    border: none;
    cursor: pointer;
    box-shadow: 0 0 5px rgba(0, 0, 0, 0.5);
}

/* Track */
.input-range::-webkit-slider-runnable-track {
    width: 100%;
    height: 4px;
    cursor: pointer;
    border-radius: 2px;

    gap: 8px;
}

.selector .left-right {
    width: 45px;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%);
    border: 2px solid rgba(255, 255, 255, 0.15);
    cursor: pointer;
    color: rgba(255, 255, 255, 0.6);
    transition: all 0.3s ease;
    border-radius: 6px;
    font-size: 18px;
}

.selector .left-right:hover {
    background: linear-gradient(135deg, rgba(255, 114, 236, 0.2) 0%, rgba(255, 114, 236, 0.1) 100%);
    border-color: #FF72EC;
    color: #FF72EC;
    box-shadow:
        0 0 20px rgba(255, 114, 236, 0.4),
        inset 0 0 15px rgba(255, 114, 236, 0.1);
    transform: scale(1.05);
}

.selector .left-right:active {
    transform: scale(0.95);
}

.selector .inputs span {
    flex: 1;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    background: linear-gradient(135deg, rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0.3) 100%);
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    font-family: 'Agency FB';
    font-size: 18px;
    color: white;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
    box-shadow: inset 0 1px 5px rgba(0, 0, 0, 0.5);
}

.selector .left-right:hover {
    background: rgba(255, 114, 236, 0.2);
    border-color: #FF72EC;
    color: #FF72EC;
}

.selector .inputs span {
    flex: 1;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    background: rgba(0, 0, 0, 0.3);
    border-radius: 2px;
    font-family: 'Agency FB';
    font-size: 18px;
    color: white;
}

/* Calendar */
.bd-data {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    padding: 8px;
    background: linear-gradient(135deg, rgba(0, 0, 0, 0.3) 0%, rgba(0, 0, 0, 0.2) 100%);
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, 0.1);
}

.bd-year {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    margin-bottom: 15px;
}

.bd-year .lr {
    width: 35px;
    height: 35px;
    display: flex;
    justify-content: center;
    align-items: center;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%);
    border: 2px solid rgba(255, 255, 255, 0.15);
    border-radius: 6px;
    cursor: pointer;
    color: rgba(255, 255, 255, 0.6);
    font-size: 16px;
    transition: all 0.3s ease;
}

.bd-year .lr:hover {
    color: #FF72EC;
    background: linear-gradient(135deg, rgba(255, 114, 236, 0.2) 0%, rgba(255, 114, 236, 0.1) 100%);
    border-color: #FF72EC;
    box-shadow: 0 0 20px rgba(255, 114, 236, 0.4);
    transform: scale(1.1);
}

.bd-year .luna {
    font-family: 'Agency FB';
    font-size: 19px;
    font-weight: 700;
    color: white;
    min-width: 120px;
    text-align: center;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
    text-transform: uppercase;
}

.an-input {
    background: linear-gradient(135deg, rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0.3) 100%);
    border: 2px solid rgba(255, 255, 255, 0.15);
    border-radius: 6px;
    color: white;
    font-family: 'Agency FB';
    font-size: 18px;
    font-weight: 700;
    width: 70px;
    height: 35px;
    text-align: center;
    outline: none;
    transition: all 0.3s ease;
    box-shadow: inset 0 1px 5px rgba(0, 0, 0, 0.5);
}

.an-input:focus {
    border-color: #FF72EC;
    box-shadow:
        0 0 20px rgba(255, 114, 236, 0.3),
        inset 0 0 10px rgba(255, 114, 236, 0.1);
    color: #FF72EC;
}

.bd-days {
    display: flex;
    width: 100%;
    justify-content: space-around;
    margin-bottom: 8px;
}

.bd-days .day-days p {
    color: rgba(255, 255, 255, 0.5);
    font-size: 12px;
    font-family: 'Inter';
    font-weight: 600;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}

.day-days span {
    width: 38px;
    height: 34px;
    display: flex;
    justify-content: center;
    align-items: center;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 4px;
    margin: 2px;
    cursor: pointer;
    font-family: 'Agency FB';
    color: white;
    font-size: 15px;
    font-weight: 700;
    transition: all 0.3s ease;
}

.day-days span:hover {
    background: linear-gradient(135deg, rgba(255, 114, 236, 0.15) 0%, rgba(255, 114, 236, 0.08) 100%);
    border-color: rgba(255, 114, 236, 0.4);
    transform: scale(1.1);
}

.day-days span.active {
    background: linear-gradient(135deg, #FF72EC 0%, #FF21E1 100%);
    color: rgba(0, 0, 0, 0.9);
    border: 2px solid rgba(255, 255, 255, 0.3);
    box-shadow:
        0 0 25px rgba(255, 114, 236, 0.6),
        0 0 50px rgba(255, 114, 236, 0.3);
    transform: scale(1.1);
    text-shadow: 0 1px 2px rgba(255, 255, 255, 0.3);
}

.day-days span.non-active {
    opacity: 0.2;
    pointer-events: none;
}

/* Parents */
.parent-group .parent-header {
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 10px 12px;
    box-sizing: border-box;
    gap: 12px;
    width: 100%;
    height: 55px;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 6px;
    margin-bottom: 12px;
}

.parent-group .parent-header .box {
    width: 35px;
    height: 35px;
    background: linear-gradient(135deg, rgba(255, 114, 236, 0.15) 0%, rgba(255, 114, 236, 0.05) 100%);
    border: 2px solid rgba(255, 114, 236, 0.3);
    border-radius: 5px;
    display: flex;
    justify-content: center;
    align-items: center;
    color: #FF72EC;
    font-size: 18px;
    text-shadow: 0 0 10px rgba(255, 114, 236, 0.6);
    box-shadow: 0 0 15px rgba(255, 114, 236, 0.2);
}

.parent-group .parent-header .label {
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 700;
    text-transform: uppercase;
    font-size: 18px;
    color: #FFFFFF;
    text-shadow: 0 0 12px rgba(255, 255, 255, 0.5);
}

.parent-group .choises {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: flex-start;
    align-content: flex-start;
    padding: 0px;
    gap: 6px;
    width: 100%;
    margin-top: 8px;
    height: 240px;
    position: relative;
    overflow-y: auto;
}

.parent-group .choises::-webkit-scrollbar {
    width: 5px;
}

.parent-group .choises::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, #FF72EC 0%, #FF21E1 100%);
    border-radius: 10px;
    box-shadow: 0 0 10px rgba(255, 114, 236, 0.5);
}

.parent-group .choises::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.3);
    border-radius: 10px;
}

.parent-group .choises .parent-box {
    display: flex;
    box-sizing: border-box;
    width: 124px;
    position: relative;
    height: 114px;
    background: linear-gradient(135deg, rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0.2) 100%);
    border: 2px solid rgba(255, 255, 255, 0.15);
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.3s ease;
    overflow: hidden;
}

.parent-group .choises .parent-box::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, transparent 0%, rgba(255, 114, 236, 0.1) 100%);
    opacity: 0;
    transition: opacity 0.3s ease;
}

.parent-group .choises .parent-box img {
    position: absolute;
    width: 100%;
    height: 100%;
    left: 0px;
    top: 0px;
    filter: grayscale(0.5) brightness(0.9);
    transition: all 0.3s ease;
    object-fit: cover;
}

.parent-group .choises .parent-box:hover {
    border: 2px solid rgba(255, 114, 236, 0.6);
    box-shadow:
        0 0 25px rgba(255, 114, 236, 0.4),
        inset 0 0 20px rgba(255, 114, 236, 0.1);
    transform: translateY(-3px) scale(1.02);
}

.parent-group .choises .parent-box:hover::before {
    opacity: 1;
}

.parent-group .choises .parent-box.active {
    border: 2px solid #FF72EC;
    box-shadow:
        0 0 30px rgba(255, 114, 236, 0.6),
        0 0 60px rgba(255, 114, 236, 0.3),
        inset 0 0 25px rgba(255, 114, 236, 0.15);
    transform: translateY(-3px) scale(1.02);
}

.parent-group .choises .parent-box.active::before {
    opacity: 1;
}

.parent-group .choises .parent-box.active img,
.parent-group .choises .parent-box:hover img {
    filter: grayscale(0) brightness(1.1) saturate(1.2);
}

.parent-group .choises .parent-box .parent-name {
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    transition: all 0.3s ease;
    padding: 4px 10px;
    gap: 10px;
    background: rgba(0, 0, 0, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.15);
    position: absolute;
    font-family: 'Agency FB';
    font-style: normal;
    font-weight: 700;
    font-size: 11px;
    text-align: center;
    color: rgba(255, 255, 255, 0.8);
    height: 20px;
    left: 6px;
    bottom: 6px;
    border-radius: 4px;
    min-width: 60px;
}

.parent-group .choises .parent-box.active .parent-name,
.parent-group .choises .parent-box:hover .parent-name {
    background: linear-gradient(135deg, rgba(255, 114, 236, 0.3) 0%, rgba(255, 114, 236, 0.2) 100%);
    color: #FF72EC;
    text-shadow: 0 0 10px rgba(255, 114, 236, 0.8);
    border: 1px solid rgba(255, 114, 236, 0.6);
    box-shadow: 0 0 15px rgba(255, 114, 236, 0.3);
}

/* Tabs for Features */
.tabs-header {
    display: flex;
    gap: 8px;
    margin-bottom: 18px;
}

.tabs-header .tab {
    flex: 1;
    padding: 12px;
    text-align: center;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0.02) 100%);
    border: 2px solid rgba(255, 255, 255, 0.12);
    color: rgba(255, 255, 255, 0.6);
    cursor: pointer;
    font-family: 'Agency FB';
    font-size: 17px;
    font-weight: 700;
    text-transform: uppercase;
    transition: all 0.3s ease;
    border-radius: 6px;
    position: relative;
    overflow: hidden;
}

.tabs-header .tab::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(255, 114, 236, 0.1) 0%, rgba(255, 114, 236, 0.05) 100%);
    opacity: 0;
    transition: opacity 0.3s ease;
}

.tabs-header .tab:hover::before {
    opacity: 1;
}

.tabs-header .tab.active {
    background: linear-gradient(135deg, rgba(255, 114, 236, 0.15) 0%, rgba(255, 114, 236, 0.08) 100%);
    border-color: #FF72EC;
    color: #FF72EC;
    box-shadow:
        0 0 25px rgba(255, 114, 236, 0.4),
        inset 0 0 20px rgba(255, 114, 236, 0.15);
    text-shadow: 0 0 10px rgba(255, 114, 236, 0.6);
}

.tabs-header .tab.active::before {
    opacity: 0;
}

.tab-content {
    display: flex;
    flex-direction: column;
    gap: 15px;
}

/* Color Boxes */
.colors-wrap {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
    padding: 5px 0;
}

.color-box {
    width: 34px;
    height: 34px;
    border-radius: 6px;
    cursor: pointer;
    border: 2px solid rgba(255, 255, 255, 0.2);
    transition: all 0.3s ease;
    box-shadow:
        0 2px 5px rgba(0, 0, 0, 0.3),
        inset 0 1px 2px rgba(255, 255, 255, 0.1);
}

.color-box:hover {
    transform: translateY(-3px) scale(1.15);
    border-color: rgba(255, 255, 255, 0.6);
    box-shadow:
        0 4px 15px rgba(0, 0, 0, 0.4),
        0 0 20px rgba(255, 255, 255, 0.3);
}

.color-box.active {
    transform: translateY(-3px) scale(1.15);
    border: 2px solid #FF72EC;
    box-shadow:
        0 0 25px rgba(255, 114, 236, 0.6),
        0 4px 15px rgba(0, 0, 0, 0.4),
        inset 0 0 10px rgba(255, 114, 236, 0.2);
}

/* Footer Buttons */
.continue-back {
    margin-top: 30px;
    display: flex;
    gap: 12px;
}

.continue-back .button {
    flex: 1;
    height: 52px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-family: 'Agency FB';
    font-size: 22px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.3s ease;
    text-transform: uppercase;
    border-radius: 6px;
    position: relative;
    overflow: hidden;
    letter-spacing: 1px;
}

.continue {
    background: linear-gradient(135deg, #FF72EC 0%, #FF21E1 100%);
    color: rgba(0, 0, 0, 0.9);
    box-shadow:
        0 0 30px rgba(255, 114, 236, 0.6),
        0 0 60px rgba(255, 114, 236, 0.3),
        0 4px 15px rgba(0, 0, 0, 0.3);
    border: 2px solid transparent;
    text-shadow: 0 1px 2px rgba(255, 255, 255, 0.3);
}

.continue::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, transparent 100%);
    opacity: 0;
    transition: opacity 0.3s ease;
}

.continue:hover::before {
    opacity: 1;
}

.continue:hover {
    background: linear-gradient(135deg, #FF21E1 0%, #E600CC 100%);
    box-shadow:
        0 0 40px rgba(255, 114, 236, 0.8),
        0 0 80px rgba(255, 114, 236, 0.4),
        0 6px 20px rgba(0, 0, 0, 0.4);
    transform: translateY(-2px);
}

.continue:active {
    transform: translateY(0px) scale(0.98);
}

.back {
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%);
    color: white;
    border: 2px solid rgba(255, 255, 255, 0.2);
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.back::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, transparent 100%);
    opacity: 0;
    transition: opacity 0.3s ease;
}

.back:hover::before {
    opacity: 1;
}

.back:hover {
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.08) 100%);
    border-color: rgba(255, 255, 255, 0.4);
    box-shadow:
        0 0 20px rgba(255, 255, 255, 0.2),
        0 4px 15px rgba(0, 0, 0, 0.3);
    transform: translateY(-2px);
}

.back:active {
    transform: translateY(0px) scale(0.98);
}

/* Color Boxes */
.colors-wrap {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
}

.color-box {
    width: 30px;
    height: 30px;
    border-radius: 3px;
    cursor: pointer;
    border: 1px solid rgba(255, 255, 255, 0.1);
    transition: 0.2s;
}

.color-box:hover,
.color-box.active {
    transform: scale(1.1);
    border-color: white;
    box-shadow: 0 0 5px rgba(255, 255, 255, 0.5);
}

/* Footer Buttons */
.continue-back {
    margin-top: 30px;
    display: flex;
    gap: 10px;
}

.continue-back .button {
    flex: 1;
    height: 45px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-family: 'Agency FB';
    font-size: 20px;
    font-weight: 700;
    cursor: pointer;
    transition: 0.3s;
    text-transform: uppercase;
    border-radius: 3px;
}

.continue {
    background: #FF72EC;
    color: black;
    box-shadow: 0 0 15px rgba(255, 114, 236, 0.4);
}

.continue:hover {
    background: #FF21E1;
    box-shadow: 0 0 20px rgba(255, 33, 225, 0.6);
}

.back {
    background: rgba(255, 255, 255, 0.1);
    color: white;
    border: 1px solid rgba(255, 255, 255, 0.2);
}

.back:hover {
    background: rgba(255, 255, 255, 0.2);
    border-color: white;
}
</style>
