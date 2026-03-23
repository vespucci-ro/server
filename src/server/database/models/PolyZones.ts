import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const PolyZones = sequelize.define(
    'PolyZones',
    {
        id: {
            type: DataTypes.STRING,
            primaryKey: true,
            allowNull: false
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        points: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: []
        },
        color: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: [0, 200, 255, 120]
        },
        minZ: {
            type: DataTypes.FLOAT,
            allowNull: false,
            defaultValue: -500.0
        },
        maxZ: {
            type: DataTypes.FLOAT,
            allowNull: false,
            defaultValue: 5000.0
        },
        options: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: {}
        }
    },
    {
        tableName: 'polyzones',
        timestamps: false
    }
);
