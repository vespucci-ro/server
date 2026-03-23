import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

interface CraftingTableAttributes {
    id: string;
    name: string;
    type: string; // e.g., 'general', 'illegal', 'mechanic'
    position: any;
    requiredHours?: number;
    createdAt?: Date;
    updatedAt?: Date;
}

class CraftingTable extends Model<CraftingTableAttributes> implements CraftingTableAttributes {
    public id!: string;
    public name!: string;
    public type!: string;
    public position!: any;
    public requiredHours!: number;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

CraftingTable.init(
    {
        id: {
            type: DataTypes.STRING,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'Crafting Table'
        },
        type: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'general'
        },
        position: {
            type: DataTypes.JSONB,
            allowNull: false,
        },
        requiredHours: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0
        }
    },
    {
        sequelize,
        tableName: 'crafting_tables',
        timestamps: true,
    }
);

export { CraftingTable };
