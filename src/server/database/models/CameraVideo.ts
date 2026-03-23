import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

export interface CameraVideoAttributes {
	id?: number;
	ownerId: number;
	videoId: string;
	timestamp: Date;
}

export class CameraVideo extends Model<CameraVideoAttributes> implements CameraVideoAttributes {
	public id!: number;
	public ownerId!: number;
	public videoId!: string;
	public timestamp!: Date;

	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

CameraVideo.init(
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
		videoId: {
			type: DataTypes.STRING,
			allowNull: false,
			unique: true,
			field: 'video_id',
		},
		timestamp: {
			type: DataTypes.DATE,
			allowNull: false,
			defaultValue: DataTypes.NOW,
		},
	},
	{
		sequelize,
		tableName: 'camera_videos',
		timestamps: true,
	}
);
