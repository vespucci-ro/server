import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

export interface FotoPostAttributes {
	id?: number;
	ownerId: number;
	caption?: string | null;
	mediaIds: string[];
	mediaUrls: string[];
	mediaTypes: string[];
}

export class FotoPost extends Model<FotoPostAttributes> implements FotoPostAttributes {
	public id!: number;
	public ownerId!: number;
	public caption!: string | null;
	public mediaIds!: string[];
	public mediaUrls!: string[];
	public mediaTypes!: string[];

	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

FotoPost.init(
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
		caption: {
			type: DataTypes.TEXT,
			allowNull: true,
		},
		mediaIds: {
			type: DataTypes.JSON,
			allowNull: false,
			field: 'media_ids',
		},
		mediaUrls: {
			type: DataTypes.JSON,
			allowNull: false,
			field: 'media_urls',
		},
		mediaTypes: {
			type: DataTypes.JSON,
			allowNull: false,
			field: 'media_types',
		},
	},
	{
		sequelize,
		tableName: 'fotogram_posts',
		timestamps: true,
	}
);
