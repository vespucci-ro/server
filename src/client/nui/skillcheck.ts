import { NUI } from "./browser";

let isSkillcheckActive = false;

export const SkillTask = (difficulty: number | string, steps: number = 4): Promise<boolean> => {
    return new Promise((resolve) => {
        if (isSkillcheckActive) {
            resolve(false);
            return;
        }

        isSkillcheckActive = true;

        const handleResult = (success: boolean) => {
            mp.events.remove('Skillcheck:Result', handleResult);
            isSkillcheckActive = false;
            resolve(success);
        };

        mp.events.add('Skillcheck:Result', handleResult);

        // Map numeric difficulty to string if needed, or just pass through
        const diffMap: { [key: number]: string } = {
            1: 'Easy',
            2: 'Medium',
            3: 'Hard',
            4: 'Extreme'
        };
        const diffStr = typeof difficulty === 'number' ? (diffMap[difficulty] || 'Easy') : difficulty;

        NUI.call('Skillcheck:Start', diffStr, steps);
    });
};

// Bind Space (0x20) and X (0x58) to trigger the minigame without focus
const handleKeyPress = () => {
    if (isSkillcheckActive) {
        NUI.execute('if(typeof window.triggerSpace === "function") window.triggerSpace();');
    }
};

mp.keys.bind(0x20, true, handleKeyPress); // Space