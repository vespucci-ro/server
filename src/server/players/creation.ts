import { Core } from "@/core";
import { setPlayerTattoos } from "../shops/tattoo";

// Default starter clothes for new characters
const DEFAULT_STARTER_CLOTHES = {
    components: [
        { componentId: 1, drawable: 0, texture: 0, palette: 0 },
        { componentId: 2, drawable: 151, texture: 0, palette: 0 },
        { componentId: 3, drawable: 12, texture: 0, palette: 0 },
        { componentId: 4, drawable: 233, texture: 0, palette: 0 },
        { componentId: 5, drawable: 45, texture: 0, palette: 0 },
        { componentId: 6, drawable: 170, texture: 0, palette: 0 },
        { componentId: 7, drawable: 0, texture: 0, palette: 0 },
        { componentId: 8, drawable: 15, texture: 0, palette: 0 },
        { componentId: 9, drawable: 0, texture: 0, palette: 0 },
        { componentId: 10, drawable: 0, texture: 0, palette: 2 },
        { componentId: 11, drawable: 626, texture: 0, palette: 0 }
    ],
    props: [
        { propId: 0, drawable: -1, texture: 0 },
        { propId: 1, drawable: -1, texture: 0 },
        { propId: 2, drawable: -1, texture: 0 },
        { propId: 6, drawable: -1, texture: 0 },
        { propId: 7, drawable: -1, texture: 0 }
    ]
};

mp.events.add(
    "sv:updateCharacterAppearance",
    (player: PlayerMp, father: any, mother: any, similarity: any) => {
        father = parseInt(father);
        mother = parseInt(mother);
        similarity = parseFloat(similarity);

        player.setHeadBlend(father, mother, 0, father, mother, 0, similarity, 0, 0);
    }
);

mp.events.add(
    "sv:updateFeature",
    (player: PlayerMp, featureIndex: any, value: any) => {
        featureIndex = parseInt(featureIndex);
        value = parseFloat(value);
        player.setFaceFeature(featureIndex, value);
    }
);

mp.events.add(
    "sv:updateHairColor",
    (player: PlayerMp, hairColor: any, hairHighlightColor: any) => {
        hairColor = parseInt(hairColor);
        hairHighlightColor = parseInt(hairHighlightColor);
        player.setHairColor(hairColor, hairHighlightColor);
    }
);

mp.events.add("sv:updateEyeColor", (player: PlayerMp, color: any) => {
    color = parseInt(color);
    player.eyeColor = color;
});

mp.events.add(
    "sv:updateColor",
    (player: PlayerMp, overlayId: any, color: any) => {
        overlayId = parseInt(overlayId);
        color = parseInt(color);
        player.setHeadOverlay(overlayId, [
            player.getHeadOverlay(overlayId)[0],
            player.getHeadOverlay(overlayId)[1],
            color,
            color,
        ]);
    }
);

mp.events.add(
    "sv:updateAppearance",
    (
        player: PlayerMp,
        overlayId: any,
        style: any,
        opacity: any,
        variation: any
    ) => {
        overlayId = parseInt(overlayId);
        style = parseInt(style);
        opacity = parseFloat(opacity);
        variation = parseInt(variation);

        if (isNaN(style)) style = 255;
        if (isNaN(opacity)) opacity = 1.0;
        if (isNaN(variation)) variation = 0;

        player.setHeadOverlay(overlayId, [
            style,
            opacity,
            variation,
            variation,
        ]);
    }
);

export function getPlayerClothes(player: PlayerMp) {
    let component_ids = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    let prop_ids = [0, 1, 2, 6, 7];

    let components = component_ids.map((componentId) => {
        let drawable = player.getClothes(componentId).drawable;
        let texture = player.getClothes(componentId).texture;
        let palette = player.getClothes(componentId).palette;

        // Filter invalid values - convert to 0
        if (drawable === 65535 || drawable === 255 || drawable === -1) {
            drawable = 0;
        }
        if (texture === 65535 || texture === 255 || texture === -1) {
            texture = 0;
        }
        if (palette === 65535 || palette === 255 || palette === -1) {
            palette = 0;
        }

        return {
            componentId: componentId,
            drawable: drawable,
            texture: texture,
            palette: palette,
        };
    });

    let props = prop_ids.map((propId) => {
        let drawable = player.getProp(propId).drawable;
        let texture = player.getProp(propId).texture;

        // For props, 65535/255 means "not wearing" - keep as -1
        if (drawable === 65535 || drawable === 255) {
            drawable = -1;
        }
        if (texture === 65535 || texture === 255) {
            texture = 0;
        }

        return {
            propId: propId,
            drawable: drawable,
            texture: texture,
        };
    });

    return {
        components,
        props,
    };
}

