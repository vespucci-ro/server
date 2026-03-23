import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const PoliceLog = sequelize.define('PoliceLog', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    action: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    officer: {
        type: DataTypes.STRING,
        allowNull: false
    },
    category: {
        type: DataTypes.STRING,
        allowNull: false // record, incident, fine, vehicle, report, complaint, system
    },
    severity: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'info' // info, warning, critical
    },
    relatedId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    relatedType: {
        type: DataTypes.STRING,
        allowNull: true // record, incident, fine, vehicle, report, complaint
    },
    metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: {}
    },
    createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'police_logs',
    timestamps: false
});
