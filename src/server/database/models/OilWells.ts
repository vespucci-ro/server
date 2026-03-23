import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const OilWell = sequelize.define(
	'OilWell',
	{
		id: {
			type: DataTypes.INTEGER,
			primaryKey: true,
			autoIncrement: true
		},
		position: {
			type: DataTypes.JSONB,
			allowNull: false,
			defaultValue: { x: 0, y: 0, z: 0 }
		},
		working: {
			type: DataTypes.BOOLEAN,
			allowNull: false,
			defaultValue: true
		}
	},
	{
		tableName: 'oil_wells',
		timestamps: true
	}
);
