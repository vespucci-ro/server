import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

interface CraftingRecipeAttributes {
    id: number;
    tableType: string; // Which table type can craft this
    label: string;
    description: string;
    image: string;
    time: number; // in ms
    craftCost: number;
    materials: { name: string, label: string, quantity: number, image: string }[];
    result: { name: string, quantity: number };
    category: string;
    createdAt?: Date;
    updatedAt?: Date;
}

class CraftingRecipe extends Model<CraftingRecipeAttributes> implements CraftingRecipeAttributes {
    public id!: number;
    public tableType!: string;
    public label!: string;
    public description!: string;
    public image!: string;
    public time!: number;
    public craftCost!: number;
    public materials!: any[];
    public result!: any;
    public category!: string;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

CraftingRecipe.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        tableType: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'general'
        },
        label: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        description: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        image: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        time: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 5000
        },
        craftCost: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        },
        materials: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: []
        },
        result: {
            type: DataTypes.JSONB,
            allowNull: false,
        },
        category: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'misc'
        }
    },
    {
        sequelize,
        tableName: 'crafting_recipes',
        timestamps: true,
    }
);

export { CraftingRecipe };
