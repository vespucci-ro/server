import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const PoliceIncident = sequelize.define('PoliceIncident', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'open' // open, investigation, closed
    },
    priority: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'medium' // low, medium, high, critical
    },
    location: {
        type: DataTypes.STRING,
        allowNull: true
    },
    reporter: {
        type: DataTypes.STRING,
        allowNull: false
    },
    involved: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
    },
    assignedTo: {
        type: DataTypes.STRING,
        allowNull: true
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    evidence: {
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
    tableName: 'police_incidents',
    timestamps: true
});
