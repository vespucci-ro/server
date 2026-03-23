import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const Faction = sequelize.define(
    'Faction',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        hq_pos: {
            type: DataTypes.JSONB,
            allowNull: true,
            defaultValue: null
        },
        blip: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1
        },
        blipColor: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1
        },
        blipScale: {
            type: DataTypes.FLOAT,
            allowNull: false,
            defaultValue: 1.0
        },
        garages: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: []
        },
        chests: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: []
        },
        vehicles: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: []
        },
        ranks: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: []
        },
        members: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: []
        },
        factionType: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'legala'
        },
        zone: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: null
        },
        doorAccess: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: []
        },
        money: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        logs: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: []
        }
    },
    {
        tableName: 'factions',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    }
);
