import { DataTypes } from "sequelize";
import { sequelize } from "..";

export const Outfit = sequelize.define('Outfit', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    accountId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    clothingData: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: {
            components: [],
            props: []
        }
    }
}, {
    tableName: 'Outfits',
    timestamps: true
});
