import { Chat } from "@/chat";
import { Core } from "@/core";
import { getPlayerClothes } from "./creation";
import { Outfit } from "../database/models/Outfits";

export class Outfits {
    private static originalClothesCache = new Map<number, any>();

    static clearCachedOriginal(playerId: number): void {
        this.originalClothesCache.delete(playerId);
    }

    /**
     * Save current player outfit to database
     * If outfit with same name exists, it will be updated
     */
    static async save(player: PlayerMp, name: string): Promise<boolean> {
        try {
            const playerData = await Core.GetPlayerData(player);
            if (!playerData) return false;

            const clothingData = getPlayerClothes(player);

            // Check if outfit already exists
            const existingOutfit = await Outfit.findOne({
                where: {
                    accountId: playerData.id,
                    name: name
                }
            });

            if (existingOutfit) {
                // Update existing outfit
                await existingOutfit.update({ clothingData });
                Chat.SendMessageToPlayer(player, `Outfit "${name}" has been updated!`, 'success');
            } else {
                // Create new outfit
                await Outfit.create({
                    accountId: playerData.id,
                    name: name,
                    clothingData: clothingData
                });
                Chat.SendMessageToPlayer(player, `Outfit "${name}" has been saved!`, 'success');
            }

            return true;
        } catch (error) {
            console.error('[OUTFITS] Error saving outfit:', error);
            Chat.SendMessageToPlayer(player, 'Error saving outfit!', 'error');
            return false;
        }
    }

    /**
     * Load saved outfit and apply to player
     * Stores original clothes before applying
     */
    static async load(player: PlayerMp, name: string): Promise<boolean> {
        try {
            const playerData = await Core.GetPlayerData(player);
            if (!playerData) return false;

            let outfit = await Outfit.findOne({
                where: {
                    accountId: playerData.id,
                    name: name
                }
            });

            if (!outfit) {
                // Fallback to global search (for admin outfits)
                outfit = await Outfit.findOne({
                    where: {
                        name: name
                    }
                });
            }

            if (!outfit) {
                Chat.SendMessageToPlayer(player, `Outfit "${name}" not found!`, 'error');
                return false;
            }

            // Store original clothes once per session so unload can reliably restore job/jail outfits.
            if (!this.originalClothesCache.has(player.id)) {
                const originalClothes = getPlayerClothes(player);
                this.originalClothesCache.set(player.id, originalClothes);
                // Keep legacy variable for compatibility with any existing flows.
                player.setVariable('originalClothes', originalClothes);
            }

            // Apply outfit
            const clothingData = outfit.get('clothingData') as any;
            this.applyClothing(player, clothingData);

            Chat.SendMessageToPlayer(player, `Outfit "${name}" loaded!`, 'success');
            return true;
        } catch (error) {
            console.error('[OUTFITS] Error loading outfit:', error);
            Chat.SendMessageToPlayer(player, 'Error loading outfit!', 'error');
            return false;
        }
    }

    /**
     * Delete saved outfit from database
     */
    static async delete(player: PlayerMp, name: string): Promise<boolean> {
        try {
            const playerData = await Core.GetPlayerData(player);
            if (!playerData) return false;

            const result = await Outfit.destroy({
                where: {
                    accountId: playerData.id,
                    name: name
                }
            });

            if (result === 0) {
                Chat.SendMessageToPlayer(player, `Outfit "${name}" not found!`, 'error');
                return false;
            }

            Chat.SendMessageToPlayer(player, `Outfit "${name}" has been deleted!`, 'success');
            return true;
        } catch (error) {
            console.error('[OUTFITS] Error deleting outfit:', error);
            Chat.SendMessageToPlayer(player, 'Error deleting outfit!', 'error');
            return false;
        }
    }

    /**
     * Get all outfits for a player
     */
    static async getAll(player: PlayerMp): Promise<any[]> {
        try {
            const playerData = await Core.GetPlayerData(player);
            if (!playerData) return [];

            const outfits = await Outfit.findAll({
                where: {
                    accountId: playerData.id
                }
            });

            return outfits.map(o => o.get({ plain: true }));
        } catch (error) {
            console.error('[OUTFITS] Error getting all outfits:', error);
            return [];
        }
    }

    /**
     * Unload current outfit and restore original clothes
     */
    static async unload(player: PlayerMp): Promise<boolean> {
        try {
            const cachedOriginal = this.originalClothesCache.get(player.id);
            const variableOriginal = player.getVariable('originalClothes');
            const originalClothes = cachedOriginal || variableOriginal;

            if (!originalClothes) {
                Chat.SendMessageToPlayer(player, 'No outfit is currently loaded!', 'error');
                return false;
            }

            // Restore original clothes
            this.applyClothing(player, originalClothes);

            // Clear stored original clothes
            this.originalClothesCache.delete(player.id);
            player.setVariable('originalClothes', null);

            Chat.SendMessageToPlayer(player, 'Original outfit restored!', 'success');
            return true;
        } catch (error) {
            console.error('[OUTFITS] Error unloading outfit:', error);
            Chat.SendMessageToPlayer(player, 'Error unloading outfit!', 'error');
            return false;
        }
    }

    /**
     * Helper function to apply clothing data to player
     */
    private static applyClothing(player: PlayerMp, clothingData: any) {
        // Apply all 12 components (0-11)
        if (clothingData.components && Array.isArray(clothingData.components)) {
            // Create a map for quick lookup
            const componentMap = new Map();
            clothingData.components.forEach((component: any) => {
                if (component && component.componentId !== undefined) {
                    componentMap.set(component.componentId, component);
                }
            });

            // Apply all 12 components
            for (let i = 0; i < 12; i++) {
                const component = componentMap.get(i);
                if (component) {
                    player.setClothes(
                        i,
                        component.drawable || 0,
                        component.texture || 0,
                        component.palette || 0
                    );
                }
            }
        }

        // Apply all 10 props (0-9)
        if (clothingData.props && Array.isArray(clothingData.props)) {
            // Create a map for quick lookup
            const propMap = new Map();
            clothingData.props.forEach((prop: any) => {
                if (prop && prop.propId !== undefined) {
                    propMap.set(prop.propId, prop);
                }
            });

            // Apply all 10 props
            for (let i = 0; i < 10; i++) {
                const prop = propMap.get(i);
                if (prop) {
                    player.setProp(
                        i,
                        prop.drawable || 0,
                        prop.texture || 0
                    );
                } else {
                    // Clear prop if not in outfit
                    player.setProp(i, -1, 0);
                }
            }
        }
    }
}

mp.events.add('playerQuit', (player: PlayerMp) => {
    Outfits.clearCachedOriginal(player.id);
});

// RPC Events
mp.events.addProc('outfits:fetch', async (player: PlayerMp) => {
    return await Outfits.getAll(player);
});

mp.events.addProc('outfits:save', async (player: PlayerMp, name: string) => {
    return await Outfits.save(player, name);
});

mp.events.addProc('outfits:delete', async (player: PlayerMp, name: string) => {
    return await Outfits.delete(player, name);
});
