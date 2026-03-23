import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

interface VehicleInventoryAttributes {
    id?: number;
    plate: string;
    trunkItems: any[];
    gloveboxItems: any[];
    trunkWeight: number;
    gloveboxWeight: number;
    maxTrunkWeight: number;
    maxGloveboxWeight: number;
    createdAt?: Date;
    updatedAt?: Date;
}

class VehicleInventory extends Model<VehicleInventoryAttributes> implements VehicleInventoryAttributes {
    public id!: number;
    public plate!: string;
    public trunkItems!: any[];
    public gloveboxItems!: any[];
    public trunkWeight!: number;
    public gloveboxWeight!: number;
    public maxTrunkWeight!: number;
    public maxGloveboxWeight!: number;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

VehicleInventory.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        plate: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        trunkItems: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: [],
        },
        gloveboxItems: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: [],
        },
        trunkWeight: {
            type: DataTypes.FLOAT,
            allowNull: false,
            defaultValue: 0.0,
        },
        gloveboxWeight: {
            type: DataTypes.FLOAT,
            allowNull: false,
            defaultValue: 0.0,
        },
        maxTrunkWeight: {
            type: DataTypes.FLOAT,
            allowNull: false,
            defaultValue: 100.0, // Default trunk capacity
        },
        maxGloveboxWeight: {
            type: DataTypes.FLOAT,
            allowNull: false,
            defaultValue: 10.0, // Default glovebox capacity
        }
    },
    {
        sequelize,
        tableName: 'vehicle_inventories',
        timestamps: true,
    }
);

export { VehicleInventory };
