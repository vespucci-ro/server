interface BlipData {
    blip: BlipMp;
    name: string;
    position: Vector3;
    sprite: number;
    color: number;
    scale: number;
    shortRange: boolean;
}

export class BlipManager {
    private blips: BlipData[] = [];

    constructor() {
        this.blips = [];
    }

    createBlip(name: string, position: Vector3, sprite: number, color: number, scale: number, shortRange: boolean) {
        const blip = mp.blips.new(sprite, position, {
            name,
            color,
            scale,
            shortRange,
        });

        this.blips.push({
            blip,
            name,
            position,
            sprite,
            color,
            scale,
            shortRange
        });

        return blip
    }

    getBlips() {
        return this.blips.map(b => b.blip);
    }

    getAllBlipsData() {
        return this.blips.map(b => ({
            name: b.name,
            x: b.position.x,
            y: b.position.y,
            z: b.position.z,
            sprite: b.sprite,
            color: b.color,
            scale: b.scale
        }));
    }

    removeBlip(blip: BlipMp) {
        blip.destroy();
        this.blips = this.blips.filter((b) => b.blip !== blip);
    }

    clearBlips() {
        this.blips.forEach((blipData) => {
            blipData.blip.destroy();
        });
        this.blips = [];
    }
}
