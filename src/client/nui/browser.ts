import { Key } from "@/miscs/enums"

export let browser = mp.browsers.new('http://159.195.44.189:4321/')

interface NUI {
    Focus: boolean,
    call: (event: string, ...args: any[]) => void,
    SetFocus: (hasCursor: boolean, isVisible: boolean) => void
    ToggleHud: (toggle: boolean) => void
}

mp.gui.chat.show(false)
mp.gui.chat.activate(false)

let allowNativePauseUntil = 0

let hudVisible = true;

export const NUI = {
    Focus: false,
    SetFocus: (freezeControls: boolean, isVisible: boolean) => {
        NUI.Focus = isVisible
        mp.gui.cursor.show(freezeControls, isVisible)

        if (isVisible) {
            // Keep cursor instantly aligned with center-screen overlays (like Eye menu).
            try {
                mp.gui.cursor.position = [0.5, 0.5] as any
            } catch { }

            try {
                ; (mp.game.controls as any).setCursorLocation?.(0.5, 0.5)
            } catch { }
        }
    },
    call: (event: string, ...args: any[]) => {
        browser.call(event, ...args)
    },
    execute: (script: string) => {
        browser.execute(script)
    },
    ToggleHud: (toggle: boolean) => {
        hudVisible = toggle;
        NUI.call('ToggleHud', toggle)
        mp.game.ui.displayRadar(toggle);
    }
}

mp.events.add('render', () => {
    if (Date.now() < allowNativePauseUntil) {
        // Renew the window each frame while the native menu is still actually open,
        // so it is never forcibly closed while the player is browsing it.
        try {
            const state = (mp.game.ui as any).getPauseMenuState?.()
            if (typeof state === 'number' && state > 0) {
                allowNativePauseUntil = Date.now() + 1000
            }
        } catch { }
        return
    }

    mp.game.ui.setFrontendActive(false)
    mp.game.ui.setPauseMenuActive(false)
})

mp.events.add('browser:allowNativePauseMenu', (durationMs?: number) => {
    const duration = Math.max(0, Number(durationMs || 0))
    allowNativePauseUntil = Date.now() + duration
})

mp.events.add("NUI:ToggleFocus", (toggle: boolean) => {
    NUI.SetFocus(toggle, toggle)
})

mp.keys.bind(Key.BACKTICK, true, () => {
    NUI.SetFocus(!NUI.Focus, !NUI.Focus)
})
mp.events.add("ToggleHud", (toggle: boolean) => {
    NUI.ToggleHud(toggle);
});

mp.keys.bind(Key.F10, true, () => {
    NUI.ToggleHud(!hudVisible);
});
