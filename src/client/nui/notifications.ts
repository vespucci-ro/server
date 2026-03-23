// Notifications handler for new Notifications.vue component
import { NUI } from "./browser";

interface NotificationOptions {
    layout?: 'standard' | 'progress' | 'action';
    icon?: string;
    actionKey?: string;
}

export class Notifications {
    /**
     * Shows a notification in the UI.
     * @param type - The theme/color ('success', 'error', 'warning', 'info')
     * @param title - The title text
     * @param message - The body text
     * @param duration - Duration in MS
     * @param options - Advanced config (layout, icon, actionKey)
     */
    static show(type: string, title: string, message: string, duration: number = 5000, options: NotificationOptions = {}) {
        const config = {
            theme: type,
            title: title,
            text: message,
            layout: options.layout || 'standard',
            icon: options.icon || (
                type === 'success' ? 'fa-solid fa-check' :
                    type === 'error' ? 'fa-solid fa-xmark' :
                        type === 'warning' ? 'fa-solid fa-exclamation' : 'fa-solid fa-info'
            ),
            actionKey: options.actionKey || ''
        };

        NUI.execute(`if(window.addNotification) window.addNotification(${JSON.stringify(config)}, ${duration});`);
    }
}

mp.events.add('Notifications:Show', (type: string, title: string, message: string, duration: number = 5000, optionsJson?: string) => {
    let options = {};
    if (optionsJson) {
        try {
            options = JSON.parse(optionsJson);
        } catch (e) { }
    }
    Notifications.show(type, title, message, duration, options);
});
