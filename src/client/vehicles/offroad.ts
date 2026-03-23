// export enum MaterialHash {
//     none = -1,
//     unk = -1775485061,
//     concrete = 1187676648,
//     concrete_pothole = 359120722,
//     concrete_dusty = -1084640111,
//     tarmac = 282940568,
//     tarmac_painted = -1301352528,
//     tarmac_pothole = 1886546517,
//     rumble_strip = -250168275,
//     breeze_block = -954112554,
//     rock = -840216541,
//     rock_mossy = -124769592,
//     stone = 765206029,
//     cobblestone = 576169331,
//     brick = 1639053622,
//     marble = 1945073303,
//     paving_slab = 1907048430,
//     sandstone_solid = 592446772,
//     sandstone_brittle = 1913209870,
//     sand_loose = -1595148316,
//     sand_compact = 510490462,
//     sand_wet = 909950165,
//     sand_track = -1907520769,
//     sand_underwater = -1136057692,
//     sand_dry_deep = 509508168,
//     sand_wet_deep = 1288448767,
//     ice = -786060715,
//     ice_tarmac = -1931024423,
//     snow_loose = -1937569590,
//     snow_compact = -878560889,
//     snow_deep = 1619704960,
//     snow_tarmac = 1550304810,
//     gravel_small = 951832588,
//     gravel_large = 2128369009,
//     gravel_deep = -356706482,
//     gravel_train_track = 1925605558,
//     dirt_track = -1885547121,
//     mud_hard = -1942898710,
//     mud_pothole = 312396330,
//     mud_soft = 1635937914,
//     mud_underwater = -273490167,
//     mud_deep = 1109728704,
//     marsh = 223086562,
//     marsh_deep = 1584636462,
//     soil = -700658213,
//     clay_hard = 1144315879,
//     clay_soft = 560985072,
//     grass_long = -461750719,
//     grass = 1333033863,
//     grass_short = -1286696947,
//     hay = -1833527165,
//     bushes = 581794674,
//     twigs = -913351839,
//     leaves = -2041329971,
//     woodchips = -309121453,
//     tree_bark = -1915425863,
//     metal_solid_small = -1447280105,
//     metal_solid_medium = -365631240,
//     metal_solid_large = 752131025,
//     metal_hollow_small = 15972667,
//     metal_hollow_medium = 1849540536,
//     metal_hollow_large = -583213831,
//     metal_chainlink_small = 762193613,
//     metal_chainlink_large = 125958708,
//     metal_corrugated_iron = 834144982,
//     metal_grille = -426118011,
//     metal_railing = 2100727187,
//     metal_duct = 1761524221,
//     metal_garage_door = -231260695,
//     metal_manhole = -754997699,
//     wood_solid_small = -399872228,
//     wood_solid_medium = 555004797,
//     wood_solid_large = 815762359,
//     wood_solid_polished = 126470059,
//     wood_floor_dusty = -749452322,
//     wood_hollow_small = 1993976879,
//     wood_hollow_medium = -365476163,
//     wood_hollow_large = -925419289,
//     wood_chipboard = 1176309403,
//     wood_old_creaky = 722686013,
//     wood_high_density = -1742843392,
//     wood_lattice = 2011204130,
//     ceramic = -1186320715,
//     roof_tile = 1755188853,
//     roof_felt = -1417164731,
//     fibreglass = 1354180827,
//     tarpaulin = -642658848,
//     plastic = -2073312001,
//     plastic_hollow = 627123000,
//     plastic_high_density = -1625995479,
//     plastic_clear = -1859721013,
//     plastic_hollow_clear = 772722531,
//     plastic_high_density_clear = -1338473170,
//     fibreglass_hollow = -766055098,
//     rubber = -145735917,
//     rubber_hollow = -783934672,
//     linoleum = 289630530,
//     laminate = 1845676458,
//     carpet_solid = 669292054,
//     carpet_solid_dusty = 158576196,
//     carpet_floorboard = -1396484943,
//     cloth = 122789469,
//     plaster_solid = -574122433,
//     plaster_brittle = -251888898,
//     cardboard_sheet = 236511221,
//     cardboard_box = -1409054440,
//     paper = 474149820,
//     foam = 808719444,
//     feather_pillow = 1341866303,
//     polystyrene = -1756927331,
//     leather = -570470900,
//     tvscreen = 1429989756,
//     slatted_blinds = 673696729,
//     glass_shoot_through = 937503243,
//     glass_bulletproof = 244521486,
//     glass_opaque = 1500272081,
//     perspex = -1619794068,
//     car_metal = -93061983,
//     car_plastic = 2137197282,
//     car_softtop = -979647862,
//     car_softtop_clear = 2130571536,
//     car_glass_weak = 1247281098,
//     car_glass_medium = 602884284,
//     car_glass_strong = 1070994698,
//     car_glass_bulletproof = -1721915930,
//     car_glass_opaque = 513061559,
//     water = 435688960,
//     blood = 5236042,
//     oil = -634481305,
//     petrol = -1634184340,
//     fresh_meat = 868733839,
//     dried_meat = -1445160429,
//     emissive_glass = 1501078253,
//     emissive_plastic = 1059629996,
//     vfx_metal_electrified = -309134265,
//     vfx_metal_water_tower = 611561919,
//     vfx_metal_steam = -691277294,
//     vfx_metal_flame = 332778253,
//     phys_no_friction = 1666473731,
//     phys_golf_ball = -1693813558,
//     phys_tennis_ball = -256704763,
//     phys_caster = -235302683,
//     phys_caster_rusty = 2016463089,
//     phys_car_void = 1345867677,
//     phys_ped_capsule = -291631035,
//     phys_electric_fence = -1170043733,
//     phys_electric_metal = -2013761145,
//     phys_barbed_wire = -1543323456,
//     phys_pooltable_surface = 605776921,
//     phys_pooltable_cushion = 972939963,
//     phys_pooltable_ball = -748341562,
//     buttocks = 483400232,
//     thigh_left = -460535871,
//     shin_left = 652772852,
//     foot_left = 1926285543,
//     thigh_right = -236981255,
//     shin_right = -446036155,
//     foot_right = -1369136684,
//     spine0 = -1922286884,
//     spine1 = -1140112869,
//     spine2 = 1457572381,
//     spine3 = 32752644,
//     clavicle_left = -1469616465,
//     upper_arm_left = -510342358,
//     lower_arm_left = 1045062756,
//     hand_left = 113101985,
//     clavicle_right = -1557288998,
//     upper_arm_right = 1501153539,
//     lower_arm_right = 1777921590,
//     hand_right = 2000961972,
//     neck = 1718294164,
//     head = -735392753,
//     animal_default = 286224918,
//     car_engine = -1916939624,
//     puddle = 999829011,
//     concrete_pavement = 2015599386,
//     brick_pavement = -1147361576,
//     phys_dynamic_cover_bound = -2047468855,
//     vfx_wood_beer_barrel = 998201806,
//     wood_high_friction = -2140087047,
//     rock_noinst = 127813971,
//     bushes_noinst = 1441114862,
//     metal_solid_road_surface = -729112334,
//     stunt_ramp_surface = -2088174996,
// }

