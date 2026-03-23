import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

export interface FotoDmThreadAttributes {
	id?: number;
	participantA: number;
	participantB: number;
	lastMessage?: string | null;
	lastMessageAt?: Date | null;
}

export class FotoDmThread extends Model<FotoDmThreadAttributes> implements FotoDmThreadAttributes {
	public id!: number;
	public participantA!: number;
	public participantB!: number;
	public lastMessage!: string | null;
	public lastMessageAt!: Date | null;

	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

FotoDmThread.init(
	{
		id: {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true,
		},
		participantA: {
			type: DataTypes.INTEGER,
			allowNull: false,
			field: 'participant_a',
		},
		participantB: {
			type: DataTypes.INTEGER,
			allowNull: false,
			field: 'participant_b',
		},
		lastMessage: {
			type: DataTypes.TEXT,
			allowNull: true,
			field: 'last_message',
		},
		lastMessageAt: {
			type: DataTypes.DATE,
			allowNull: true,
			field: 'last_message_at',
		},
	},
	{
		sequelize,
		tableName: 'fotogram_dm_threads',
		timestamps: true,
		indexes: [
			{
				unique: true,
				fields: ['participant_a', 'participant_b'],
			},
			{
				fields: ['participant_a'],
			},
			{
				fields: ['participant_b'],
			},
		],
	}
);
