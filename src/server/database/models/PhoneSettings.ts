import { DataTypes } from "sequelize";
import { sequelize } from "..";

export const PhoneSettings = sequelize.define('PhoneSettings', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    ownerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: {
            model: 'accounts',
            key: 'id'
        }
    },
    phoneNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    brightness: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 80
    },
    volume: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 50
    },
    scale: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 100
    },
    isSilent: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    background: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "https://i.imgur.com/MGKPSnK.png"
    },
    installedApps: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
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
    tableName: 'phone_settings',
    timestamps: true
});
