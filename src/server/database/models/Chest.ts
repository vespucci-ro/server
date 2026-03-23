import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

interface ChestAttributes {
    id: string;
    items: any[];
    maxWeight: number;
    slots: number;
    name?: string;
    position?: any;
    ownerId?: number | null;
    factionId?: number | null;
    permissions?: any;
    predefinedItems?: { name: string, amount: number }[];
    createdAt?: Date;
    updatedAt?: Date;
}

class Chest extends Model<ChestAttributes> implements ChestAttributes {
    public id!: string;
    public items!: any[];
    public maxWeight!: number;
    public slots!: number;
    public name?: string;
    public position?: any;
    public ownerId?: number | null;
    public factionId?: number | null;
    public permissions?: any;
    public predefinedItems?: any;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Chest.init(
    {
        id: {
            type: DataTypes.STRING,
            primaryKey: true,
        },
        items: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: [],
        },
        maxWeight: {
            type: DataTypes.FLOAT,
            allowNull: false,
            defaultValue: 100.0,
        },
        slots: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 20,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: 'Chest'
        },
        position: {
            type: DataTypes.JSONB,
            allowNull: true,
            defaultValue: null
        },
        ownerId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: null
        },
        factionId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: null
        },
        permissions: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: { allowPut: true, allowTake: true }
        },
        predefinedItems: {
            type: DataTypes.JSONB,
            allowNull: true,
            defaultValue: null
        }
    },
    {
        sequelize,
        tableName: 'chests',
        timestamps: true,
    }
);

export { Chest };
