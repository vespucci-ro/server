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

    const blend = player.getHeadBlend();
    let headBlend = [
        blend.shapes[0],
        blend.shapes[1],
        blend.shapes[2],
        blend.skins[0],
        blend.skins[1],
        blend.skins[2],
        blend.shapeMix,
        blend.skinMix,
        blend.thirdMix,
    ] as any;

    let faceFeatures = face_features.map((featureIndex) => {
        return player.getFaceFeature(featureIndex);
    });

    //0-12 - store overlays in a stable tuple format [style, opacity, color, secondColor]
    const normalizeOverlay = (overlay: any): [number, number, number, number] => {
        const toInt = (v: any, fallback: number) => {
            const n = parseInt(v);
            return isNaN(n) ? fallback : n;
        };
        const toFloat = (v: any, fallback: number) => {
            const n = parseFloat(v);
            return isNaN(n) ? fallback : n;
        };

        if (Array.isArray(overlay)) {
            return [
                toInt(overlay[0], 255),
                toFloat(overlay[1], 0),
                toInt(overlay[2], 0),
                toInt(overlay[3], 0),
            ];
        }

        if (overlay && typeof overlay === 'object') {
            const value = overlay.value ?? overlay.style ?? overlay.id ?? overlay.overlayValue;
            const opacity = overlay.opacity ?? overlay.alpha;
            const color = overlay.color ?? overlay.colour ?? overlay.colorType;
            const secondColor = overlay.secondColor ?? overlay.secondColour ?? color;

            return [
                toInt(value, 255),
                toFloat(opacity, 0),
                toInt(color, 0),
                toInt(secondColor, 0),
            ];
        }

        return [255, 0, 0, 0];
    };

    let headOverlays = Array.from({ length: 13 }, (_, i) => i).map((overlayId) => {
        const raw = player.getHeadOverlay(overlayId);
        return normalizeOverlay(raw);
    });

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
            if (!overlay) return;

            const toInt = (v: any, fallback: number) => {
                const n = parseInt(v);
                return isNaN(n) ? fallback : n;
            };
            const toFloat = (v: any, fallback: number) => {
                const n = parseFloat(v);
                return isNaN(n) ? fallback : n;
            };

            let style = 255;
            let opacity = 0;
            let color = 0;
            let secondColor = 0;

            if (Array.isArray(overlay)) {
                style = toInt(overlay[0], 255);
                opacity = toFloat(overlay[1], 0);
                color = toInt(overlay[2], 0);
                secondColor = toInt(overlay[3], color);
            } else if (typeof overlay === 'object') {
                style = toInt(overlay.value ?? overlay.style ?? overlay.id ?? overlay.overlayValue, 255);
                opacity = toFloat(overlay.opacity ?? overlay.alpha, 0);
                color = toInt(overlay.color ?? overlay.colour ?? overlay.colorType, 0);
                secondColor = toInt(overlay.secondColor ?? overlay.secondColour, color);
            }

            player.setHeadOverlay(index, [style, opacity, color, secondColor]);
        });
    }

    if (appearance.hairColor !== undefined && appearance.hairHighlightColor !== undefined) {
        player.setHairColor(parseInt(appearance.hairColor) || 0, parseInt(appearance.hairHighlightColor) || 0);
    }

    if (appearance.eyeColor !== undefined) {
        player.eyeColor = parseInt(appearance.eyeColor) || 0;
    }
}

const MALE_FREEMODE = 'mp_m_freemode_01';
const FEMALE_FREEMODE = 'mp_f_freemode_01';

const normalizeGender = (raw: any): 'male' | 'female' | null => {
    const value = String(raw || '').trim().toLowerCase();
    if (!value) return null;

    if (value === 'male' || value === 'm' || value === 'man' || value === 'masculin' || value === 'masculină') {
        return 'male';
    }
    if (value === 'female' || value === 'f' || value === 'woman' || value === 'feminin' || value === 'feminină') {
        return 'female';
    }

    return null;
};

