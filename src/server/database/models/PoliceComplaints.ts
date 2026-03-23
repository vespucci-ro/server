import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const PoliceComplaint = sequelize.define('PoliceComplaint', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    complainant: {
        type: DataTypes.STRING,
        allowNull: false
    },
    againstOfficer: {
        type: DataTypes.STRING,
        allowNull: false
    },
    type: {
        type: DataTypes.STRING,
        allowNull: false // misconduct, abuse, corruption, other
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'in_review' // in_review, approved, rejected
    },
    investigation: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    decision: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    handledBy: {
        type: DataTypes.STRING,
        allowNull: true
    },
    witnesses: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
    },
    evidence: {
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
    tableName: 'police_complaints',
    timestamps: true
});
