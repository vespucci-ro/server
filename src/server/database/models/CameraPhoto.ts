import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

export interface CameraPhotoAttributes {
	id?: number;
	ownerId: number;
	photoId: string; // Unique identifier for the photo file
	timestamp: Date;
}

export class CameraPhoto extends Model<CameraPhotoAttributes> implements CameraPhotoAttributes {
	public id!: number;
	public ownerId!: number;
	public photoId!: string;
	public timestamp!: Date;

	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

CameraPhoto.init(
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
		photoId: {
			type: DataTypes.STRING,
			allowNull: false,
			unique: true,
			field: 'photo_id',
		},
		timestamp: {
			type: DataTypes.DATE,
			allowNull: false,
			defaultValue: DataTypes.NOW,
		},
	},
	{
		sequelize,
		tableName: 'camera_photos',
		timestamps: true,
	}
);
