import { DataTypes } from "sequelize";
import { sequelize } from "..";

export const Inventory = sequelize.define('Inventory', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    rgscid: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'accounts',
            key: 'rgscid'
        }
    },
    items: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: []
    },
    fastSlots: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: {}
    },
    maxWeight: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 50.0
    }
}, {
    tableName: 'inventories',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
        {
            fields: ['rgscid']
        }
    ]
});
