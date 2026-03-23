import { NUI } from './browser';

class TextUiManager {
    private lastUpdate: number = 0;
    private updateInterval: number = 50;

    constructor() {
        // Removed mp.events.add('render') as onRender is no longer needed
    }

    public Show(key: string, text: string) {
        NUI.call('textui:show', key, text);
    }

    public Hide() {
        NUI.call('textui:hide');
    }
}

export const TextUI = new TextUiManager();
