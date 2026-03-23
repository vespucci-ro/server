import { DataTypes } from "sequelize";
import { sequelize } from "..";

export const TruckingStats = sequelize.define('TruckingStats', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        field: 'user_id'
    },
    deliveriesCompleted: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'deliveries_completed'
    },
    totalEarned: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'total_earned'
    }
}, {
    tableName: 'TruckingStats',
    timestamps: true
});
