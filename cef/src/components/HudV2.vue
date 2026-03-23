<template>
    <div class="hidden">
        <div class="fixed top-0 hidden opacity-[1] z-[10000]  brightness-[0.4] left-0 w-screen h-screen">
            <img src="https://cdn.vespucci.ro/pungapecap2.png"
                class="absolute top-0 opacity-[1] grayscale  brightness-[0.4] left-0 w-screen h-screen object-cover" />
            <div
                class="flex absolute bottom-10 left-1/2 transform -translate-x-1/2 flex-col items-center justify-center">
                <i class="fas fa-mask text-4xl text-red-500"></i>
                <span class=" text-white font-gilroy-bold text-sm opacity-70">
                    AI PUNGA PUSA PE CAP
                </span>
            </div>
        </div>

        <!-- TOP RIGHT -->
        <div class="w-screen h-fit fixed top-0 left-0 flex flex-col items-end justify-center p-8">
            <div
                class="absolute z-[-1] w-[748px] h-[564px] left-[-450px] top-[-400px] bg-black/30 pointer-events-none blur-[150px]">
            </div>
            <div
                class="absolute z-[-1] w-[748px] h-[564px] right-[-450px] top-[-400px] bg-black/30 pointer-events-none blur-[150px]">
            </div>
            <div class="flex flex-row items-start gap-2">
                <div class="flex flex-row items-center gap-1 mr-1 mt-2">
                    <span class="text-white font-gilroy-bold text-sm">ID ({{ playerId }})</span>
                    <span class="text-white font-eurostile text-sm">#{{ rgscId }}</span>
                </div>
                <span class="text-white font-gilroy-bold text-sm mt-2">{{ onlinePlayers }} / 2000</span>
                <div class="w-6 h-6 rounded bg-pink-500 flex mr-1 mt-1.5 items-center justify-center">
                    <i class="fas fa-user text-white text-xs"></i>
                </div>
                <div class="hidden flex-row gap-2 h-max items-center mr-1 mt-1.5">
                    <div class="text-[0.8rem] px-3.5 py-[6.5px] bg-red-400 leading-[1] rounded font-gilroy-bold flex flex-row items-center justify-center gap-1"
                        style="zoom: 95%;">
                        <div
                            class="w-[0.5rem] h-[0.5rem] leading-[1] bg-red-600 flex items-center rounded justify-center mb-[1px]">
                        </div>
                        <span class="text-[0.75rem] leading-[1] text-white">REC</span>
                    </div>
                </div>
                <div class="flex flex-col leading-[1] items-end">
                    <span class="text-white font-gilroy-bold text-xl">VESPUCCI</span>
                    <span
                        class="text-white/50 font-readex-pro text-sm !font-extralight tracking-[0.15rem] -mt-1.5">ROLEPLAY</span>
                </div>
                <svg class="-mt-1.5" id="b" xmlns="http://www.w3.org/2000/svg" width="4vh" height="4vh"
                    viewBox="0 0 885.36 909.26">
                    <g id="c">
                        <path
                            d="M147.01,485.214c21.456-25.648,53.706-41.954,89.76-41.954,15.307,0,29.931,2.942,43.332,8.291,8.05,3.213,15.966-4.954,12.607-12.944-28.38-67.501-54.729-130.934-70.139-169.797-11.37-28.69-39.14-47.5-69.99-47.42l-138.06.35c-.31,0-.62.01-.94.01-8.51.13-13.58,6.99-13.58,13.91,0,4.64,2.27,9.31,7.31,11.99,18.56,4.17,34.12,16.76,42.07,34.04l1.45,3.15,79.495,197.806c2.78,6.918,11.901,8.287,16.684,2.568Z"
                            fill="#fff" stroke-width="0" />
                        <path
                            d="M661.86,498.51c-25.9,1.25-33.48,21.41-33.48,21.41-32.17,90.9-63.21,142.37-87.64,171.5-19.91,23.75-49.4,37.28-80.33,37.28-.63,0-1.27-.01-1.91-.02-25.98-.25-49.34-15.84-59.55-39.73-10.628-24.867-25.511-59.735-42.31-99.258-1.271-2.99-5.61-2.679-6.433.464l-.027.104c-.021.079-.041.158-.062.237-3.549,13.477-15.896,22.763-29.832,22.763h-159.991c-6.454,0-10.863,6.524-8.456,12.512h0c1.37,3.408,4.651,5.661,8.324,5.714l103.668,1.512c11.725.171,23.168,3.623,33.032,9.964h0c3.761,2.418,2.034,8.249-2.437,8.229l-98.183-.439c-6.575-.029-10.854,6.906-7.878,12.769h0c1.479,2.914,4.452,4.767,7.72,4.811l57.204.773c7.394.1,14.491,2.922,19.933,7.927,3.012,2.77,1.027,7.795-3.064,7.759l-61.05-.532,75.382,182.01c10.44,25.97,35.62,42.99,63.61,42.99h90.99c26.13,0,49.98-14.86,61.51-38.31l177.2-360.38c7.03-13.7-15.94-12.06-15.94-12.06Z"
                            fill="#fff" stroke-width="0" />
                        <path
                            d="M310.461,590.26c9.729,0,18.027-7.136,19.385-16.77.731-5.19,1.039-10.516.886-15.941-1.402-49.774-42.044-91.826-91.265-37.8-.839-70.69,20.651-86.356,52.196-1.52,3.04-2.87,6.17-4.05,9.39-3.71,10.1-5.73,21.01-5.73,32.39,0,4.53.321,8.986.941,13.345,1.363,9.588,9.68,16.655,19.365,16.655h147.385Z"
                            fill="#fff" stroke-width="0" />
                        <path
                            d="M783.5,209.82c42.4,10.74,101.86,56.34,101.86,56.34-27.91-107.04-123.79-117.66-123.79-117.66,21.11-7.53,77.28.37,77.28.37-70.51-45.62-149.66-4.65-156.02-1.22l58.74-33.46c-76.15,3.21-120.19,48.59-142.22,81.34-1.23-.6-2.51-1.13-3.84-1.57-2.96-.99-5.96-1.5-8.92-1.6,19.52-39.98,61.46-63.27,61.46-63.27l-28.84,8.36c43.99-71.62,122.87-72.39,122.87-72.39-28.15-9.08-78.08,4.55-79.25,4.87,28.63-25.3,90.77-45.74,90.77-45.74-90.95-32.56-145.82,31.38-145.82,31.38,4.95-18.93,38.31-55.57,38.31-55.57-66.13,27.77-76.6,102.3-77.64,111.44-.01-.02-.01-.04-.02-.06l4.74-58.28c-6.59,10.6-11.54,21.11-15.18,31.41-4.58-9.08-10.32-18.2-17.45-27.24l10.62,54.59c-.02.14-.04.28-.06.42-4.01-15.53-24.45-80.71-88.9-99.71,0,0,37.2,32.72,44.23,50.99,0,0-61.62-57.48-148.41-15.05,0,0,64.05,13.44,95.3,35.43,0,0-52.02-8.37-79.32,3.92,0,0,78.48-7.97,130.13,58.34l-29.58-5.12s50.65,21.19,72.75,64.23c-2.45-1.51-5.11-2.77-7.96-3.72-3.59-1.2-7.22-1.82-10.82-1.94-25.98-29.85-74.27-68.14-148.58-63.02l62.03,26.72c-7.2-2.89-90.08-34.46-154.86,18.52,0,0,54.95-14.07,76.76-8.92,0,0-94.12,21.17-110,130.64,0,0,54.04-51.9,95-67.27,0,0-41.48,43.8-47.48,77.54,0,0,43.11-79.35,139.15-85.4l-23.91,24.65c1.02-.65,33.87-21.65,74.44-27.01-1.38,4.33-1.95,8.72-1.79,13.02-36.84,9.53-81.85,32.45-111.56,86.36l55.91-37.56c-7.17,5.11-77.53,57.53-68.16,140.11,0,0,17.92-53.8,34.07-69.35-.44,1.24-32.59,91.07,50.24,163.22,0,0-14.35-73.55-5.09-116.3,0,0,14.35,58.6,39.47,81.91,0,0-43.36-79.22,3.58-163.23l7.77,33.48s-.15-44.29,20.83-83.65c8.26,2.49,16.74,2.04,24.28-.78-1.56,11.27,4.78,22.42,15.64,26.66-13.33,84.92-46.25,241.01-122.21,392.18-2.33,4.65-.23,10.3,4.55,12.33,7.74,3.29,16.17,5.1,24.9,5.18.64.01,1.28.02,1.91.02,7.14,0,14.2-.72,21.09-2.13,5.21-1.06,9.54-4.67,11.54-9.59,44.74-109.99,83.32-249.68,91.28-414.04v-.04c.31-1.04.56-2.07.73-3.11,2.23,1.94,4.87,3.48,7.85,4.47,11.16,3.72,23.15-1.53,28.15-11.84,21.02,35.01,25.16,73.34,25.16,73.34l4.02-34.14c55.46,77.63,22.21,160.4,21.64,161.82,22.37-25.97,30.14-85.76,30.14-85.76,13.94,41.46,7.82,116.14,7.82,116.14,74.86-81.43,31.85-167.79,31.85-167.79,17.77,13.66,41.55,65.16,41.55,65.16.17-84.13-77.46-128.5-83.52-131.84l59.99,31.28c-44.87-63.56-108.53-75.21-147.85-75.52.24-3.06.02-6.09-.61-9.01,51.2-8.45,101.8,16.93,101.8,16.93l-26.52-21.87c96.12-4.62,147.75,69.47,147.75,69.47-9.7-32.87-55.77-71.81-55.77-71.81Z"
                            fill="#fff" stroke-width="0" />
                    </g>
                </svg>
            </div>

            <div v-if="isInSafezone" class="flex flex-row-reverse items-center justify-end gap-1.5 mr-2 mt-4">
                <i class="fas fa-shield-alt text-green-400 text-sm"></i>
                <span class="text-green-400 font-gilroy-bold text-md">SAFEZONE</span>
            </div>
            <div class="flex flex-row-reverse items-center gap-2 mr-3 leading-[1] mt-3">
                <span class="text-white font-gilroy-bold text-glow-black text-glow-5 text-lg">{{
                    formatMoney(cash) }} <span class="text-green-400">$</span></span>
            </div>
            <div v-if="gunInfoVisible" class="flex flex-row items-center gap-1 mr-3">
                <div class="flex flex-row items-start gap-[1px]" style="scale: 0.9;">
                    <svg width="5" height="13" viewBox="0 0 5 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M4.33331 11.2635V4.76353C4.33331 4.6437 4.23645 4.54688 4.11665 4.54688H0.216655C0.0968276 4.54688 0 4.64373 0 4.76353V11.2635C0 11.3833 0.0968535 11.4802 0.216655 11.4802V11.6968C0.0968276 11.6968 0 11.7937 0 11.9135V12.7802C0 12.9 0.0968535 12.9968 0.216655 12.9968H4.11665C4.23648 12.9968 4.33331 12.9 4.33331 12.7802V11.9135C4.33331 11.7937 4.23645 11.6969 4.11665 11.6969V11.4802C4.23645 11.4802 4.33331 11.3833 4.33331 11.2635Z"
                            fill="#ffffffcc" />
                        <path
                            d="M0.433112 4.1167H3.89977C4.0196 4.1167 4.11643 4.01984 4.11643 3.90004V3.68339C4.11643 2.25903 3.43587 0.898365 2.29643 0.0433865C2.2193 -0.0144622 2.11356 -0.0144622 2.03643 0.0433865C0.896985 0.898365 0.216431 2.25901 0.216431 3.68339V3.90004C0.216456 4.01984 0.313284 4.1167 0.433112 4.1167Z"
                            fill="#ffffffcc" />
                    </svg>
                    <svg width="5" height="13" viewBox="0 0 5 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M4.33331 11.2635V4.76353C4.33331 4.6437 4.23645 4.54688 4.11665 4.54688H0.216655C0.0968276 4.54688 0 4.64373 0 4.76353V11.2635C0 11.3833 0.0968535 11.4802 0.216655 11.4802V11.6968C0.0968276 11.6968 0 11.7937 0 11.9135V12.7802C0 12.9 0.0968535 12.9968 0.216655 12.9968H4.11665C4.23648 12.9968 4.33331 12.9 4.33331 12.7802V11.9135C4.33331 11.7937 4.23645 11.6969 4.11665 11.6969V11.4802C4.23645 11.4802 4.33331 11.3833 4.33331 11.2635Z"
                            fill="#ffffffcc" />
                        <path
                            d="M0.433112 4.1167H3.89977C4.0196 4.1167 4.11643 4.01984 4.11643 3.90004V3.68339C4.11643 2.25903 3.43587 0.898365 2.29643 0.0433865C2.2193 -0.0144622 2.11356 -0.0144622 2.03643 0.0433865C0.896985 0.898365 0.216431 2.25901 0.216431 3.68339V3.90004C0.216456 4.01984 0.313284 4.1167 0.433112 4.1167Z"
                            fill="#ffffffcc" />
                    </svg>
                    <svg width="5" height="13" viewBox="0 0 5 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M4.33331 11.2635V4.76353C4.33331 4.6437 4.23645 4.54688 4.11665 4.54688H0.216655C0.0968276 4.54688 0 4.64373 0 4.76353V11.2635C0 11.3833 0.0968535 11.4802 0.216655 11.4802V11.6968C0.0968276 11.6968 0 11.7937 0 11.9135V12.7802C0 12.9 0.0968535 12.9968 0.216655 12.9968H4.11665C4.23648 12.9968 4.33331 12.9 4.33331 12.7802V11.9135C4.33331 11.7937 4.23645 11.6969 4.11665 11.6969V11.4802C4.23645 11.4802 4.33331 11.3833 4.33331 11.2635Z"
                            fill="#ffffffcc" />
                        <path
                            d="M0.433112 4.1167H3.89977C4.0196 4.1167 4.11643 4.01984 4.11643 3.90004V3.68339C4.11643 2.25903 3.43587 0.898365 2.29643 0.0433865C2.2193 -0.0144622 2.11356 -0.0144622 2.03643 0.0433865C0.896985 0.898365 0.216431 2.25901 0.216431 3.68339V3.90004C0.216456 4.01984 0.313284 4.1167 0.433112 4.1167Z"
                            fill="#ffffffcc" />
                    </svg>
                </div>
                <div class="flex flex-row items-end gap-1">
                    <span class="text-pink-400 font-gilroy-bold text-xl">{{ ammoInClip }}</span>
                    <span class="text-white/50 font-sfpro mb-[3px] !font-extralight text-sm">/{{ ammoInWeapon }}</span>
                </div>
            </div>
            <div v-if="taskVisible"
                class=" flex flex-row-reverse !font-chakra-petch w-[35vh] h-max items-start justify-start z-[5] leading-[1] gap-1 p-3">
                <div class="flex flex-col items-end">
                    <span
                        class="text-[1.5vh] leading-[1] -mt-[3vh] text-white font-gilroy-bold uppercase flex flex-row-reverse w-max items-center">
                        <svg width="7vh" height="7vh" viewBox="0 0 55 55" fill="none" xmlns="http://www.w3.org/2000/svg"
                            class="-mr-[3vh] -ml-[2vh]" :style="{ filter: 'hue-rotate(150deg)' }">
                            <path d="M34.9043 27.4971L27.4971 34.9043L20.0898 27.4971L27.4971 20.0898L34.9043 27.4971Z"
                                stroke="#5FD8DF" stroke-opacity="0.1" stroke-width="1.54545" />
                            <g filter="url(#filter0_di_0_1)">
                                <path
                                    d="M26.9513 23.4077C27.2531 23.106 27.7423 23.106 28.0441 23.4077L31.5877 26.9513C31.8894 27.2531 31.8894 27.7423 31.5877 28.0441L28.0441 31.5877C27.7423 31.8894 27.2531 31.8894 26.9513 31.5877L23.4077 28.0441C23.106 27.7423 23.106 27.2531 23.4077 26.9513L26.9513 23.4077Z"
                                    fill="#5FD8DF" />
                            </g>
                            <defs>
                                <filter id="filter0_di_0_1" x="-0.000175476" y="-0.000175476" width="54.9964"
                                    height="54.9964" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                                    <feFlood flood-opacity="0" result="BackgroundImageFix" />
                                    <feColorMatrix in="SourceAlpha" type="matrix"
                                        values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                    <feOffset />
                                    <feGaussianBlur stdDeviation="11.5909" />
                                    <feComposite in2="hardAlpha" operator="out" />
                                    <feColorMatrix type="matrix"
                                        values="0 0 0 0 0.372549 0 0 0 0 0.847059 0 0 0 0 0.87451 0 0 0 1 0" />
                                    <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_0_1" />
                                    <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_0_1"
                                        result="shape" />
                                    <feColorMatrix in="SourceAlpha" type="matrix"
                                        values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                                    <feOffset />
                                    <feGaussianBlur stdDeviation="0.772727" />
                                    <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
                                    <feColorMatrix type="matrix"
                                        values="0 0 0 0 0.916667 0 0 0 0 0.995443 0 0 0 0 1 0 0 0 1 0" />
                                    <feBlend mode="normal" in2="shape" result="effect2_innerShadow_0_1" />
                                </filter>
                            </defs>
                        </svg>
                        {{ taskTitle }}
                    </span>
                    <span class="text-[1.1vh] text-end text-white/[0.65] font-gilroy-regular -mt-[2vh]">{{ taskText
                    }}</span>
                </div>
            </div>
            <transition name="payday-slide">
                <div v-if="paydayVisible"
                    class="flex overflow-hidden -mr-12 mt-20 flex-row items-center w-[15.000vw] h-[7.407vh] bg-radient-circle-r from-black/80 via-black/10 to-transparent">
                    <div class="flex flex-col w-full items-end mr-[6.667vw]">
                        <span class="text-white font-gilroy-bold text-sm uppercase">Payday in</span>
                        <span
                            class="text-yellow-400 text-glow-yellow-400 text-glow-4 font-gilroy-bold text-4xl">15:23</span>
                    </div>
                    <div class="w-24 h-24 bg-yellow-400/50 absolute right-0 blur-[50px]"></div>
                    <img src="https://cdn.vespucci.ro/paydayimg2.png" class="absolute -right-12 -mt-6 w-32" />
                </div>
            </transition>
        </div>

        <!-- RIGHT SIDE KEYBINDS -->
        <div class="fixed right-6 top-1/2 -translate-y-1/2 flex flex-col gap-4 items-end">
            <div v-for="(action, index) in actions" :key="index" class="flex flex-row gap-2 items-center">
                <span class="font-gilroy-bold text-sm text-white/60">{{ action.key }}</span>
                <div
                    class="min-w-[1.550vw] px-[1vh] min-h-[2.7vh] bg-white border-b-[3.5px] border-gray-400 rounded-md text-[#1a1a1a]/90 mx-[0.13rem] flex items-center justify-center glow-[#ffffff20] font-gilroy-bold text-sm">
                    {{ action.key_result }}
                </div>
            </div>
        </div>

        <!-- CROSSHAIR -->
        <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[0.5vh] h-[0.5vh] rounded-full bg-pink-400"
            v-if="gunInfoVisible"></div>

        <!-- BOTTOM LEFT: clock + location -->
        <div class="fixed bottom-[2.76vh] left-[15.833vw] flex flex-col-reverse bg-white/0 w-[500px] h-[100px]">
            <div class="flex flex-col w-2/3 px-6 h-full bg-white/0 gap-[4px] justify-end">
                <div class="flex flex-row items-center gap-3">
                    <svg width="21" height="21" viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M9.545 18.75H2.75C2.21957 18.75 1.71086 18.5393 1.33579 18.1642C0.960714 17.7891 0.75 17.2804 0.75 16.75V4.75C0.75 4.21957 0.960714 3.71086 1.33579 3.33579C1.71086 2.96071 2.21957 2.75 2.75 2.75H14.75C15.2804 2.75 15.7891 2.96071 16.1642 3.33579C16.5393 3.71086 16.75 4.21957 16.75 4.75V8.75H0.75M12.75 0.75V4.75M4.75 0.75V4.75M15.75 14.246V15.75L16.75 16.75M11.75 15.75C11.75 16.8109 12.1714 17.8283 12.9216 18.5784C13.6717 19.3286 14.6891 19.75 15.75 19.75C16.8109 19.75 17.8283 19.3286 18.5784 18.5784C19.3286 17.8283 19.75 16.8109 19.75 15.75C19.75 14.6891 19.3286 13.6717 18.5784 12.9216C17.8283 12.1714 16.8109 11.75 15.75 11.75C14.6891 11.75 13.6717 12.1714 12.9216 12.9216C12.1714 13.6717 11.75 14.6891 11.75 15.75Z"
                            stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <div class="flex flex-col">
                        <span class="text-white font-gilroy-bold text-glow-black text-glow-5 text-lg">{{ new
                            Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) }}</span>
                        <span class="text-white/50 font-gilroy-light text-glow-black text-glow-5 -mt-1 text-sm">
                            {{ new Date().toLocaleDateString('en-GB').replace(/\//g, ' / ') }}
                        </span>
                    </div>
                </div>
                <div class="flex flex-row items-center gap-3 -ml-1">
                    <i class="fas fa-location-dot text-lg text-white"></i>
                    <div class="flex flex-col">
                        <span class="text-white font-gilroy-bold text-glow-black text-glow-5 text-lg">{{ streetName
                        }}</span>
                        <span class="text-white/50 font-gilroy-light text-glow-black text-glow-5 -mt-1 text-sm">
                            {{ streetIntersection }}
                        </span>
                    </div>
                </div>
            </div>
        </div>

        <!-- ═══════════════════════════════════════════════════
             BOTTOM CENTER: WaveBox stat indicators
        ════════════════════════════════════════════════════ -->
        <div class="fixed bottom-6 left-1/2 -translate-x-1/2 flex flex-row items-end gap-3">
            <div
                v-for="stat in statBoxes"
                :key="stat.key"
                class="flex flex-col items-center gap-1.5"
            >
                <!-- WaveBox with icon/percentage slot -->
                <WaveBox
                    :color="stat.color"
                    :size="52"
                    :radius="13"
                    :level="stat.value / 100"
                    :speed="stat.speed"
                >
                    <div class="stat-slot">
                        <!-- Icon -->
                        <Transition name="stat-fade">
                            <i
                                v-if="!showingPercent"
                                :key="'icon-' + stat.key"
                                :class="[stat.icon, 'stat-icon']"
                                :style="{ color: stat.color }"
                            ></i>
                        </Transition>
                        <!-- Percentage -->
                        <Transition name="stat-fade">
                            <span
                                v-if="showingPercent"
                                :key="'pct-' + stat.key"
                                class="stat-pct font-gilroy-bold"
                                :style="{ color: stat.color }"
                            >{{ stat.value }}</span>
                        </Transition>
                    </div>
                </WaveBox>
            </div>
        </div>
        <!-- ════════════════════════════════════════════════ -->

    </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import WaveBox from './WaveBox.vue';

const isInSafezone = ref(false);
const bank = ref(0);
const cash = ref(0);
const foodLevel = ref(50);
const healthLevel = ref(50);
const armourLevel = ref(50);
const waterLevel = ref(50);
const rgscId = ref(123456);
const playerId = ref(1);
const onlinePlayers = ref(1337);
const streetName = ref('Strada Flocilor');
const streetIntersection = ref('Blvd. Libertatii');

// ── Stat boxes config ──────────────────────────────────────
const statBoxes = computed(() => [
    {
        key: 'water',
        icon: 'fas fa-droplet',
        color: '#11E8FF',
        value: waterLevel.value,
        speed: 6,
    },
    {
        key: 'food',
        icon: 'fas fa-burger',
        color: '#fb923c',
        value: foodLevel.value,
        speed: 7,
    },
    {
        key: 'health',
        icon: 'fas fa-heart',
        color: '#f87171',
        value: healthLevel.value,
        speed: 5,
    },
    {
        key: 'armour',
        icon: 'fas fa-shield-halved',
        color: '#3b82f6',
        value: armourLevel.value,
        speed: 8,
    },
])

// ── Icon ↔ Percentage cycle ────────────────────────────────
// Timeline per 8s cycle:
//   0s     — icon visible
//   5s     — fade icon out, fade percentage in
//   5+3s   — fade percentage out, fade icon in  (back to start)
const showingPercent = ref(false)
let cycleTimer = null

function startCycle() {
    // Show icon first
    showingPercent.value = false

    cycleTimer = setInterval(() => {
        // Flip to percentage
        showingPercent.value = true
        // After 3s flip back to icon
        setTimeout(() => {
            showingPercent.value = false
        }, 3000)
    }, 5000)
}

// ─────────────────────────────────────────────────────────
const actions = ref([{ key: 'Meniu Keybinds', key_result: 'M' }])
const formattedDate = ref('')
const formattedTime = ref('')

function updateDateTime() {
    const now = new Date()
    const options = { day: '2-digit', month: 'short', year: 'numeric' }
    formattedDate.value = now.toLocaleDateString('en-GB', options).replace(/([a-zA-Z]{3})/, '$1.')
    formattedTime.value = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

let interval
onMounted(() => {
    updateDateTime()
    interval = setInterval(updateDateTime, 1000)
    startCycle()
    showPayday()
})
onUnmounted(() => {
    clearInterval(interval)
    clearInterval(cycleTimer)
})

let mp = window.mp
const paydayVisible = ref(false)
let paydayTimer = null

function formatMoney(amount) {
    if (typeof amount !== 'number') return amount
    return new Intl.NumberFormat('en-US', {
        style: 'currency', currency: 'USD',
        minimumFractionDigits: 0, maximumFractionDigits: 0,
    }).format(amount).replace('$', '')
}

const ammoInClip = ref(0)
const ammoInWeapon = ref(0)
const gunInfoVisible = ref(false)

// mp.events.add('hud:update', (newHudData) => {
//     newHudData = JSON.parse(newHudData)
//     cash.value = newHudData.cash
//     bank.value = newHudData.bank
//     foodLevel.value = newHudData.foodLevel
//     healthLevel.value = newHudData.healthLevel
//     armourLevel.value = newHudData.armourLevel
//     waterLevel.value = newHudData.waterLevel
//     playerId.value = newHudData.id
//     onlinePlayers.value = newHudData.onlinePlayers
//     streetName.value = newHudData.streetName
//     rgscId.value = newHudData.rgscId
//     streetIntersection.value = newHudData.intersectionName
// })

mp.events.add('showGunInfo', () => { gunInfoVisible.value = true })
mp.events.add('hideGunInfo', () => { gunInfoVisible.value = false })
mp.events.add('updateSafezone', (inSafezone) => { isInSafezone.value = inSafezone })
mp.events.add('updateGunInfoAmmo', (ammoClip, ammoWeapon) => {
    ammoInClip.value = ammoClip
    ammoInWeapon.value = ammoWeapon
})

mp.events.add('recvKeybinds', (keybinds) => {
    keybinds = JSON.parse(keybinds)
    const importantKeybinds = keybinds.filter((k) =>
        ['Open Inventory', 'Toggle Phone', 'Toggle Cursor', 'Toggle Seatbelt', 'Player Info', 'Meniu Keybinds'].includes(k.name)
    )
    actions.value = importantKeybinds.map((k) => ({ key: k.name, key_result: getKeyName(k.key) }))
})

const taskTitle = ref('')
const taskText = ref('')
const taskVisible = ref(false)

mp.events.add('showTask', (title, text) => { taskTitle.value = title; taskText.value = text; taskVisible.value = true })
mp.events.add('updateTask', (title, text) => { taskTitle.value = title; taskText.value = text })
mp.events.add('hideTask', () => { taskTitle.value = ''; taskText.value = ''; taskVisible.value = false })

function getKeyName(keyCode) {
    const specialKeys = {
        0x08: 'Backspace', 0x09: 'Tab', 0x0d: 'Enter', 0x10: 'Shift', 0x11: 'Ctrl',
        0x12: 'Alt', 0x13: 'Pause', 0x14: 'Caps Lock', 0x1b: 'Escape', 0x20: 'Space',
        0x21: 'PGUP', 0x22: 'PGDN', 0x23: 'End', 0x24: 'Home',
        0x25: 'Left', 0x26: 'Up', 0x27: 'Right', 0x28: 'Down',
        0x2c: 'PRTSC', 0x2d: 'Insert', 0x2e: 'Delete',
        0x90: 'Num Lock', 0x91: 'Scroll Lock',
        0xba: ';', 0xbb: '=', 0xbc: ',', 0xbd: '-', 0xbe: '.', 0xbf: '/',
        0xc0: '`', 0xdb: '[', 0xdc: '\\', 0xdd: ']', 0xde: "'",
    }
    if (specialKeys[keyCode]) return specialKeys[keyCode]
    if (keyCode >= 0x70 && keyCode <= 0x87) return `F${keyCode - 0x6f}`
    if (keyCode >= 0x60 && keyCode <= 0x69) return `Numpad ${keyCode - 0x60}`
    if (keyCode >= 0x30 && keyCode <= 0x39) return String.fromCharCode(keyCode)
    if (keyCode >= 0x41 && keyCode <= 0x5a) return String.fromCharCode(keyCode)
    return `Key ${keyCode}`
}

function showPayday() {
    paydayVisible.value = true
    if (paydayTimer) clearTimeout(paydayTimer)
    paydayTimer = setTimeout(() => { paydayVisible.value = false }, 5000)
}

mp.events.add('showPaydayTimer', () => { showPayday() })
</script>

<style>
/* ── Payday slide transition ── */
.payday-slide-enter-active,
.payday-slide-leave-active {
    transition: transform 0.5s ease, opacity 0.5s ease;
}
.payday-slide-enter-from { transform: translateX(100%); opacity: 0; }
.payday-slide-enter-to   { transform: translateX(0);    opacity: 1; }
.payday-slide-leave-from { transform: translateX(0);    opacity: 1; }
.payday-slide-leave-to   { transform: translateX(100%); opacity: 0; }

@keyframes pulse-smooth {
    0%, 100% { transform: scale(1);   opacity: 1   }
    50%       { transform: scale(1.5); opacity: 0.7 }
}
.animate-pulse-smooth { animation: pulse-smooth 1.2s infinite }

/* ── Stat slot: stacks icon and pct on top of each other ── */
.stat-slot {
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
}

.stat-icon {
    position: absolute;
    font-size: 0.85rem;
    filter: drop-shadow(0 1px 3px rgba(0,0,0,0.7));
}

.stat-pct {
    position: absolute;
    font-size: 0.7rem;
    line-height: 1;
    filter: drop-shadow(0 1px 3px rgba(0,0,0,0.7));
}

/* ── Fade transition for icon ↔ percentage ── */
.stat-fade-enter-active { transition: opacity 0.4s ease; }
.stat-fade-leave-active { transition: opacity 0.4s ease; }
.stat-fade-enter-from   { opacity: 0; }
.stat-fade-enter-to     { opacity: 1; }
.stat-fade-leave-from   { opacity: 1; }
.stat-fade-leave-to     { opacity: 0; }
</style>