import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const GasStation = sequelize.define(
	'GasStation',
	{
		id: {
			type: DataTypes.INTEGER,
			primaryKey: true,
			autoIncrement: true
		},
		name: {
			type: DataTypes.STRING,
			allowNull: false,
			defaultValue: 'Gas Station'
		},
		position: {
			type: DataTypes.JSONB,
			allowNull: false,
			defaultValue: { x: 0, y: 0, z: 0 }
		},
		ownerRgscId: {
			type: DataTypes.INTEGER,
			allowNull: true,
			defaultValue: null
		},
		salePrice: {
			type: DataTypes.FLOAT,
			allowNull: false,
			defaultValue: 1000000
		},
		pricePerLiter: {
			type: DataTypes.FLOAT,
			allowNull: false,
			defaultValue: 25
		},
		storageLiters: {
			type: DataTypes.FLOAT,
			allowNull: false,
			defaultValue: 10000
		},
		storageCapacityLiters: {
			type: DataTypes.FLOAT,
			allowNull: false,
			defaultValue: 10000
		},
		treasuryBalance: {
			type: DataTypes.FLOAT,
			allowNull: false,
			defaultValue: 0
		},
		isActive: {
			type: DataTypes.BOOLEAN,
			allowNull: false,
			defaultValue: true
		}
	},
	{
		tableName: 'gas_stations',
		timestamps: false
	}
);
