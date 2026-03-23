export interface BankingLocation {
    id: number;
    type: 'bank' | 'atm';
    name: string;
    position: { x: number, y: number, z: number };
    blipSprite: number;
    blipColor: number;
    blipScale: number;
}

export const BankingConfig: BankingLocation[] = [
    // --- Banks ---
    {
        id: 1,
        type: 'bank',
        name: "Banca",
        position: { x: 150.266, y: -1040.203, z: 29.374 }, // Legion Square
        blipSprite: 108,
        blipColor: 2, // Yellow/Gold
        blipScale: 0.8
    },
    {
        id: 2,
        type: 'bank',
        name: "Banca",
        position: { x: -1212.980, y: -330.841, z: 37.787 }, // Rockford Hills
        blipSprite: 108,
        blipColor: 2,
        blipScale: 0.8
    },
    {
        id: 3,
        type: 'bank',
        name: "Banca",
        position: { x: -2962.582, y: 482.627, z: 15.703 }, // Great Ocean Hwy
        blipSprite: 108,
        blipColor: 2,
        blipScale: 0.8
    },
    {
        id: 4,
        type: 'bank',
        name: "Banca",
        position: { x: -112.202, y: 6469.295, z: 31.626 }, // Paleto Bay
        blipSprite: 108,
        blipColor: 2,
        blipScale: 0.8
    },
    {
        id: 5,
        type: 'bank',
        name: "Banca",
        position: { x: 314.187, y: -278.621, z: 54.170 }, // Alta
        blipSprite: 108,
        blipColor: 2,
        blipScale: 0.8
    },
    {
        id: 6,
        type: 'bank',
        name: "Banca",
        position: { x: -351.534, y: -49.529, z: 49.042 }, // Burton
        blipSprite: 108,
        blipColor: 2,
        blipScale: 0.8
    },
    {
        id: 7,
        type: 'bank',
        name: "Banca",
        position: { x: 241.727, y: 220.706, z: 106.286 }, // Vinewood
        blipSprite: 108,
        blipColor: 2,
        blipScale: 0.8
    },
    {
        id: 8,
        type: 'bank',
        name: "Banca",
        position: { x: 1175.064, y: 2706.643, z: 38.094 }, // Route 68
        blipSprite: 108,
        blipColor: 2,
        blipScale: 0.8
    },
    // --- ATMs ---
    { id: 100, type: 'atm', name: "ATM", position: { x: -1091.507, y: 2708.66, z: 18.95 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 101, type: 'atm', name: "ATM", position: { x: 948.687, y: 34.1297, z: 71.8387 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 102, type: 'atm', name: "ATM", position: { x: -1575.398, y: -911.4583, z: 9.5439 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 103, type: 'atm', name: "ATM", position: { x: 2683.026, y: 3286.685, z: 55.241 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 104, type: 'atm', name: "ATM", position: { x: 527.178, y: -160.7, z: 57.088 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 105, type: 'atm', name: "ATM", position: { x: 891.418, y: -140.087, z: 77.227 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 106, type: 'atm', name: "ATM", position: { x: -386.733, y: 6045.953, z: 31.501 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 107, type: 'atm', name: "ATM", position: { x: -283.081, y: 6226.14, z: 31.493 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 108, type: 'atm', name: "ATM", position: { x: -95.45, y: 6457.201, z: 31.46 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 109, type: 'atm', name: "ATM", position: { x: -97.402, y: 6455.237, z: 31.466 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 110, type: 'atm', name: "ATM", position: { x: -133.053, y: 6366.04, z: 31.473 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 111, type: 'atm', name: "ATM", position: { x: -110.753, y: 6467.703, z: 31.784 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 112, type: 'atm', name: "ATM", position: { x: -94.969, y: 6455.301, z: 31.784 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 113, type: 'atm', name: "ATM", position: { x: 155.43, y: 6641.991, z: 31.784 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 114, type: 'atm', name: "ATM", position: { x: 174.672, y: 6637.218, z: 31.784 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 115, type: 'atm', name: "ATM", position: { x: 1701.217, y: 6426.572, z: 32.763 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 116, type: 'atm', name: "ATM", position: { x: 1735.114, y: 6411.035, z: 35.164 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 117, type: 'atm', name: "ATM", position: { x: 1702.842, y: 4933.593, z: 42.051 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 118, type: 'atm', name: "ATM", position: { x: 1967.333, y: 3744.293, z: 32.272 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 119, type: 'atm', name: "ATM", position: { x: 1821.917, y: 3683.483, z: 34.244 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 120, type: 'atm', name: "ATM", position: { x: 1174.532, y: 2705.278, z: 38.027 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 121, type: 'atm', name: "ATM", position: { x: 540.042, y: 2671.007, z: 42.177 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 122, type: 'atm', name: "ATM", position: { x: 2564.399, y: 2585.1, z: 38.016 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 123, type: 'atm', name: "ATM", position: { x: 2558.876, y: 350.996, z: 108.621 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 124, type: 'atm', name: "ATM", position: { x: 2558.051, y: 389.4817, z: 108.66 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 125, type: 'atm', name: "ATM", position: { x: 1077.692, y: -775.796, z: 58.218 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 126, type: 'atm', name: "ATM", position: { x: 1139.018, y: -469.886, z: 66.789 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 127, type: 'atm', name: "ATM", position: { x: 1166.921, y: -456.1, z: 66.804 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 128, type: 'atm', name: "ATM", position: { x: 1153.884, y: -326.54, z: 69.245 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 129, type: 'atm', name: "ATM", position: { x: 381.2827, y: 323.2518, z: 103.27 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 130, type: 'atm', name: "ATM", position: { x: 236.4638, y: 217.4718, z: 106.84 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 131, type: 'atm', name: "ATM", position: { x: 265.0043, y: 212.1717, z: 106.78 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 132, type: 'atm', name: "ATM", position: { x: 285.2029, y: 143.569, z: 104.97 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 133, type: 'atm', name: "ATM", position: { x: 157.7698, y: 233.545, z: 106.45 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 134, type: 'atm', name: "ATM", position: { x: -164.568, y: 233.5066, z: 94.919 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 135, type: 'atm', name: "ATM", position: { x: -1827.04, y: 785.5159, z: 138.02 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 136, type: 'atm', name: "ATM", position: { x: -1409.39, y: -99.2603, z: 52.473 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 137, type: 'atm', name: "ATM", position: { x: -1205.35, y: -325.579, z: 37.87 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 138, type: 'atm', name: "ATM", position: { x: -1215.64, y: -332.231, z: 37.881 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 139, type: 'atm', name: "ATM", position: { x: -2072.41, y: -316.959, z: 13.345 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 140, type: 'atm', name: "ATM", position: { x: -2975.72, y: 379.7737, z: 14.992 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 141, type: 'atm', name: "ATM", position: { x: -2962.6, y: 482.1914, z: 15.762 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 142, type: 'atm', name: "ATM", position: { x: -2956.844, y: 487.664, z: 15.463 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 143, type: 'atm', name: "ATM", position: { x: -2959.004, y: 487.862, z: 15.463 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 144, type: 'atm', name: "ATM", position: { x: -3044.22, y: 595.2429, z: 7.595 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 145, type: 'atm', name: "ATM", position: { x: -3144.13, y: 1127.415, z: 20.868 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 146, type: 'atm', name: "ATM", position: { x: -3241.1, y: 996.6881, z: 12.5 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 147, type: 'atm', name: "ATM", position: { x: -3241.11, y: 1009.152, z: 12.877 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 148, type: 'atm', name: "ATM", position: { x: -1305.4, y: -706.24, z: 25.352 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 149, type: 'atm', name: "ATM", position: { x: -538.225, y: -854.423, z: 29.234 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 150, type: 'atm', name: "ATM", position: { x: -712.911, y: -818.901, z: 23.729 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 151, type: 'atm', name: "ATM", position: { x: -709.899, y: -818.956, z: 23.729 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 152, type: 'atm', name: "ATM", position: { x: -717.614, y: -915.88, z: 19.268 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 153, type: 'atm', name: "ATM", position: { x: -526.566, y: -1222.9, z: 18.434 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 154, type: 'atm', name: "ATM", position: { x: -256.142, y: -716.029, z: 33.517 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 155, type: 'atm', name: "ATM", position: { x: -258.869, y: -723.396, z: 33.48 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 156, type: 'atm', name: "ATM", position: { x: -203.548, y: -861.588, z: 30.205 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 157, type: 'atm', name: "ATM", position: { x: 111.156, y: -775.199, z: 31.439 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 158, type: 'atm', name: "ATM", position: { x: 114.388, y: -776.4, z: 31.418 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 159, type: 'atm', name: "ATM", position: { x: 112.929, y: -818.71, z: 31.386 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 160, type: 'atm', name: "ATM", position: { x: 119.9, y: -883.826, z: 31.191 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 161, type: 'atm', name: "ATM", position: { x: 146.7815, y: -1035.494, z: 29.344 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 162, type: 'atm', name: "ATM", position: { x: -846.304, y: -340.402, z: 38.687 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 163, type: 'atm', name: "ATM", position: { x: -1204.35, y: -324.391, z: 37.877 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 164, type: 'atm', name: "ATM", position: { x: -1216.27, y: -331.461, z: 37.773 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 165, type: 'atm', name: "ATM", position: { x: -56.1935, y: -1752.53, z: 29.452 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 166, type: 'atm', name: "ATM", position: { x: -261.692, y: -2012.64, z: 30.121 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 167, type: 'atm', name: "ATM", position: { x: -273.001, y: -2025.6, z: 30.197 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 168, type: 'atm', name: "ATM", position: { x: 314.187, y: -278.621, z: 54.17 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 169, type: 'atm', name: "ATM", position: { x: -351.534, y: -49.529, z: 49.042 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 170, type: 'atm', name: "ATM", position: { x: 24.589, y: -946.056, z: 29.357 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 171, type: 'atm', name: "ATM", position: { x: -1570.197, y: -546.651, z: 34.955 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 172, type: 'atm', name: "ATM", position: { x: -1415.909, y: -211.825, z: 46.5 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 173, type: 'atm', name: "ATM", position: { x: -1430.112, y: -211.014, z: 46.5 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 174, type: 'atm', name: "ATM", position: { x: 33.232, y: -1347.849, z: 29.497 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 175, type: 'atm', name: "ATM", position: { x: 126.8474, y: -1296.294, z: 29.269 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 176, type: 'atm', name: "ATM", position: { x: 287.645, y: -1282.646, z: 29.659 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 177, type: 'atm', name: "ATM", position: { x: 289.012, y: -1256.545, z: 29.44 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 178, type: 'atm', name: "ATM", position: { x: 296.457, y: -894.077, z: 29.23 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 179, type: 'atm', name: "ATM", position: { x: 295.77, y: -896.092, z: 29.219 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 180, type: 'atm', name: "ATM", position: { x: 1686.753, y: 4815.809, z: 42.008 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 181, type: 'atm', name: "ATM", position: { x: -302.408, y: -829.945, z: 32.417 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 182, type: 'atm', name: "ATM", position: { x: 5.134, y: -919.949, z: 29.557 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
    { id: 183, type: 'atm', name: "ATM SPITAL", position: { x: 315.108, y: -593.724, z: 43.284 }, blipSprite: 277, blipColor: 2, blipScale: 0.6 },
];
