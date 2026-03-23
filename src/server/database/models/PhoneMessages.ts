import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

export class PhoneMessages extends Model {
	public id!: number;
	public senderId!: number;
	public receiverId!: number;
	public senderPhone!: string;
	public receiverPhone!: string;
	public message!: string;
	public photoUrl?: string;
	public locationData?: string;
	public timestamp!: Date;
	public read!: boolean;

	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

PhoneMessages.init(
	{
		id: {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true,
		},
		senderId: {
			type: DataTypes.INTEGER,
			allowNull: false,
			references: {
				model: 'accounts',
				key: 'id',
			},
		},
		receiverId: {
			type: DataTypes.INTEGER,
			allowNull: false,
			references: {
				model: 'accounts',
				key: 'id',
			},
		},
		senderPhone: {
			type: DataTypes.STRING,
			allowNull: false,
		},
		receiverPhone: {
			type: DataTypes.STRING,
			allowNull: false,
		},
		message: {
			type: DataTypes.TEXT,
			allowNull: true,
		},
		photoUrl: {
			type: DataTypes.STRING,
			allowNull: true,
		},
		locationData: {
			type: DataTypes.TEXT,
			allowNull: true,
		},
		timestamp: {
			type: DataTypes.DATE,
			allowNull: false,
			defaultValue: DataTypes.NOW,
		},
		read: {
			type: DataTypes.BOOLEAN,
			allowNull: false,
			defaultValue: false,
		},
	},
	{
		sequelize,
		tableName: 'phone_messages',
		timestamps: true,
		indexes: [
			{ fields: ['senderId', 'receiverId'] },
			{ fields: ['receiverId', 'read'] },
			{ fields: ['timestamp'] },
		],
	}
);
