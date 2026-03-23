import { playAnim } from "@/miscs/animation";
import { PlayerData } from "./data";

mp.events.add('Core:PlayerReady', () => {
    mp.events.callRemote('Core:SetClothes')
    setTimeout(() => {
        mp.console.logInfo(`Restoring armor clothing if needed...`);
        if (PlayerData.armor > 0) {
            mp.console.logInfo(`Player has armor (${PlayerData.armor}), applying vest clothing...`);
            mp.events.callRemote('sv:updateComponent', 9, 6, 0);
        }
    }, 3000);
})

// --- Clothing Toggle Logic ---

export const UndressValues = {
    ['mp_f_freemode_01']: {
        0: { value: 0 },
        1: { value: -1, emote: { Dict: "mp_masks@standard_car@ds@", Anim: "put_on_mask", Move: 51, Dur: 800 } },
        2: { value: 0, emote: { Dict: "clothingtie", Anim: "check_out_a", Move: 51, Dur: 2000 } },
        3: { value: 15, emote: { Dict: "nmt_3_rcm-10", Anim: "cs_nigel_dual-10", Move: 51, Dur: 1200 } },
        4: { value: 14, emote: { Dict: "clothingshoes", Anim: "try_shoes_positive_a", Move: 51, Dur: 2000 } },
        5: { value: 0, emote: { Dict: "anim@heists@ornate_bank@grab_cash", Anim: "intro", Move: 51, Dur: 1600 } },
        6: { value: 34, emote: { Dict: "random@domestic", Anim: "pickup_low", Move: 0, Dur: 1200 } },
        7: { value: 0, emote: { Dict: "clothingtie", Anim: "try_tie_positive_a", Move: 51, Dur: 2100 } },
        8: { value: 15, emote: { Dict: "clothingtie", Anim: "try_tie_negative_a", Move: 51, Dur: 1200 } },
        9: { value: 0, emote: { Dict: "clothingtie", Anim: "try_tie_negative_a", Move: 51, Dur: 1200 } },
        10: { value: 0, emote: { Dict: "clothingtie", Anim: "try_tie_negative_a", Move: 51, Dur: 1200 } },
        11: { value: 15, emote: { Dict: "missmic4", Anim: "michael_tux_fidget", Move: 51, Dur: 1500 } },
    },
    ['mp_m_freemode_01']: {
        0: { value: 0 },
        1: { value: -1, emote: { Dict: "mp_masks@standard_car@ds@", Anim: "put_on_mask", Move: 51, Dur: 800 } },
        2: { value: 0, emote: { Dict: "clothingtie", Anim: "check_out_a", Move: 51, Dur: 2000 } },
        3: { value: 15, emote: { Dict: "nmt_3_rcm-10", Anim: "cs_nigel_dual-10", Move: 51, Dur: 1200 } },
        4: { value: 14, emote: { Dict: "clothingshoes", Anim: "try_shoes_positive_a", Move: 51, Dur: 2000 } },
        5: { value: 0, emote: { Dict: "anim@heists@ornate_bank@grab_cash", Anim: "intro", Move: 51, Dur: 1600 } },
        6: { value: 34, emote: { Dict: "random@domestic", Anim: "pickup_low", Move: 0, Dur: 1200 } },
        7: { value: 0, emote: { Dict: "clothingtie", Anim: "try_tie_positive_a", Move: 51, Dur: 2100 } },
        8: { value: 15, emote: { Dict: "clothingtie", Anim: "try_tie_negative_a", Move: 51, Dur: 1200 } },
        9: { value: 0, emote: { Dict: "clothingtie", Anim: "try_tie_negative_a", Move: 51, Dur: 1200 } },
        10: { value: 0, emote: { Dict: "clothingtie", Anim: "try_tie_negative_a", Move: 51, Dur: 1200 } },
        11: { value: 15, emote: { Dict: "missmic4", Anim: "michael_tux_fidget", Move: 51, Dur: 1500 } },
    }
} as any;

