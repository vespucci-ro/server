import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

export interface FotoLikeAttributes {
	id?: number;
	postId: number;
	ownerId: number;
}

export class FotoLike extends Model<FotoLikeAttributes> implements FotoLikeAttributes {
	public id!: number;
	public postId!: number;
	public ownerId!: number;

	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

FotoLike.init(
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
	},
	{
		sequelize,
		tableName: 'fotogram_likes',
		timestamps: true,
		indexes: [
			{
				unique: true,
				fields: ['post_id', 'owner_id'],
			},
		],
	}
);
