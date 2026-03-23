import { DataTypes, Model } from "sequelize";
import { sequelize } from "..";

export interface RadioPresetsAttributes {
    id: number;
    player_id: number;
    presets: string; // JSON array of frequencies
    createdAt?: Date;
    updatedAt?: Date;
}

export interface RadioPresetsCreationAttributes {
    player_id: number;
    presets: string;
}

export class RadioPresets extends Model<RadioPresetsAttributes, RadioPresetsCreationAttributes>
    implements RadioPresetsAttributes {
    public id!: number;
    public player_id!: number;
    public presets!: string;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

RadioPresets.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        player_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'Reference to player account ID'
        },
        presets: {
            type: DataTypes.TEXT,
            allowNull: false,
            comment: 'JSON array of frequency presets'
        }
    },
    {
        sequelize,
        tableName: 'radio_presets',
        timestamps: true,
        indexes: [
            {
                unique: true,
                fields: ['player_id']
            }
        ]
    }
);
