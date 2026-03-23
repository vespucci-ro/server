import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

export interface FotoProfileAttributes {
	id?: number;
	ownerId: number;
	username: string;
	displayName: string;
	verified?: boolean;
	muteDms?: boolean;
	bio?: string | null;
	avatarMediaId?: string | null;
	avatarUrl?: string | null;
}

export class FotoProfile extends Model<FotoProfileAttributes> implements FotoProfileAttributes {
	public id!: number;
	public ownerId!: number;
	public username!: string;
	public displayName!: string;
	public verified!: boolean;
	public muteDms!: boolean;
	public bio!: string | null;
	public avatarMediaId!: string | null;
	public avatarUrl!: string | null;

	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

FotoProfile.init(
	{
		id: {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true,
		},
		ownerId: {
			type: DataTypes.INTEGER,
			allowNull: false,
			unique: true,
			field: 'owner_id',
		},
		username: {
			type: DataTypes.STRING,
			allowNull: true,
			unique: true,
			field: 'username',
		},
		displayName: {
			type: DataTypes.STRING,
			allowNull: false,
			field: 'display_name',
		},
		verified: {
			type: DataTypes.BOOLEAN,
			allowNull: false,
			defaultValue: false,
			field: 'verified',
		},
		muteDms: {
			type: DataTypes.BOOLEAN,
			allowNull: false,
			defaultValue: false,
			field: 'mute_dms',
		},
		bio: {
			type: DataTypes.TEXT,
			allowNull: true,
		},
		avatarMediaId: {
			type: DataTypes.STRING,
			allowNull: true,
			field: 'avatar_media_id',
		},
		avatarUrl: {
			type: DataTypes.STRING,
			allowNull: true,
			field: 'avatar_url',
		},
	},
	{
		sequelize,
		tableName: 'fotogram_profiles',
		timestamps: true,
	}
);
