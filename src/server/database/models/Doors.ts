import { DataTypes } from 'sequelize';
import { sequelize } from '..';
//id, name, lock(int), position(x,y,z)(jsonb)
const Doors = sequelize.define(
	'Doors',
	{
		id: {
			type: DataTypes.INTEGER,
			primaryKey: true,
			autoIncrement: true
		},
		name: {
			type: DataTypes.STRING,
			allowNull: false,
			defaultValue: 'Usa'
		},
		lock: {
			type: DataTypes.INTEGER,
			allowNull: false,
			defaultValue: 0 // 0 = locked, 1 = unlocked
		},
		position: {
			type: DataTypes.JSONB,
			allowNull: false,
			defaultValue: {}
		},
		model: {
			type: DataTypes.STRING,
			allowNull: false
		},
		factionOrJob: {
			type: DataTypes.STRING,
			allowNull: true
		}
	},
	{
		timestamps: true,
		createdAt: 'created_at',
		updatedAt: 'updated_at'
	}
);

export default Doors;
