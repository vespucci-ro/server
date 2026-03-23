import { DataTypes } from 'sequelize';
import { sequelize } from '../index';

export interface BanAttributes {
    id?: number;
    playerDbId: number;
    playerName: string;
    serial: string;
    rgscId: string;
    ip: string;
    socialClub: string;
    reason: string;
    bannedBy: string;
    bannedByLevel: number;
    bannedAt: Date;
    expiresAt: Date | null; // null = permanent
    active: boolean;
}

export const Ban = sequelize.define('Bans', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    playerDbId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    playerName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    serial: {
        type: DataTypes.STRING,
        allowNull: false
    },
    rgscId: {
        type: DataTypes.STRING,
        allowNull: false
    },
    ip: {
        type: DataTypes.STRING,
        allowNull: false
    },
    socialClub: {
        type: DataTypes.STRING,
        allowNull: false
    },
    reason: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    bannedBy: {
        type: DataTypes.STRING,
        allowNull: false
    },
    bannedByLevel: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    bannedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    expiresAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    }
}, {
    tableName: 'bans',
    timestamps: true
});

console.log('[DATABASE] Bans model loaded');
