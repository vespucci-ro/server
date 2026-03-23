// mp.events.add("playerReady", () => {
//     // --- Request Casino IPLs ---
//     const iplsToRequest = [
//         "hei_dlc_vw_roofdoors_locked",
//         "hei_dlc_windows_casino",
//         "hei_dlc_casino_door",
//         "vw_casino_main",
//         "vw_dlc_casino_carpark"
//     ];

//     iplsToRequest.forEach((ipl) => {
//         if (!mp.game.streaming.isIplActive(ipl)) {
//             mp.game.streaming.requestIpl(ipl);
//         }
//     });

//     // --- Remove LOD Lights ---
//     // Instead of writing 200 lines, we iterate through the numbers used in the file names.

//     // 1. Remove Large LODs
//     mp.game.streaming.removeIpl("apa_distlodlights_large000");
//     mp.game.streaming.removeIpl("apa_lodlights_large000");

//     // 2. Remove Medium LODs (Range: 000 to 035)
//     for (let i = 0; i <= 35; i++) {
//         // padStart(3, '0') turns 1 into "001", 10 into "010", etc.
//         const suffix = i.toString().padStart(3, '0');
//         mp.game.streaming.removeIpl(`apa_distlodlights_medium${suffix}`);
//         mp.game.streaming.removeIpl(`apa_lodlights_medium${suffix}`);
//     }

//     // 3. Remove Small LODs (Range: 000 to 062)
//     for (let i = 0; i <= 62; i++) {
//         const suffix = i.toString().padStart(3, '0');
//         mp.game.streaming.removeIpl(`apa_distlodlights_small${suffix}`);
//         mp.game.streaming.removeIpl(`apa_lodlights_small${suffix}`);
//     }
// });
