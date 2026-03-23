import { Chat } from "@/nui/chat";

const metalDetectorConfig = {
    w_ecl_metaldetector: {
        bone: 18905,
        offset: { x: 0.15, y: 0.1, z: 0.0 },
        rotation: { x: 270.0, y: 90.0, z: 80.0 },
        // Animation data added here
        animation: {
            dict: "mini@golfai",
            name: "wood_idle_a",
            flag: 3 // The flag used in your IsEntityPlayingAnim check
        }
    }
};


Chat.RegisterCommand('spawnobject', (args: string[]) => {
    mp.objects.new(args[0], mp.players.local.position, {
        alpha: 255,
    })
}, 6)