export const UndressPropValues = {
    ['mp_f_freemode_01']: {
        0: {
            value: -1, emote: {
                On: { Dict: "mp_masks@standard_car@ds@", Anim: "put_on_mask", Move: 51, Dur: 600 },
                Off: { Dict: "missheist_agency2ahelmet", Anim: "take_off_helmet_stand", Move: 51, Dur: 1200 }
            }
        },
        1: {
            value: -1, emote: {
                On: { Dict: "clothingspecs", Anim: "take_off", Move: 51, Dur: 1400 },
                Off: { Dict: "clothingspecs", Anim: "take_off", Move: 51, Dur: 1400 }
            }
        },
        2: {
            value: -1, emote: {
                On: { Dict: "mp_cp_stolen_tut", Anim: "b_think", Move: 51, Dur: 900 },
                Off: { Dict: "mp_cp_stolen_tut", Anim: "b_think", Move: 51, Dur: 900 }
            }
        },
        3: { value: -1 },
        4: { value: -1 },
        5: { value: -1 },
        6: {
            value: -1, emote: {
                On: { Dict: "nmt_3_rcm-10", Anim: "cs_nigel_dual-10", Move: 51, Dur: 1200 },
                Off: { Dict: "nmt_3_rcm-10", Anim: "cs_nigel_dual-10", Move: 51, Dur: 1200 }
            }
        },
        7: {
            value: -1, emote: {
                On: { Dict: "nmt_3_rcm-10", Anim: "cs_nigel_dual-10", Move: 51, Dur: 1200 },
                Off: { Dict: "nmt_3_rcm-10", Anim: "cs_nigel_dual-10", Move: 51, Dur: 1200 }
            }
        },
    },

    ['mp_m_freemode_01']: {
        0: {
            value: -1, emote: {
                On: { Dict: "mp_masks@standard_car@ds@", Anim: "put_on_mask", Move: 51, Dur: 600 },
                Off: { Dict: "missheist_agency2ahelmet", Anim: "take_off_helmet_stand", Move: 51, Dur: 1200 }
            }
        },
        1: {
            value: -1, emote: {
                On: { Dict: "clothingspecs", Anim: "take_off", Move: 51, Dur: 1400 },
                Off: { Dict: "clothingspecs", Anim: "take_off", Move: 51, Dur: 1400 }
            }
        },
        2: {
            value: -1, emote: {
                On: { Dict: "mp_cp_stolen_tut", Anim: "b_think", Move: 51, Dur: 900 },
                Off: { Dict: "mp_cp_stolen_tut", Anim: "b_think", Move: 51, Dur: 900 }
            }
        },
        3: { value: -1 },
        4: { value: -1 },
        5: { value: -1 },
        6: {
            value: -1, emote: {
                On: { Dict: "nmt_3_rcm-10", Anim: "cs_nigel_dual-10", Move: 51, Dur: 1200 },
                Off: { Dict: "nmt_3_rcm-10", Anim: "cs_nigel_dual-10", Move: 51, Dur: 1200 }
            }
        },
        7: {
            value: -1, emote: {
                On: { Dict: "nmt_3_rcm-10", Anim: "cs_nigel_dual-10", Move: 51, Dur: 1200 },
                Off: { Dict: "nmt_3_rcm-10", Anim: "cs_nigel_dual-10", Move: 51, Dur: 1200 }
            }
        },
    }
} as any;

// key: "type-id" (e.g. "component-11" or "prop-0") -> { drawable, texture }
const savedClothes = new Map<string, { drawable: number, texture: number, palette?: number }>();

function getUndressedData(type: 'component' | 'prop', id: number) {
    const isMale = mp.players.local.model === mp.game.joaat('mp_m_freemode_01');
    const modelKey = isMale ? 'mp_m_freemode_01' : 'mp_f_freemode_01';

    if (type === 'component') {
        return UndressValues[modelKey]?.[id] || { value: 0 };
    } else {
        return UndressPropValues[modelKey]?.[id] || { value: -1 };
    }
}

