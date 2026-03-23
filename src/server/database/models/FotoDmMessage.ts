import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

export interface FotoDmMessageAttributes {
	id?: number;
	threadId: number;
	senderId: number;
	text: string;
	meta?: any;
}

export class FotoDmMessage extends Model<FotoDmMessageAttributes> implements FotoDmMessageAttributes {
	public id!: number;
	public threadId!: number;
	public senderId!: number;
	public text!: string;
	public meta!: any;

	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

FotoDmMessage.init(
	{
		id: {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true,
		},
		threadId: {
			type: DataTypes.INTEGER,
			allowNull: false,
			field: 'thread_id',
		},
		senderId: {
			type: DataTypes.INTEGER,
			allowNull: false,
			field: 'sender_id',
		},
		text: {
			type: DataTypes.TEXT,
			allowNull: false,
		},
		meta: {
			type: DataTypes.JSON,
			allowNull: true,
			field: 'meta',
		},
	},
	{
		sequelize,
		tableName: 'fotogram_dm_messages',
		timestamps: true,
		indexes: [
			{
				fields: ['thread_id'],
			},
		],
	}
);
