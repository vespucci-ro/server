/**
 * Example usage of the ProgressBar system
 *
 * This file demonstrates how to use the ProgressBar.start() function
 * with callbacks in your client-side code.
 */

import { ProgressBar } from './progressbar';

// Example 1: Simple progress bar with callback
function exampleBasicUsage() {
    ProgressBar.start('Loading Data', 5000, (success) => {
        if (success) {
            mp.console.logInfo('Progress completed!');
            // Execute your code after progress completes
        } else {
            mp.console.logInfo('Progress was cancelled');
        }
    });
}

// Example 2: Progress bar that cannot be cancelled
function exampleNonCancellable() {
    ProgressBar.start('Processing Transaction', 3000, (success) => {
        if (success) {
            mp.console.logInfo('Transaction completed!');
            mp.events.callRemote('server:transaction:complete');
        }
        // success will always be true since this cannot be cancelled
    }, false); // false = cannot cancel with ESC
}

// Example 3: Drinking/Eating animation with progress
function exampleDrinkingWater() {
    // Play animation
    const animDict = 'mp_player_intdrink';
    const animName = 'loop_bottle';

    mp.game.streaming.requestAnimDict(animDict);
    const interval = setInterval(() => {
        if (mp.game.streaming.hasAnimDictLoaded(animDict)) {
            clearInterval(interval);
            mp.players.local.taskPlayAnim(animDict, animName, 8.0, 1.0, -1, 49, 0, false, false, false);
        }
    }, 0);

    // Start progress bar
    ProgressBar.start('Drinking Water', 2000, (success) => {
        // Stop animation regardless of success/cancel
        mp.players.local.clearTasksImmediately();

        if (success) {
            // Update thirst on server only if completed
            mp.events.callRemote('player:drinkWater');
            mp.console.logInfo('Finished drinking water');
        } else {
            mp.console.logInfo('Cancelled drinking water');
        }
    });
}

// Example 4: Crafting item with progress
function exampleCrafting() {
    ProgressBar.start('Crafting Item', 10000, (success) => {
        if (success) {
            // Notify server that crafting is complete
            mp.events.callRemote('crafting:complete');

            // Show notification
            mp.events.call('notification:show', 'Item crafted successfully!', 'success');
        } else {
            mp.events.call('notification:show', 'Crafting cancelled!', 'error');
        }
    }, true); // true = can cancel with ESC (default)
}

// Example 5: Stopping a progress bar programmatically
function exampleStopProgress() {
    ProgressBar.start('Loading...', 5000, (success) => {
        mp.console.logInfo(`Progress finished with success: ${success}`);
        // This will be called with success=false when stopped early
    });

    // Stop the progress after 2 seconds
    setTimeout(() => {
        ProgressBar.stop();
    }, 2000);
}

// Example 6: Using in an event handler
mp.events.add('example:startRepair', () => {
    const vehicle = mp.players.local.vehicle;
    if (!vehicle) {
        mp.events.call('notification:show', 'You must be in a vehicle!', 'error');
        return;
    }

    ProgressBar.start('Repairing Vehicle', 15000, (success) => {
        if (success) {
            // Repair the vehicle
            mp.events.callRemote('vehicle:repair', vehicle.remoteId);
            mp.events.call('notification:show', 'Vehicle repaired!', 'success');
        } else {
            mp.events.call('notification:show', 'Repair cancelled!', 'error');
        }
    });
});

/**
 * Export example functions for testing
 * You can call these from the console like:
 * mp.events.call('test:progressbar:basic')
 */
mp.events.add('test:progressbar:basic', exampleBasicUsage);
mp.events.add('test:progressbar:noncancellable', exampleNonCancellable);
mp.events.add('test:progressbar:drink', exampleDrinkingWater);
mp.events.add('test:progressbar:craft', exampleCrafting);
mp.events.add('test:progressbar:stop', exampleStopProgress);
