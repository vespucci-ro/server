import { DataTypes } from "sequelize";
import { sequelize } from "..";

export const TruckingJob = sequelize.define('TruckingJob', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    vehicleName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    vehicleModel: {
        type: DataTypes.STRING,
        allowNull: false
    },
    trailerModel: {
        type: DataTypes.STRING,
        allowNull: true
    },
    trailerName: {
        type: DataTypes.STRING,
        allowNull: true
    },
    payout: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    requiredHours: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    distance: {
        type: DataTypes.STRING,
        allowNull: false
    },
    truckSpawn: {
        type: DataTypes.JSON,
        allowNull: false
    },
    deliveryLocation: {
        type: DataTypes.JSON,
        allowNull: false
    },
    trailerSpawn: {
        type: DataTypes.JSON,
        allowNull: true
    },
    enabled: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    }
}, {
    tableName: 'TruckingJobs',
    timestamps: true
});
