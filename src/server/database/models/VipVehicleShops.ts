import { DataTypes } from "sequelize";
import { sequelize } from "..";

export const VipVehicleShop = sequelize.define('VipVehicleShop', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.TEXT,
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
        allowNull: false,
        defaultValue: { x: 0, y: 0, z: 0, heading: 0 }
    },
    vehicle_position: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: { x: 0, y: 0, z: 0, heading: 0 }
    },
    vehicle_testdrive_position: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: { x: 0, y: 0, z: 0, heading: 0 }
    },
    categories: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
    },
    vehicles: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
    },
    blipSprite: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 523
    },
    blipScale: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0.9
    },
    blipColor: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    }
}, {
    tableName: 'vip_vehicle_shops',
    timestamps: false
});
