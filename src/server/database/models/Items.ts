import { DataTypes } from "sequelize";
import { sequelize } from "..";

export const Item = sequelize.define('Item', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    label: {
        type: DataTypes.STRING,
        allowNull: false
    },
    weight: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0.1
    },
    stackable: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    usable: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    maxStack: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    durability: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 100
    },
    shouldDecrease: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    durabilityDecrease: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1
    },
    type: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'item'
    },
    foodReward: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 10
    },
    drinkReward: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 10
    },
    drawable: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null
    },
    textureid: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null
    },
    componentid: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null
    },
    price: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 100
    },
    propOrComponent: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null
    }
}, {
    tableName: 'items',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});
