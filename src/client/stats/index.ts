import { NUI } from "@/nui/browser";
import { Keybinds } from "@/keybinds";

let isStatsOpen = false;

mp.events.add('client:showStats', (dataJson: string) => {
    isStatsOpen = true;
    NUI.call('stats:show', dataJson);
    NUI.SetFocus(true, true);
});

// The UI will close itself on ESC and trigger this.
// We just need to handle cursor and state.
mp.events.add('stats:close', () => {
    if (isStatsOpen) {
        isStatsOpen = false;
        NUI.SetFocus(false, false);
        // Important: Do NOT call 'stats:hide' back to NUI here, or it loops.
    }
});

// Handle Keybind manually if needed (likely not requested, just /stats command)
// The user said "/stats should also have a argument".
// So no keybind needed for open.
