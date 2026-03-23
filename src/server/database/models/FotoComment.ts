import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

export interface FotoCommentAttributes {
	id?: number;
	postId: number;
	ownerId: number;
	text: string;
}

export class FotoComment extends Model<FotoCommentAttributes> implements FotoCommentAttributes {
	public id!: number;
	public postId!: number;
	public ownerId!: number;
	public text!: string;

	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

FotoComment.init(
	{
		id: {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true,
		},
		postId: {
			type: DataTypes.INTEGER,
			allowNull: false,
			field: 'post_id',
		},
		ownerId: {
			type: DataTypes.INTEGER,
			allowNull: false,
			field: 'owner_id',
		},
		text: {
			type: DataTypes.TEXT,
			allowNull: false,
		},
	},
	{
		sequelize,
		tableName: 'fotogram_comments',
		timestamps: true,
	}
);
