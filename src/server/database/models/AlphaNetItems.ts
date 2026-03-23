import { DataTypes } from 'sequelize';
import { sequelize } from '../index';

export const AlphaNetItem = sequelize.define('AlphaNetItem', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    item_id: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    label: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    seller: {
        type: DataTypes.STRING,
        defaultValue: 'Anonymous',
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    price: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    category: {
        type: DataTypes.STRING,
        allowNull: false,
    }
}, {
    tableName: 'alphanet_items',
    timestamps: false
});