mp.events.add('Clothing:ToggleSlot', (type: 'component' | 'prop', id: number) => {
    const player = mp.players.local;
    const key = `${type}-${id}`;
    const undressData = getUndressedData(type, id);

    if (savedClothes.has(key)) {
        // --- RESTORE ---
        const saved = savedClothes.get(key)!;
        savedClothes.delete(key);

        if (type === 'component') {
            mp.events.callRemote("sv:updateComponent", id, saved.drawable, saved.texture);

            // Special handling: Restoring Tops (11) should restore Torso (3) if it was saved
            if (id === 11) {
                const torsoKey = 'component-3';
                if (savedClothes.has(torsoKey)) {
                    const savedTorso = savedClothes.get(torsoKey)!;
                    savedClothes.delete(torsoKey);
                    mp.events.callRemote("sv:updateComponent", 3, savedTorso.drawable, savedTorso.texture);
                }
            }

            // Play Animation logic
            if (undressData.emote) {
                const e = undressData.emote;

                if (e) playAnim(e.Dict, e.Anim, 8.0, 8.0, e.Dur, e.Move);
            }
        } else {
            mp.events.callRemote("sv:updateProp", id, saved.drawable, saved.texture);

            // Logic for Props (has On/Off)
            if (undressData.emote && undressData.emote.On) {
                const e = undressData.emote.On;
                playAnim(e.Dict, e.Anim, 8.0, 8.0, e.Dur, e.Move);

            }
        }
    } else {
        // --- UNDRESS ---
        let currentDrawable = 0;
        let currentTexture = 0;

        if (type === 'component') {
            currentDrawable = player.getDrawableVariation(id);
            currentTexture = player.getTextureVariation(id);
        } else {
            currentDrawable = player.getPropIndex(id);
            currentTexture = player.getPropTextureIndex(id);
        }

        // Save current
        savedClothes.set(key, { drawable: currentDrawable, texture: currentTexture });

        // Apply Undressed
        if (type === 'component') {
            mp.events.callRemote("sv:updateComponent", id, undressData.value, 0);

            // Special handling: Undressing Tops (11) must set Torso (3) to Naked (15) and save current Torso logic
            if (id === 11) {
                const torsoKey = 'component-3';
                if (!savedClothes.has(torsoKey)) {
                    const tD = player.getDrawableVariation(3);
                    const tT = player.getTextureVariation(3);
                    savedClothes.set(torsoKey, { drawable: tD, texture: tT });
                }
                mp.events.callRemote("sv:updateComponent", 3, 15, 0);
            }

            if (undressData.emote) {
                const e = undressData.emote;
                if (e) playAnim(e.Dict, e.Anim, 8.0, 8.0, e.Dur, e.Move);
            }
        } else {
            mp.events.callRemote("sv:updateProp", id, undressData.value, 0);

            if (undressData.emote && undressData.emote.Off) {
                const e = undressData.emote.Off;
                playAnim(e.Dict, e.Anim, 8.0, 8.0, e.Dur, e.Move);
            }
        }
    }

    // Sync UI
    syncClothingState();
});

mp.events.add('Clothing:RequestSync', () => {
    syncClothingState();
});

function syncClothingState() {
    const keys = Array.from(savedClothes.keys());
    const browser = mp.browsers.at(0);
    if (browser && mp.browsers.exists(browser)) {
        browser.execute(`
            if (window.inventoryApp && window.inventoryApp.setUndressedSlots) {
                window.inventoryApp.setUndressedSlots(${JSON.stringify(keys)});
            }
        `);
    }
}

export function ForceUndress(type: 'component' | 'prop', id: number) {
    const player = mp.players.local;
    const key = `${type}-${id}`;
    const undressData = getUndressedData(type, id);

    if (!savedClothes.has(key)) {
        let currentDrawable = 0;
        let currentTexture = 0;

        if (type === 'component') {
            currentDrawable = player.getDrawableVariation(id);
            currentTexture = player.getTextureVariation(id);
        } else {
            currentDrawable = player.getPropIndex(id);
            currentTexture = player.getPropTextureIndex(id);
        }

        savedClothes.set(key, { drawable: currentDrawable, texture: currentTexture });

        if (type === 'component') {
            mp.events.callRemote("sv:updateComponent", id, undressData.value, 0);

            if (id === 11) {
                const torsoKey = 'component-3';
                if (!savedClothes.has(torsoKey)) {
                    const tD = player.getDrawableVariation(3);
                    const tT = player.getTextureVariation(3);
                    savedClothes.set(torsoKey, { drawable: tD, texture: tT });
                }
                mp.events.callRemote("sv:updateComponent", 3, 15, 0);
            }
        } else {
            mp.events.callRemote("sv:updateProp", id, undressData.value, 0);
        }
        syncClothingState();
    }
}

export function ForceRestore(type: 'component' | 'prop', id: number) {
    const key = `${type}-${id}`;

    if (savedClothes.has(key)) {
        const saved = savedClothes.get(key)!;
        savedClothes.delete(key);

        if (type === 'component') {
            mp.events.callRemote("sv:updateComponent", id, saved.drawable, saved.texture);

            if (id === 11) {
                const torsoKey = 'component-3';
                if (savedClothes.has(torsoKey)) {
                    const savedTorso = savedClothes.get(torsoKey)!;
                    savedClothes.delete(torsoKey);
                    mp.events.callRemote("sv:updateComponent", 3, savedTorso.drawable, savedTorso.texture);
                }
            }
        } else {
            mp.events.callRemote("sv:updateProp", id, saved.drawable, saved.texture);
        }
        syncClothingState();
    }
}
