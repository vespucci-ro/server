mp.events.add("playerJoin", player => {
    (player as any).__weaponComponents = {}; // Object with weapon hash as key
});

mp.events.add("playerWeaponChange", (player, oldWeapon: number, newWeapon: number) => {
    const store = (player as any).__weaponComponents as Record<number, Set<string>>;
    const components = store[newWeapon];

    if (components && components.size > 0) {
        player.setVariable("currentWeaponComponents", [...components].join("|"));
    } else {
        player.setVariable("currentWeaponComponents", "");
    }
});

mp.events.add("weaponAttachments:setComponents", async (player, componentsJson: string) => {
    const currentWeapon = player.weapon;
    if (!currentWeapon) return;

    const store = (player as any).__weaponComponents as Record<number, Set<string>>;
    const newComponents = JSON.parse(componentsJson) as string[];

    // Store components for this specific weapon
    if (!store[currentWeapon]) store[currentWeapon] = new Set();

    store[currentWeapon].clear();
    newComponents.forEach(name => store[currentWeapon].add(name));

    player.setVariable("currentWeaponComponents", [...store[currentWeapon]].join("|"));

    // Save to equipped weapon metadata
    const { InventoryManager } = await import('../inventory/manager');
    const inventory = InventoryManager.getPlayerInventory(player);
    if (inventory) {
        const equippedWeapon = inventory.items.find((i: any) => i && i.name.startsWith('weapon_') && i.metadata && i.metadata.equipped);
        if (equippedWeapon) {
            if (!equippedWeapon.metadata) equippedWeapon.metadata = {};
            equippedWeapon.metadata.components = newComponents;
            await InventoryManager.updatePlayerInventory(player, inventory);
            console.log(`[WEAPON ATTACHMENTS] Saved ${newComponents.length} components to weapon ${currentWeapon.toString(16)}`);
        }
    }
});

mp.events.add("weaponAttachments:applyComponent", (player, componentName: string) => {
    const currentWeapon = player.weapon;
    if (!currentWeapon) return;

    const store = (player as any).__weaponComponents as Record<number, Set<string>>;
    if (!store[currentWeapon]) store[currentWeapon] = new Set();

    store[currentWeapon].add(componentName);
    player.setVariable("currentWeaponComponents", [...store[currentWeapon]].join("|"));
});

mp.events.add("weaponAttachments:removeComponent", (player, componentName: string) => {
    const currentWeapon = player.weapon;
    if (!currentWeapon) return;

    const store = (player as any).__weaponComponents as Record<number, Set<string>>;
    if (!store[currentWeapon]) return;

    store[currentWeapon].delete(componentName);
    player.setVariable("currentWeaponComponents", [...store[currentWeapon]].join("|"));
});
