// Admin action permissions configuration
export const ADMIN_ACTIONS = {
    tpto: {
        label: 'TP to Player',
        icon: 'fa-location-arrow',
        minLevel: 1,
        description: 'Teleport to this player'
    },
    tptome: {
        label: 'TP to Me',
        icon: 'fa-hand-point-up',
        minLevel: 1,
        description: 'Teleport this player to you'
    }
} as const;

export type AdminActionType = keyof typeof ADMIN_ACTIONS;
