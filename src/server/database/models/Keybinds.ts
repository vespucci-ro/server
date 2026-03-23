import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

interface KeybindsAttributes {
    id?: number;
    rgscid: number;
    keybinds: object;
    importantActions: string[];
    createdAt?: Date;
    updatedAt?: Date;
}

class Keybinds extends Model<KeybindsAttributes> implements KeybindsAttributes {
    public id!: number;
    public rgscid!: number;
    public keybinds!: object;
    public importantActions!: string[];
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Keybinds.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        rgscid: {
            type: DataTypes.BIGINT,
            allowNull: false,
            unique: true,
        },
        keybinds: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: {},
        },
        importantActions: {
            type: DataTypes.JSONB, // Using JSONB to store array of strings
            allowNull: false,
            defaultValue: [],
        },
    },
    {
        sequelize,
        tableName: 'keybinds',
        timestamps: true,
    }
);

export { Keybinds };