const isFreemodeModelString = (model: any): model is string => {
    const normalized = String(model || '').trim().toLowerCase();
    return normalized === MALE_FREEMODE || normalized === FEMALE_FREEMODE;
};

const getCurrentFreemodeModelString = (player: PlayerMp): string | null => {
    const currentHash = Number(player.model);
    if (currentHash === mp.joaat(MALE_FREEMODE)) return MALE_FREEMODE;
    if (currentHash === mp.joaat(FEMALE_FREEMODE)) return FEMALE_FREEMODE;
    return null;
};

const resolveCharacterModel = (player: PlayerMp, character: any): string | null => {
    const normalizedGender = normalizeGender(character?.gender);
    if (normalizedGender === 'male') return MALE_FREEMODE;
    if (normalizedGender === 'female') return FEMALE_FREEMODE;

    const savedModel = String(character?.model || '').trim().toLowerCase();
    if (isFreemodeModelString(savedModel)) {
        return savedModel;
    }

    // Last fallback: keep current freemode model if already valid.
    return getCurrentFreemodeModelString(player);
};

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

mp.events.add('sv:createCharacter', async (player: PlayerMp, model: string, nume: string, prenume: string, varsta: number, inaltime: number, nationality: string, gender: string, characterJson: string = "{}") => {
    let playerData = await Core.GetPlayerData(player)

    let charData: any = null;
    try {
        charData = JSON.parse(characterJson || '{}');
    } catch (e) {
        console.error(`[CREATION] Could not parse characterJson on creation for ${player.name}:`, e);
        charData = null;
    }

    // Preserve what the player edited in creator before any model switch resets runtime face data.
    const preModelAppearance = getPlayerAppearance(player);
    const preModelHair = player.getClothes(2);

    const normalizedGender = normalizeGender(gender);
    const canonicalModel = normalizedGender === 'female'
        ? FEMALE_FREEMODE
        : normalizedGender === 'male'
            ? MALE_FREEMODE
            : (isFreemodeModelString(model) ? String(model).trim().toLowerCase() : getCurrentFreemodeModelString(player));

    playerData.character.name = nume
    playerData.character.surname = prenume
    playerData.character.age = varsta
    playerData.character.height = inaltime
    playerData.character.nationality = nationality
    playerData.character.gender = gender
    playerData.character.model = canonicalModel || MALE_FREEMODE

    if (canonicalModel) {
        const modelHash = mp.joaat(canonicalModel);
        if (player.model !== modelHash) {
            player.model = modelHash;
            setPlayerAppearance(player, preModelAppearance);
        }
    }

    const starterClothes = {
        components: DEFAULT_STARTER_CLOTHES.components.map((comp) => ({ ...comp })),
        props: DEFAULT_STARTER_CLOTHES.props.map((prop) => ({ ...prop }))
    };

    const starterHair = starterClothes.components.find((comp) => comp.componentId === 2);
    if (starterHair) {
        const toInt = (v: any, fallback: number) => {
            const n = parseInt(v);
            return isNaN(n) ? fallback : n;
        };

        const requestedHairStyle = toInt(charData?.hairStyle, -1);
        const preHairDrawable = toInt(preModelHair?.drawable, -1);
        const preHairTexture = toInt(preModelHair?.texture, 0);
        const preHairPalette = toInt(preModelHair?.palette, 0);

        starterHair.drawable = requestedHairStyle >= 0 ? requestedHairStyle : (preHairDrawable >= 0 ? preHairDrawable : starterHair.drawable);
        starterHair.texture = preHairTexture >= 0 ? preHairTexture : starterHair.texture;
        starterHair.palette = preHairPalette >= 0 ? preHairPalette : starterHair.palette;
    }

    // Apply default starter clothes
    starterClothes.components.forEach(comp => {
        player.setClothes(comp.componentId, comp.drawable, comp.texture, comp.palette);
    });
    starterClothes.props.forEach(prop => {
        player.setProp(prop.propId, prop.drawable, prop.texture);
    });

    // Get current appearance and save default starter clothes
    const currentAppearance = getPlayerAppearance(player);

    // OVERRIDE appearance with exact values from frontend payload when available.
    if (charData) {
        const toInt = (v: any, fallback: number) => {
            const n = parseInt(v);
            return isNaN(n) ? fallback : n;
        };
        const toFloat = (v: any, fallback: number) => {
            const n = parseFloat(v);
            return isNaN(n) ? fallback : n;
        };
        const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

        const father = toInt(charData.fatherId, 0);
        const mother = toInt(charData.motherId, 21);
        const similarityRaw = toFloat(charData.similarity, 25);
        const similarityNormalized = clamp(1 - similarityRaw / 50, 0, 1);
        currentAppearance.headBlend = [
            father,
            mother,
            0,
            father,
            mother,
            0,
            similarityNormalized,
            0,
            0
        ];

        if (Array.isArray(charData.features) && charData.features.length >= 20) {
            currentAppearance.faceFeatures = charData.features.slice(0, 20).map((val: any) => {
                const n = toFloat(val, 25);
                return clamp((n - 25) / 25, -1, 1);
            });

            if (charData.eyebrows) {
                if (charData.eyebrows.height !== undefined) currentAppearance.faceFeatures[6] = clamp((toFloat(charData.eyebrows.height, 25) - 25) / 25, -1, 1);
                if (charData.eyebrows.forward !== undefined) currentAppearance.faceFeatures[7] = clamp((toFloat(charData.eyebrows.forward, 25) - 25) / 25, -1, 1);
            }
        }

        if (charData.eyes && charData.eyes.colorId !== undefined) {
            currentAppearance.eyeColor = toInt(charData.eyes.colorId, currentAppearance.eyeColor ?? 0);
        }

        if (charData.hair) {
            if (charData.hair.primaryColorId !== undefined) {
                currentAppearance.hairColor = toInt(charData.hair.primaryColorId, currentAppearance.hairColor ?? 0);
            }

            if (charData.hair.secondaryColorId !== undefined) {
                currentAppearance.hairHighlightColor = toInt(charData.hair.secondaryColorId, currentAppearance.hairHighlightColor ?? 0);
            }

            const ensureOverlay = (idx: number) => {
                if (!Array.isArray(currentAppearance.headOverlays)) currentAppearance.headOverlays = Array.from({ length: 13 }, () => [255, 0, 0, 0]);
                if (!Array.isArray(currentAppearance.headOverlays[idx])) currentAppearance.headOverlays[idx] = [255, 0, 0, 0];
            };

            // Beard overlay (1)
            ensureOverlay(1);
            const beardStyle = toInt(charData.beardStyle, currentAppearance.headOverlays[1][0] ?? 255);
            const beardColor = toInt(charData.hair.facialColorId, currentAppearance.headOverlays[1][2] ?? 0);
            currentAppearance.headOverlays[1] = [beardStyle, 1.0, beardColor, beardColor];

            // Eyebrow overlay (2)
            ensureOverlay(2);
            const eyebrowStyle = toInt(charData.eyebrowStyle, currentAppearance.headOverlays[2][0] ?? 0);
            const eyebrowColor = toInt(charData.hair.secondaryColorId, currentAppearance.headOverlays[2][2] ?? 0);
            currentAppearance.headOverlays[2] = [eyebrowStyle, 1.0, eyebrowColor, eyebrowColor];
        }
    }

    setPlayerAppearance(player, currentAppearance);

    playerData.character.appearance = currentAppearance;
    playerData.character.clothes = starterClothes;

    // Log saved components for debugging
    console.log(`[CREATION] Saving character ${nume} ${prenume}:`);
    console.log(`[CREATION] Clothes components: ${JSON.stringify(starterClothes.components.slice(0, 3))}`);

    await Core.SavePlayer(player, playerData)
    await Core.SavePlayerToDatabase(player)

    // After creating character, place player at configured initial spawn.
    player.dimension = 0;
    player.position = new mp.Vector3(Config.InitialSpawn.x, Config.InitialSpawn.y, Config.InitialSpawn.z);
    player.setHeading(Config.InitialSpawn.heading);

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

        await Core.SavePlayer(player, playerData)
        await Core.SavePlayerToDatabase(player)

        // Reset dimension to 0
        player.dimension = 0;
        console.log(`[CREATION] Clothes saved and dimension reset.`);
    } catch (error) {
        console.error(`[CREATION] Error saving clothes:`, error);
    }
})

