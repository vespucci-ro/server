import { NUI } from "@/nui/browser";


type ProgressBarCallback = (success: boolean) => void;

class ProgressBarManager {
    private currentCallback: ProgressBarCallback | null = null;
    private isActive: boolean = false;
    private cancelEnabled: boolean = false;

    constructor() {
        // Listen for progress bar completion from UI
        mp.events.add('progressbar:completed', () => {
            this.onComplete();
        });

        // Listen for progress bar cancellation from UI
        mp.events.add('progressbar:cancelled', () => {
            this.onCancel();
        });
    }

    /**
     * Start a progress bar
     * @param title - Title text shown above the progress bar
     * @param duration - Duration in milliseconds
     * @param callback - Function to call when progress completes or is cancelled (receives true on success, false on cancel)
     * @param canCancel - Whether the user can cancel with ESC (default: true)
     */
    start(title: string, duration: number, callback: ProgressBarCallback, canCancel: boolean = true) {
        if (this.isActive) {
            mp.console.logWarning('[ProgressBar] Already active, stopping previous one');
            this.stop();
        }

        this.isActive = true;
        this.currentCallback = callback;
        this.cancelEnabled = canCancel;

        // Send to UI
        NUI.call('progressbar:start', {
            title,
            duration,
            canCancel
        });
    }

    /**
     * Stop the current progress bar
     */
    stop() {
        if (!this.isActive) return;

        this.isActive = false;
        this.currentCallback = null;
        this.cancelEnabled = false;

        NUI.call('progressbar:stop');
    }

    isVisible(): boolean {
        return this.isActive;
    }

    /**
     * Called when progress bar completes
     */
    private onComplete() {
        if (!this.isActive) return;

        const callback = this.currentCallback;

        // Clean up
        this.isActive = false;
        this.currentCallback = null;
        this.cancelEnabled = false;

        // Execute callback with success = true
        if (callback) {
            callback(true);
        }
    }

    /**
     * Called when progress bar is cancelled
     */
    private onCancel() {
        if (!this.isActive) return;

        const callback = this.currentCallback;

        // Clean up
        this.isActive = false;
        this.currentCallback = null;
        this.cancelEnabled = false;

        // Execute callback with success = false
        if (callback) {
            callback(false);
        }
    }
}

export const ProgressBar = new ProgressBarManager();
