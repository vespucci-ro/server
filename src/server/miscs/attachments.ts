

export class AttachmentManager {
    /**
     * Creates a networked object and attaches it to the player after a short delay.
     * @param player The player to attach to
     * @param modelName The prop model name
     * @param boneIndex The bone index to attach to
     * @param offset The position offset (x, y, z)
     * @param rotation The rotation offset (rx, ry, rz)
     * @param duration Optional duration in ms. If > 0, the object is destroyed after this time.
     */
    static async createAndAttach(
        player: PlayerMp,
        modelName: string,
        boneIndex: number,
        offset: Vector3,
        rotation: Vector3,
        duration: number = 0
    ) {
        try {
            console.log(`[AttachmentManager] Request to attach ${modelName} to ${player.name}`);
            // 1. Create the networked object
            // Using player's dimension to ensure visibility
            const object = mp.objects.new(mp.joaat(modelName), player.position, {
                dimension: player.dimension,
                alpha: 255
            });

            if (!object) {
                console.error('[AttachmentManager] Failed to create object');
                return null;
            }
            console.log(`[AttachmentManager] Object created with ID ${object.id} in dim ${player.dimension}`);

            // 2. Wait 200ms as requested (and as good practice for entity creation sync)
            await new Promise(resolve => setTimeout(resolve, 200));

            // 3. Verify entities still exist
            if (!mp.objects.exists(object)) {
                console.error('[AttachmentManager] Object no longer exists after wait');
                return;
            }
            if (!mp.players.exists(player)) {
                object.destroy();
                return;
            }

            // attachTo(entity, bone, xOffset, yOffset, zOffset, xRot, yRot, zRot, collision, noFixedRot, velocity)
            object.dimension = player.dimension;

            console.log(`[AttachmentManager] Broadcasting attach event for Object ${object.id} to Player ${player.id}`);

            // Server-side attachment to entity using entity instance is broken/unreliable in current environment for objects.
            // Or object.attachTo is simply missing from declaration.
            // We'll use broadcast event to all clients to perform local attachment. 
            // This is robust because clients will handle visual attachment.

            // OPTIMIZATION: Use callInRange instead of global broadcast
            mp.players.callInRange(player.position, 150, 'Client:AttachObject', [object.id, player.id, boneIndex, offset.x, offset.y, offset.z, rotation.x, rotation.y, rotation.z]);

            // 5. Handle duration if specified
            if (duration > 0) {
                setTimeout(() => {
                    try {
                        if (mp.objects.exists(object)) {
                            console.log(`[AttachmentManager] Destroying object ${object.id} (Duration expired)`);
                            object.destroy();
                        }
                    } catch (e) {
                        // ignore destruction errors
                    }
                }, duration);
            }

            return object;
        } catch (error) {
            console.error(`[AttachmentManager] Error attaching ${modelName}:`, error);
            return null;
        }
    }
}

// Event Listeners for Client Access
mp.events.add('Server:CreateAndAttach', (player: PlayerMp, modelName: string, boneIndex: number, x: number, y: number, z: number, rx: number, ry: number, rz: number, duration: number) => {
    AttachmentManager.createAndAttach(
        player,
        modelName,
        boneIndex,
        new mp.Vector3(x, y, z),
        new mp.Vector3(rx, ry, rz),
        duration
    );
});