// // Vehicle Classes that should NOT have good off-road traction
// const RestrictedClasses = [
//     0,  // Compacts
//     1,  // Sedans
//     // 2 (SUVs) - Are typically capable off-roaders in GTA terms (e.g. Baller, Cavalcade), keeping Exempt for now unless specifically requested. User listed it but also said "vehicles that are not supposed to go offroad: ... 2 SUVs ...".
//     // I will Include 2 based on strict interpretation of "not supposed to go offroad: ... 2 SUVs"
//     2, // SUVs (Street)
//     3,  // Coupes
//     4,  // Muscle
//     5,  // Sports Classics
//     6,  // Sports
//     7,  // Super
//     22, // Open Wheels
// ];

// // Materials considered "Safe" / "Road"
// // Anything NOT in this list will trigger traction loss for restricted vehicles.
// const SafeMaterials = new Set<number>([
//     MaterialHash.concrete,
//     MaterialHash.concrete_pothole,
//     MaterialHash.concrete_dusty,
//     MaterialHash.tarmac,
//     MaterialHash.tarmac_painted,
//     MaterialHash.tarmac_pothole,
//     MaterialHash.rumble_strip,
//     MaterialHash.breeze_block,
//     MaterialHash.rock, // Rocks can be part of landscaping, usually safe for driving on temporarily? No, maybe unsafe? But usually "Rock" surface is solid.
//     MaterialHash.stone,
//     MaterialHash.cobblestone,
//     MaterialHash.brick,
//     MaterialHash.marble,
//     MaterialHash.paving_slab,
//     MaterialHash.sandstone_solid, // Rock
//     MaterialHash.metal_solid_road_surface,
//     MaterialHash.concrete_pavement,
//     MaterialHash.brick_pavement,
//     MaterialHash.metal_manhole,
//     MaterialHash.stunt_ramp_surface,
//     MaterialHash.metal_garage_door,
//     MaterialHash.metal_solid_small,
//     MaterialHash.metal_solid_medium,
//     MaterialHash.metal_solid_large,
//     MaterialHash.metal_hollow_small,
//     MaterialHash.metal_hollow_medium,
//     MaterialHash.metal_hollow_large,
//     MaterialHash.metal_chainlink_small,
//     MaterialHash.metal_chainlink_large, // Fences are usually collided with?
//     MaterialHash.metal_corrugated_iron,
//     MaterialHash.metal_grille,
//     MaterialHash.metal_railing,
//     MaterialHash.metal_duct,
//     MaterialHash.wood_solid_small,
//     MaterialHash.wood_solid_medium,
//     MaterialHash.wood_solid_large,
//     MaterialHash.wood_solid_polished,
//     MaterialHash.wood_floor_dusty,
//     MaterialHash.wood_hollow_small,
//     MaterialHash.wood_hollow_medium,
//     MaterialHash.wood_hollow_large,
//     MaterialHash.wood_chipboard,
//     MaterialHash.wood_old_creaky,
//     MaterialHash.wood_high_density,
//     MaterialHash.wood_lattice,
//     MaterialHash.ceramic,
//     MaterialHash.roof_tile,
//     MaterialHash.roof_felt,
//     MaterialHash.fibreglass,
//     MaterialHash.tarpaulin,
//     MaterialHash.plastic,
//     MaterialHash.plastic_hollow,
//     MaterialHash.plastic_high_density,
//     MaterialHash.plastic_clear,
//     MaterialHash.plastic_hollow_clear,
//     MaterialHash.plastic_high_density_clear,
//     MaterialHash.fibreglass_hollow,
//     MaterialHash.rubber,
//     MaterialHash.rubber_hollow,
//     MaterialHash.linoleum,
//     MaterialHash.laminate,
//     MaterialHash.carpet_solid,
//     MaterialHash.carpet_solid_dusty,
//     MaterialHash.carpet_floorboard,
//     MaterialHash.cloth,
//     MaterialHash.plaster_solid,
//     MaterialHash.plaster_brittle,
//     MaterialHash.cardboard_sheet,
//     MaterialHash.cardboard_box,
//     MaterialHash.paper,
//     MaterialHash.foam,
//     MaterialHash.feather_pillow,
//     MaterialHash.polystyrene,
//     MaterialHash.leather,
//     MaterialHash.tvscreen,
//     MaterialHash.slatted_blinds,
//     MaterialHash.glass_shoot_through,
//     MaterialHash.glass_bulletproof,
//     MaterialHash.glass_opaque,
//     MaterialHash.perspex,
//     MaterialHash.car_metal,
//     MaterialHash.car_plastic,
//     MaterialHash.car_softtop,
//     MaterialHash.car_softtop_clear,
//     MaterialHash.car_glass_weak,
//     MaterialHash.car_glass_medium,
//     MaterialHash.car_glass_strong,
//     MaterialHash.car_glass_bulletproof,
//     MaterialHash.car_glass_opaque,
//     MaterialHash.emissive_glass,
//     MaterialHash.emissive_plastic,
//     MaterialHash.vfx_metal_electrified,
//     MaterialHash.vfx_metal_water_tower,
//     MaterialHash.vfx_metal_steam,
//     MaterialHash.vfx_metal_flame,
//     MaterialHash.phys_no_friction,
//     MaterialHash.phys_golf_ball,
//     MaterialHash.phys_tennis_ball,
//     MaterialHash.phys_caster,
//     MaterialHash.phys_caster_rusty,
//     MaterialHash.phys_car_void,
//     MaterialHash.phys_ped_capsule,
//     MaterialHash.phys_electric_fence,
//     MaterialHash.phys_electric_metal,
//     MaterialHash.phys_barbed_wire,
//     MaterialHash.phys_pooltable_surface,
//     MaterialHash.phys_pooltable_cushion,
//     MaterialHash.phys_pooltable_ball,
//     // Add typically driven surfaces or surfaces that shouldn't affect handling like collisions
// ]);

