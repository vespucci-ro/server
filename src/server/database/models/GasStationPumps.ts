import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const GasStationPump = sequelize.define(
	'GasStationPump',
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
		pumpModel: {
			type: DataTypes.STRING,
			allowNull: false,
			defaultValue: 'unknown'
		},
		position: {
			type: DataTypes.JSONB,
			allowNull: false,
			defaultValue: { x: 0, y: 0, z: 0 }
		},
		dimension: {
			type: DataTypes.INTEGER,
			allowNull: false,
			defaultValue: 0
		}
	},
	{
		tableName: 'gas_station_pumps',
		timestamps: false
	}
);
