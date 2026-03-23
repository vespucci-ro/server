import { DataTypes } from "sequelize";
import { sequelize } from "..";

export const BankingTransaction = sequelize.define('BankingTransaction', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    sender_rgscId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    sender_name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    receiver_name: {
        type: DataTypes.STRING,
        allowNull: true
    },
    type: {
        type: DataTypes.STRING, // 'withdraw', 'deposit', 'transfer'
        allowNull: false
    },
    amount: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    description: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    tableName: 'banking_transactions',
    timestamps: true,
    updatedAt: false,
    createdAt: 'created_at',
    indexes: [
        {
            name: 'idx_transactions_sender_rgscId',
            fields: ['sender_rgscId']
        }
    ]
});
