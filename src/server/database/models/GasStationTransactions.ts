import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const GasStationTransaction = sequelize.define(
	'GasStationTransaction',
	{
		id: {
			type: DataTypes.INTEGER,
			primaryKey: true,
			autoIncrement: true
		},
		gasStationId: {
			type: DataTypes.INTEGER,
			allowNull: false
		},
		type: {
			type: DataTypes.STRING,
			allowNull: false,
			defaultValue: 'REFUEL_SALE'
		},
		actorRgscId: {
			type: DataTypes.INTEGER,
			allowNull: true,
			defaultValue: null
		},
		liters: {
			type: DataTypes.FLOAT,
			allowNull: false,
			defaultValue: 0
		},
		unitPrice: {
			type: DataTypes.FLOAT,
			allowNull: false,
			defaultValue: 0
		},
		totalPrice: {
			type: DataTypes.FLOAT,
			allowNull: false,
			defaultValue: 0
		},
		meta: {
			type: DataTypes.JSONB,
			allowNull: false,
			defaultValue: {}
		}
	},
	{
		tableName: 'gas_station_transactions',
		timestamps: true,
		createdAt: 'created_at',
		updatedAt: false
	}
);
