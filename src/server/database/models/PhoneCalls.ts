import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

export class PhoneCalls extends Model {
	public id!: number;
	public ownerId!: number;
	public phoneNumber!: string;
	public name!: string;
	public type!: 'incoming' | 'outgoing' | 'missed';
	public timestamp!: Date;

	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

PhoneCalls.init(
	{
		id: {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true,
		},
		ownerId: {
			type: DataTypes.INTEGER,
			allowNull: false,
			references: {
				model: 'accounts',
				key: 'id',
			},
		},
		phoneNumber: {
			type: DataTypes.STRING,
			allowNull: false,
		},
		name: {
			type: DataTypes.STRING,
			allowNull: true,
		},
		type: {
			type: DataTypes.ENUM('incoming', 'outgoing', 'missed'),
			allowNull: false,
		},
		timestamp: {
			type: DataTypes.DATE,
			allowNull: false,
			defaultValue: DataTypes.NOW,
		},
	},
	{
		sequelize,
		tableName: 'phone_calls',
		timestamps: true,
	}
);
