import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const PoliceReport = sequelize.define('PoliceReport', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    type: {
        type: DataTypes.STRING,
        allowNull: false // patrulare, incident, arestare, investigatie
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    author: {
        type: DataTypes.STRING,
        allowNull: false
    },
    submitted: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    approvedBy: {
        type: DataTypes.STRING,
        allowNull: true
    },
    relatedIncidents: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
    },
    relatedPersons: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
    },
    attachments: {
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
    tableName: 'police_reports',
    timestamps: true
});
