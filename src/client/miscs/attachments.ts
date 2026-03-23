
// Client-side attachment handler to work around server-side limitation
mp.events.add('Client:AttachObject', (objectId: number, playerId: number, boneIndex: number, x: number, y: number, z: number, rx: number, ry: number, rz: number) => {
    try {
        const object = mp.objects.atRemoteId(objectId);
        const player = mp.players.atRemoteId(playerId);

        if (object && object.handle !== 0 && player && player.handle !== 0) {
            // using attachTo method
            object.attachTo(player.handle, boneIndex, x, y, z, rx, ry, rz, false, false, false, false, 2, true);
        } else {
            // Retry
            setTimeout(() => {
                const retryObj = mp.objects.atRemoteId(objectId);
                const retryPlr = mp.players.atRemoteId(playerId);
                if (retryObj && retryObj.handle !== 0 && retryPlr && retryPlr.handle !== 0) {
                    retryObj.attachTo(retryPlr.handle, boneIndex, x, y, z, rx, ry, rz, false, false, false, false, 2, true);
                }
            }, 500);
        }
    } catch (e) {
        // ignore
    }
});
