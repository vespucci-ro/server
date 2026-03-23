import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const PoliceVehicle = sequelize.define('PoliceVehicle', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    plate: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    make: {
        type: DataTypes.STRING,
        allowNull: false
    },
    model: {
        type: DataTypes.STRING,
        allowNull: false
    },
    color: {
        type: DataTypes.STRING,
        allowNull: true
    },
    year: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    owner: {
        type: DataTypes.STRING,
        allowNull: false
    },
    status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'clean' // clean, stolen, wanted
    },
    vin: {
        type: DataTypes.STRING,
        allowNull: true
    },
    insurance: {
        type: DataTypes.STRING,
        allowNull: true
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    flags: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
    },
    fines: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
    },
    lastSeen: {
        type: DataTypes.DATE,
        allowNull: true
    },
    createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'police_vehicles',
    timestamps: true
});