export function getPlayerAppearance(player: PlayerMp) {
    //0-19
    let face_features = [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
    ];

    let headBlend = [
        player.getHeadBlend().shapes[0],
        player.getHeadBlend().shapes[1],
        player.getHeadBlend().shapes[2],
        player.getHeadBlend().skins[0],
        player.getHeadBlend().skins[1],
        player.getHeadBlend().skins[2],
        player.getHeadBlend().shapeMix,
        player.getHeadBlend().skinMix,
        player.getHeadBlend().thirdMix,
    ] as any;

    let faceFeatures = face_features.map((featureIndex) => {
        return player.getFaceFeature(featureIndex);
    });

    //0-12
    let headOverlays = Array.from({ length: 13 }, (_, i) => i).map(
        (overlayId) => {
            return player.getHeadOverlay(overlayId);
        }
    );

    let hairColor = player.hairColor;
    let hairHighlightColor = player.hairHighlightColor;
    let eyeColor = player.eyeColor;

    return {
        headBlend,
        faceFeatures,
        headOverlays,
        hairColor,
        hairHighlightColor,
        eyeColor,
    };
}

function setPlayerClothes(player: PlayerMp, clothes: any) {
    if (!clothes) return;

    if (clothes.components) {
        clothes.components.forEach((component: any) => {
            let componentId = parseInt(component.componentId) || 0;
            let drawable = parseInt(component.drawable) || 0;
            let texture = parseInt(component.texture) || 0;
            let palette = parseInt(component.palette) || 0;

            // Skip invalid values
            if (drawable === 65535 || drawable === 255 || drawable === -1) {
                drawable = 0;
            }
            if (texture === 65535 || texture === 255 || texture === -1) {
                texture = 0;
            }
            if (palette === 65535 || palette === 255 || palette === -1) {
                palette = 0;
            }

            player.setClothes(componentId, drawable, texture, palette);
        });
    }

    if (clothes.props) {
        clothes.props.forEach((prop: any) => {
            let propId = parseInt(prop.propId) || 0;
            let drawable = parseInt(prop.drawable) || -1;
            let texture = parseInt(prop.texture) || 0;

            // For props, 65535/255 means "not wearing" - use 255 to clear
            if (drawable === 65535 || drawable === 255 || drawable === -1) {
                drawable = 255;
            }
            if (texture === 65535 || texture === 255 || texture === -1) {
                texture = 0;
            }

            player.setProp(propId, drawable, texture);
        });
    }
}

function setPlayerAppearance(player: PlayerMp, appearance: any) {
    if (!appearance) return;

    if (appearance.headBlend && appearance.headBlend.length >= 9) {
        const hb = appearance.headBlend;
        // Use explicit NaN checks — do NOT use || which treats 0 as falsy
        const parseIntSafe = (v: any, fallback: number) => {
            const n = parseInt(v);
            return isNaN(n) ? fallback : n;
        };
        const parseFloatSafe = (v: any, fallback: number) => {
            const n = parseFloat(v);
            return isNaN(n) ? fallback : n;
        };

        player.setHeadBlend(
            parseIntSafe(hb[0], 0),   // father shape
            parseIntSafe(hb[1], 0),   // mother shape
            parseIntSafe(hb[2], 0),   // third shape
            parseIntSafe(hb[3], 0),   // father skin
            parseIntSafe(hb[4], 0),   // mother skin
            parseIntSafe(hb[5], 0),   // third skin
            parseFloatSafe(hb[6], 0.5), // shapeMix (0=father, 1=mother)
            parseFloatSafe(hb[7], 0.5), // skinMix
            parseFloatSafe(hb[8], 0.0)  // thirdMix
        );
    }

    if (appearance.faceFeatures) {
        appearance.faceFeatures.forEach((value: any, index: number) => {
            let v: number;
            if (typeof value === 'string') {
                v = parseFloat(value);
            } else if (typeof value === 'number') {
                v = value;
            } else {
                v = 0.0;
            }
            if (isNaN(v)) v = 0.0;
            player.setFaceFeature(index, v);
        });
    }

    if (appearance.headOverlays) {
        appearance.headOverlays.forEach((overlay: any, index: number) => {
            if (overlay) {
                player.setHeadOverlay(index, overlay);
            }
        });
    }

    if (appearance.hairColor !== undefined && appearance.hairHighlightColor !== undefined) {
        player.setHairColor(parseInt(appearance.hairColor) || 0, parseInt(appearance.hairHighlightColor) || 0);
    }

    if (appearance.eyeColor !== undefined) {
        player.eyeColor = parseInt(appearance.eyeColor) || 0;
    }
}

mp.events.add(
    "sv:updateComponent",
    (
        player: PlayerMp,
        componentId: any,
        drawable: any,
        texture: any,
        palette: any
    ) => {
        componentId = parseInt(componentId);
        drawable = parseInt(drawable);
        texture = parseInt(texture);
        palette = parseInt(palette) || 0; // Default to 0 if not provided

        // Log what we're setting
        console.log(`[sv:updateComponent] Setting component ${componentId}: drawable=${drawable}, texture=${texture}, palette=${palette}`);

        player.setClothes(componentId, drawable, texture, palette);

        // Verify what was actually set
        const verify = player.getClothes(componentId);
        console.log(`[sv:updateComponent] Verified component ${componentId}:`, JSON.stringify(verify));
    }
);

