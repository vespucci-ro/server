import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

export interface FotoStoryAttributes {
	id?: number;
	ownerId: number;
	mediaId: string;
	mediaUrl: string;
	text?: string | null;
	showClock?: boolean;
	location?: string | null;
	expiresAt: Date;
}

export class FotoStory extends Model<FotoStoryAttributes> implements FotoStoryAttributes {
	public id!: number;
	public ownerId!: number;
	public mediaId!: string;
	public mediaUrl!: string;
	public text!: string | null;
	public showClock!: boolean;
	public location!: string | null;
	public expiresAt!: Date;

	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

FotoStory.init(
	{
		id: {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true,
		},
		ownerId: {
			type: DataTypes.INTEGER,
			allowNull: false,
			field: 'owner_id',
		},
		mediaId: {
			type: DataTypes.STRING,
			allowNull: false,
			field: 'media_id',
		},
		mediaUrl: {
			type: DataTypes.STRING,
			allowNull: false,
			field: 'media_url',
		},
		text: {
			type: DataTypes.TEXT,
			allowNull: true,
			field: 'text',
		},
		showClock: {
			type: DataTypes.BOOLEAN,
			allowNull: false,
			defaultValue: false,
			field: 'show_clock',
		},
		location: {
			type: DataTypes.STRING,
			allowNull: true,
			field: 'location',
		},
		expiresAt: {
			type: DataTypes.DATE,
			allowNull: false,
			field: 'expires_at',
		},
	},
	{
		sequelize,
		tableName: 'fotogram_stories',
		timestamps: true,
	}
);