// // Track state to avoid spamming setHandling and to restore originals accurately
// const vehicleStates = new Map<number, boolean>(); // vehicle.remoteId -> isModified
// const originalHandling = new Map<number, { driveForce: number, tractionLoss: number }>();

// setInterval(() => {
//     const player = mp.players.local;
//     const vehicle = player.vehicle;

//     if (!vehicle || vehicle.getPedInSeat(-1) !== player.handle) {
//         // Not driving
//         return;
//     }

//     const vehClass = vehicle.getClass();

//     // If vehicle class is allowed off-road, skip
//     if (!RestrictedClasses.includes(vehClass)) {
//         return;
//     }

//     // Check wheel type (0:Sport, 1:Muscle, 2:Lowrider, 3:SUV, 4:Offroad, 5:Tuner, 6:Bike, 7:HighEnd)
//     const wheelType = vehicle.getWheelType();

//     // Check material
//     const materialHash: number = (vehicle as any).getLastMaterialHitBy();
//     const pos = vehicle.position;
//     const onRoad = mp.game.pathfind.isPointOnRoad(pos.x, pos.y, pos.z, vehicle.handle);
//     const inAir = vehicle.isInAir();

//     // Skip logic updates while in the air to prevent flickering on bumps/jumps
//     if (inAir) return;