mp.events.add(
    "sv:updateProp",
    (player: PlayerMp, propId: any, drawable: any, texture: any) => {
        player.setProp(parseInt(propId), parseInt(drawable), parseInt(texture));
    }
);

mp.events.add('sv:createCharacter', async (player: PlayerMp, model: string, nume: string, prenume: string, varsta: number, inaltime: number, nationality: string, gender: string) => {
    let playerData = await Core.GetPlayerData(player)

    playerData.character.name = nume
    playerData.character.surname = prenume
    playerData.character.age = varsta
    playerData.character.height = inaltime
    playerData.character.nationality = nationality
    playerData.character.gender = gender
    playerData.character.model = model

    // Apply default starter clothes
    DEFAULT_STARTER_CLOTHES.components.forEach(comp => {
        player.setClothes(comp.componentId, comp.drawable, comp.texture, comp.palette);
    });
    DEFAULT_STARTER_CLOTHES.props.forEach(prop => {
        player.setProp(prop.propId, prop.drawable, prop.texture);
    });

    // Get current appearance and save default starter clothes
    const currentAppearance = getPlayerAppearance(player);
    playerData.character.appearance = currentAppearance;
    playerData.character.clothes = DEFAULT_STARTER_CLOTHES;

    // Log saved components for debugging
    console.log(`[CREATION] Saving character ${nume} ${prenume}:`);
    console.log(`[CREATION] Clothes components: ${JSON.stringify(DEFAULT_STARTER_CLOTHES.components.slice(0, 3))}`);

    // Set initial spawn position
    playerData.position = {
        x: Config.InitialSpawn.x,
        y: Config.InitialSpawn.y,
        z: Config.InitialSpawn.z,
        heading: Config.InitialSpawn.heading
    };

    await Core.SavePlayer(player, playerData)
    await Core.SavePlayerToDatabase(player)

    // Teleport
    player.position = new mp.Vector3(Config.InitialSpawn.x, Config.InitialSpawn.y, Config.InitialSpawn.z);
    player.heading = Config.InitialSpawn.heading;

    console.log(`[CREATION] Character and clothes saved for ${player.name}`);
    setTimeout(async () => {
        await InventoryManager.addItem(player, 'id_card', 1)
    }, 5000);
})

//TODO: Dupa ce isi creeaza caracteru la eventu asta de mai sus, tre sa fac clothingu(sa-l iau din vespucci old sa-l pun in asta(VUE, tot))

import { Config } from "../../shared/config";
import { InventoryManager } from "@/inventory";

// ... existing code ...

//creation:saveClothes
mp.events.add('creation:saveClothes', async (player: PlayerMp) => {
    console.log(`[CREATION] Saving clothes for ${player.name}...`);
    try {
        let playerData = await Core.GetPlayerData(player)
        playerData.character.clothes = getPlayerClothes(player)
        playerData.character.appearance = getPlayerAppearance(player)

        // Set initial position
        playerData.position = {
            x: Config.InitialSpawn.x,
            y: Config.InitialSpawn.y,
            z: Config.InitialSpawn.z,
            heading: Config.InitialSpawn.heading
        };

        await Core.SavePlayer(player, playerData)
        await Core.SavePlayerToDatabase(player)

        // Reset dimension to 0
        player.dimension = 0;

        // Teleport player
        player.position = new mp.Vector3(Config.InitialSpawn.x, Config.InitialSpawn.y, Config.InitialSpawn.z);
        player.heading = Config.InitialSpawn.heading;
        console.log(`[CREATION] Clothes saved, dimension reset, and player teleported.`);
    } catch (error) {
        console.error(`[CREATION] Error saving clothes:`, error);
    }
})

mp.events.add('Core:SetClothes', async (player: PlayerMp) => {
    let playerData = await Core.GetPlayerData(player)

    // Set the player model based on saved character data
    if (playerData.character && playerData.character.model) {
        const targetModel = mp.joaat(playerData.character.model);
        if (player.model !== targetModel) {
            player.model = targetModel;
        }
    } else if (playerData.character && playerData.character.gender) {
        // Fallback to gender if model is not set
        const model = playerData.character.gender === 'male' ? 'mp_m_freemode_01' : 'mp_f_freemode_01';
        const modelHash = mp.joaat(model);
        if (player.model !== modelHash) {
            player.model = modelHash;
        }
    }

    // Apply appearance and clothes
    if (playerData.character && playerData.character.appearance) {
        setPlayerAppearance(player, playerData.character.appearance);
    }
    if (playerData.character && playerData.character.clothes) {
        setPlayerClothes(player, playerData.character.clothes);
    }

    // Apply tattoos on spawn
    setPlayerTattoos(player);
})
