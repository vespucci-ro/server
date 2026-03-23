import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

export interface FotoStoryViewAttributes {
	id?: number;
	storyId: number;
	viewerId: number;
}

export class FotoStoryView extends Model<FotoStoryViewAttributes> implements FotoStoryViewAttributes {
	public id!: number;
	public storyId!: number;
	public viewerId!: number;

	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

FotoStoryView.init(
	{
		id: {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true,
		},
		storyId: {
			type: DataTypes.INTEGER,
			allowNull: false,
			field: 'story_id',
		},
		viewerId: {
			type: DataTypes.INTEGER,
			allowNull: false,
			field: 'viewer_id',
		},
	},
	{
		sequelize,
		tableName: 'fotogram_story_views',
		timestamps: true,
		indexes: [
			{ unique: true, fields: ['story_id', 'viewer_id'] },
			{ fields: ['story_id'] },
			{ fields: ['viewer_id'] },
		],
	}
);