//     // Check if Safe
//     const isSafeSurface = SafeMaterials.has(materialHash) || onRoad;

//     // Only Offroad (Type 4) wheels provide grip
//     const hasGripWheels = wheelType === 4;
//     const isSafe = isSafeSurface || hasGripWheels;

//     const remoteId = vehicle.remoteId;
//     const isCurrentlyModified = vehicleStates.get(remoteId) || false;

//     if (!isSafe) {
//         // Unsafe surface + Non-Offroad wheels -> Reduce Traction & Power (STUCK)
//         if (!isCurrentlyModified) {
//             // Save original values before modifying them
//             originalHandling.set(remoteId, {
//                 driveForce: vehicle.getHandling('fInitialDriveForce') as number,
//                 tractionLoss: vehicle.getHandling('fTractionLossMult') as number
//             });
//         }

//         const TRACTION_LOSS_MULT = 3.5;
//         const STUCK_POWER_MULT = 0.08; // 92% reduction - feels very stuck

//         const original = originalHandling.get(remoteId);
//         if (original) {
//             vehicle.setHandling('fTractionLossMult', TRACTION_LOSS_MULT);
//             vehicle.setHandling('fInitialDriveForce', original.driveForce * STUCK_POWER_MULT);
//             vehicleStates.set(remoteId, true);
//         }
//     } else {
//         // Safe surface or Offroad wheels -> Restore original values
//         if (isCurrentlyModified) {
//             const original = originalHandling.get(remoteId);
//             if (original) {
//                 vehicle.setHandling('fTractionLossMult', original.tractionLoss);
//                 vehicle.setHandling('fInitialDriveForce', original.driveForce);
//             }
//             vehicleStates.set(remoteId, false);
//             originalHandling.delete(remoteId);
//         }
//     }

// }, 100);

// // Debug Render
// mp.events.add('render', () => {
//     const veh = mp.players.local.vehicle;
//     if (veh && RestrictedClasses.includes(veh.getClass())) {
//         const mat = (veh as any).getLastMaterialHitBy();
//         const pos = veh.position;
//         const onRoad = mp.game.pathfind.isPointOnRoad(pos.x, pos.y, pos.z, veh.handle);
//         const inAir = veh.isInAir();
//         const wheelType = veh.getWheelType();
//         const isModified = vehicleStates.get(veh.remoteId);

//         const wheelLabels: { [key: number]: string } = {
//             0: "Sport", 1: "Muscle", 2: "Lowrider", 3: "SUV", 4: "Offroad", 5: "Tuner", 6: "Bike", 7: "High End"
//         };

//         const statusText = inAir ? "~b~MID-AIR" : (isModified ? "~r~STUCK / SLIPPERY" : "~g~NORMAL GRIP");

//         mp.game.graphics.drawText(`Offroad Debug:\nMat: ${mat}\nOn Road: ${onRoad}\nWheel: ${wheelLabels[wheelType] || wheelType}\nStatus: ${statusText}`, [0.5, 0.85], {
//             font: 4,
//             color: [255, 255, 255, 255],
//             scale: [0.5, 0.5],
//             outline: true,
//             centre: true
//         });
//     }
// });