// === Mask Shop Feature Sync Overrides ===
mp.events.addProc('sv:getFaceFeatures', async (player: PlayerMp) => {
    try {
        const playerData = await Core.GetPlayerData(player);
        if (playerData?.character?.appearance?.faceFeatures) {
            return playerData.character.appearance.faceFeatures;
        }
        return Array(20).fill(0.0);
    } catch (e) {
        return Array(20).fill(0.0);
    }
});

mp.events.add('sv:saveMaskFeatures', async (player: PlayerMp, featuresJson: string) => {
    try {
        const charData = JSON.parse(featuresJson);
        const floatFeatures = charData.map((val: number) => (val - 25) / 25);
        
        const playerData = await Core.GetPlayerData(player);
        if (playerData && playerData.character) {
            if (!playerData.character.appearance) playerData.character.appearance = {};
            playerData.character.appearance.faceFeatures = floatFeatures;
            
            await Core.SavePlayer(player, playerData);
            await Core.SavePlayerToDatabase(player);
        }
    } catch (e) {
        console.error(`[MASKS] Failed to serialize mask UI face features for ${player.name}`);
    }
});
// ===================================

mp.events.add('creation:loadClothes', async (player: PlayerMp) => {
    let playerData = await Core.GetPlayerData(player);
    
    // Apply appearance and clothes from saved data
    if (playerData.character && playerData.character.appearance) {
        setPlayerAppearance(player, playerData.character.appearance);
    }
    if (playerData.character && playerData.character.clothes) {
        setPlayerClothes(player, playerData.character.clothes);
    }
    
    // Resolve model safely: never default unknown gender/model to female.
    if (playerData.character) {
        const resolvedModel = resolveCharacterModel(player, playerData.character);
        if (resolvedModel) {
            const modelHash = mp.joaat(resolvedModel);
            if (player.model !== modelHash) {
                player.model = modelHash;
                // Need to re-apply if model changes as features are lost
                if (playerData.character.appearance) setPlayerAppearance(player, playerData.character.appearance);
                if (playerData.character.clothes) setPlayerClothes(player, playerData.character.clothes);
            }

            // Self-heal stored model to a canonical value for future loads.
            if (String(playerData.character.model || '').trim().toLowerCase() !== resolvedModel) {
                playerData.character.model = resolvedModel;
                await Core.SavePlayer(player, playerData);
            }
        }
    }

    // Apply tattoos again just in case
    setPlayerTattoos(player);
});

mp.events.add('Core:SetClothes', async (player: PlayerMp) => {
    let playerData = await Core.GetPlayerData(player)

    // Set model only from validated/normalized data.
    if (playerData.character) {
        const resolvedModel = resolveCharacterModel(player, playerData.character);
        if (resolvedModel) {
            const modelHash = mp.joaat(resolvedModel);
            if (player.model !== modelHash) {
                player.model = modelHash;
            }

            // Self-heal stored model to avoid future ambiguity.
            if (String(playerData.character.model || '').trim().toLowerCase() !== resolvedModel) {
                playerData.character.model = resolvedModel;
                await Core.SavePlayer(player, playerData);
            }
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
