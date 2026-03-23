const { Client } = require('pg');

const GARAGES = [
            { id: 0, position: { x: -793.81, y: -1492.47, z: 1.60 }, type: 1, boat: 1 },
            { id: 1, position: { x: -953.46, y: -1394.22, z: 1.60 }, type: 1, boat: 1 },
            { id: 2, position: { x: -870.16, y: -1476.24, z: 1.63 }, type: 1, boat: 1 },
            { id: 3, position: { x: 450.93, y: -975.47, z: 25.70 }, type: 1, boat: 0 },
            { id: 4, position: { x: -45.67, y: -1078.72, z: 26.68 }, type: 1, boat: 0 },
            { id: 5, position: { x: 360.73, y: -951.27, z: 29.41 }, type: 1, boat: 0 },
            { id: 6, position: { x: 135.02, y: -1051.79, z: 29.16 }, type: 1, boat: 0 },
            { id: 7, position: { x: -795.82, y: 304.73, z: 85.70 }, type: 1, boat: 0 },
            { id: 8, position: { x: -30.98, y: 6414.20, z: 31.44 }, type: 1, boat: 0 },
            { id: 9, position: { x: 1834.79, y: 2542.08, z: 45.87 }, type: 1, boat: 0 },
            { id: 10, position: { x: 1752.04, y: 3325.83, z: 41.14 }, type: 1, boat: 0 },
            { id: 11, position: { x: 283.86, y: -1929.63, z: 25.76 }, type: 1, boat: 0 },
            { id: 12, position: { x: -123.69, y: -2538.24, z: 6.00 }, type: 1, boat: 0 },
            { id: 13, position: { x: -1201.93, y: -1488.09, z: 4.37 }, type: 1, boat: 0 },
            { id: 14, position: { x: 490.27, y: -1345.79, z: 29.24 }, type: 1, boat: 0 },
            { id: 15, position: { x: 458.44, y: -1091.78, z: 29.20 }, type: 1, boat: 0 },
            { id: 16, position: { x: -275.84, y: -997.69, z: 25.27 }, type: 1, boat: 0 },
            { id: 17, position: { x: -539.80, y: -908.65, z: 23.86 }, type: 1, boat: 0 },
            { id: 18, position: { x: 971.91, y: -139.42, z: 74.31 }, type: 1, boat: 0 },
            { id: 19, position: { x: 701.94, y: 241.34, z: 92.86 }, type: 1, boat: 0 },
            { id: 20, position: { x: 77.88, y: 89.38, z: 78.69 }, type: 1, boat: 0 },
            { id: 21, position: { x: -1141.05, y: -852.99, z: 13.78 }, type: 1, boat: 0 },
            { id: 22, position: { x: -322.60, y: -1516.64, z: 27.55 }, type: 1, boat: 0 },
            { id: 23, position: { x: -681.90, y: -1428.65, z: 5.00 }, type: 1, boat: 0 },
            { id: 24, position: { x: 1485.87, y: -1923.42, z: 71.21 }, type: 1, boat: 0 },
            { id: 25, position: { x: -3037.26, y: 104.54, z: 11.58 }, type: 1, boat: 0 },
            { id: 26, position: { x: 329.37, y: -541.50, z: 28.74 }, type: 1, boat: 0 },
            { id: 27, position: { x: -1605.66, y: -866.22, z: 10.01 }, type: 1, boat: 0 },
            { id: 28, position: { x: 392.37, y: -650.17, z: 28.50 }, type: 1, boat: 0 },
            { id: 29, position: { x: 19.58, y: 3680.23, z: 39.76 }, type: 1, boat: 0 },
            { id: 30, position: { x: 1808.06, y: 4589.42, z: 36.82 }, type: 1, boat: 0 },
            { id: 31, position: { x: 2553.04, y: 4673.06, z: 33.94 }, type: 1, boat: 0 },
            { id: 32, position: { x: 2702.38, y: 3453.47, z: 55.71 }, type: 1, boat: 0 },
            { id: 33, position: { x: 617.92, y: 2724.22, z: 41.85 }, type: 1, boat: 0 },
            { id: 34, position: { x: 934.30, y: -1.64, z: 78.76 }, type: 1, boat: 0 },
            { id: 35, position: { x: 4930.47, y: -5174.62, z: 2.46 }, type: 1, boat: 1 },
            { id: 36, position: { x: -393.05, y: -119.03, z: 38.56 }, type: 1, boat: 0 },
            { id: 37, position: { x: 165.29, y: -3048.65, z: 5.90 }, type: 1, boat: 0 },
            { id: 38, position: { x: 821.83, y: -2119.19, z: 29.33 }, type: 1, boat: 0 },
            { id: 39, position: { x: -188.64, y: -1289.59, z: 31.30 }, type: 1, boat: 0 },
            { id: 40, position: { x: -3423.80, y: 952.98, z: 8.35 }, type: 1, boat: 1 },
            { id: 41, position: { x: 700.63, y: -1107.24, z: 22.47 }, type: 1, boat: 0 },
            { id: 42, position: { x: 544.69, y: -136.18, z: 59.35 }, type: 1, boat: 0 }
];

async function insert() {
    const client = new Client({
        user: 'vespucci',
        host: 'localhost',
        database: 'vespucci',
        password: 'Raisen150gti',
        port: 5432,
    });
    await client.connect();
    
    const checkTable = await client.query(`
        SELECT EXISTS (
            SELECT FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = 'garages'
        );
    `);
    
    if (!checkTable.rows[0].exists) {
        console.log("Table garages does not exist. Creating it now...");
        await client.query(`
            CREATE TABLE IF NOT EXISTS garages (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                type VARCHAR(255) NOT NULL DEFAULT 'car',
                position JSONB NOT NULL,
                "blipSprite" INTEGER NOT NULL DEFAULT 357,
                "blipColor" INTEGER NOT NULL DEFAULT 0,
                "blipScale" REAL NOT NULL DEFAULT 1.0
            );
        `);
    }

    for (const g of GARAGES) {
        // The prompt specifically says "type vehicle(for normal vehicles)".
        // Assuming "car" covers normal vehicles, but the user says "type vehicle(for normal vehicles)".
        // Wait, the `type` column in the DB validates against: [['car', 'boat', 'plane', 'truck', 'motorcycle', 'trailers']]
        // I will use "car".
        
        let dbType = 'car';
        if (g.boat === 1) {
            dbType = 'boat';
        }
        
        await client.query(`
            INSERT INTO garages (name, type, position, "blipSprite", "blipColor", "blipScale")
            VALUES ($1, $2, $3, $4, $5, $6)
        `, ['Garaj Civil', dbType, JSON.stringify(g.position), 357, 3, 0.8]);
    }
    console.log("Inserted " + GARAGES.length + " garages.");
    await client.end();
}

insert().catch(console.error);
