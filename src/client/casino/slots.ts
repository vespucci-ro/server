import { NUI } from "@/nui/browser";

let isSlotsOpen = false;

mp.events.add('slots:open', (initialBalance: number) => {
    isSlotsOpen = true;
    NUI.SetFocus(true, true);
    NUI.call('slots:open', initialBalance);
});

mp.events.add('slots:close', () => {
    isSlotsOpen = false;
    NUI.SetFocus(false, false);
});

// Test Command (Demo)
mp.events.add('slots:requestOpen', () => {
    // For demo, just open with a static balance or fetch it if possible
    // We'll use 5000 for now as it's a demo
    NUI.call('slots:open', 5000);
});
