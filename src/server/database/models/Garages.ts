import { DataTypes } from "sequelize";
import { sequelize } from "..";

export const Garage = sequelize.define('Garage', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    type: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'car',
        validate: {
            isIn: [['car', 'boat', 'plane', 'truck', 'motorcycle', 'trailers']]
        }
    },
    position: {
        type: DataTypes.JSONB,
        allowNull: false
    },
    blipSprite: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 357
    },
    blipColor: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    blipScale: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 1.0
    }
}, {
    tableName: 'garages',
    timestamps: false
});
