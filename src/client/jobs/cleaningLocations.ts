interface Vector4 {
    x: number;
    y: number;
    z: number;
    heading: number;
}

interface CleaningLocation {
    name: string;
    brooming: Vector4[];
    windows: Vector4[];
}

export const Locations: CleaningLocation[] = [
    {
        name: "24/7 Store",
        brooming: [
            { x: 423.71, y: -799.95, z: 29.50, heading: 49.05 },
            { x: 423.50, y: -808.05, z: 29.49, heading: 122.65 },
            { x: 428.54, y: -803.26, z: 29.49, heading: -153.54 }
        ],
        windows: [
            { x: 419.21, y: -801.18, z: 29.49, heading: 87.55 },
            { x: 421.71, y: -812.06, z: 29.49, heading: -177.00 }
        ]
    },
    {
        name: "Burger Shot",
        brooming: [
            { x: -1187.69, y: -892.21, z: 13.89, heading: 166.53 },
            { x: -1194.27, y: -889.89, z: 13.89, heading: 64.31 },
            { x: -1185.53, y: -887.15, z: 13.89, heading: 145.15 },
            { x: -1187.25, y: -893.65, z: 13.89, heading: 160.33 },
            { x: -1201.61, y: -892.36, z: 13.89, heading: -62.69 }
        ],
        windows: [
            { x: -1200.85, y: -891.41, z: 13.89, heading: 31.87 },
            { x: -1199.72, y: -887.30, z: 13.89, heading: 37.43 },
            { x: -1182.57, y: -891.12, z: 13.89, heading: -151.93 },
            { x: -1178.22, y: -892.61, z: 13.89, heading: -59.47 },
            { x: -1189.39, y: -879.07, z: 13.84, heading: -142.37 }
        ]
    },
    {
        name: "IAA Headquarters",
        brooming: [
            { x: 125.01, y: -762.35, z: 45.75, heading: -123.15 },
            { x: 121.28, y: -757.30, z: 45.75, heading: 26.17 },
            { x: 114.00, y: -751.08, z: 45.75, heading: 1.91 },
            { x: 110.17, y: -744.96, z: 45.75, heading: 14.77 },
            { x: 110.49, y: -753.32, z: 45.75, heading: 171.90 },
            { x: 133.19, y: -766.60, z: 45.75, heading: -138.99 },
            { x: 141.90, y: -767.44, z: 45.75, heading: -27.46 }
        ],
        windows: [
            { x: 122.97, y: -764.60, z: 45.75, heading: 165.82 },
            { x: 120.27, y: -763.77, z: 45.75, heading: 154.66 },
            { x: 109.37, y: -759.57, z: 45.80, heading: 122.82 },
            { x: 106.54, y: -752.43, z: 45.76, heading: 105.29 }
        ]
    }

];
