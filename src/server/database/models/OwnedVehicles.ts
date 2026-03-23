import { DataTypes } from "sequelize";
import { sequelize } from "..";

export const OwnedVehicle = sequelize.define('OwnedVehicle', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    ownerRgscId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    model: {
        type: DataTypes.STRING,
        allowNull: false
    },
    plate: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    seats: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 4
    },
    trunk: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 50
    },
    tuning: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: {}
    },
    type: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'car',
        validate: {
            isIn: [['car', 'boat', 'plane', 'truck', 'motorcycle', 'trailers']]
        }
    },
    fuel: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 100
    },
    parked: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    },
    owner: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    extra_mods: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
    },
    engine_data: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: {
            mileage: 0,
            mileageSinceLastOilChange: 0,
            mileageSinceLastBrakingPadsChange: 0,
            engineHealth: 1000,
            transmissionHealth: 1000
        }
    },
    vehPrice: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    suspended: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    canSell: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    },
    favorite: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    expireTimestamp: {
        type: DataTypes.BIGINT,
        allowNull: true,
        defaultValue: null
    },
    vehicleTag: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null
    }
}, {
    tableName: 'owned_vehicles',
    timestamps: false,
    indexes: [
        {
            fields: ['ownerRgscId']
        }
    ]
});
