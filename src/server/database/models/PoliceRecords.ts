import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const PoliceRecord = sequelize.define('PoliceRecord', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    age: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    phone: {
        type: DataTypes.STRING,
        allowNull: true
    },
    address: {
        type: DataTypes.STRING,
        allowNull: true
    },
    image: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: '/assets/mdtpolitie/default-mugshot.jpg'
    },
    wanted: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    wantedReason: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    fines: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    crimes: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    tags: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
    },
    images: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    history: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
    },
    createdBy: {
        type: DataTypes.STRING,
        allowNull: false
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
    tableName: 'police_records',
    timestamps: true
});
