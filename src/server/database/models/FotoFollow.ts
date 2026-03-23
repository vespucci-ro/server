import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

export interface FotoFollowAttributes {
	id?: number;
	followerId: number;
	followeeId: number;
}

export class FotoFollow extends Model<FotoFollowAttributes> implements FotoFollowAttributes {
	public id!: number;
	public followerId!: number;
	public followeeId!: number;

	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

FotoFollow.init(
	{
		id: {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true,
		},
		followerId: {
			type: DataTypes.INTEGER,
			allowNull: false,
			field: 'follower_id',
		},
		followeeId: {
			type: DataTypes.INTEGER,
			allowNull: false,
			field: 'followee_id',
		},
	},
	{
		sequelize,
		tableName: 'fotogram_follows',
		timestamps: true,
		indexes: [
			{ unique: true, fields: ['follower_id', 'followee_id'] },
		],
	}
);
