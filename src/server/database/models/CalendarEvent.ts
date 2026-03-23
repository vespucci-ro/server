import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

export interface CalendarEventAttributes {
	id?: number;
	ownerId: number;
	title: string;
	description?: string;
	date: string; // YYYY-MM-DD
	startTime?: string; // HH:MM
	endTime?: string; // HH:MM
	color?: string;
	location?: string;
	reminder?: number; // minutes before
	createdAt?: Date;
	updatedAt?: Date;
}

export class CalendarEvent extends Model<CalendarEventAttributes> implements CalendarEventAttributes {
	public id!: number;
	public ownerId!: number;
	public title!: string;
	public description?: string;
	public date!: string;
	public startTime?: string;
	public endTime?: string;
	public color?: string;
	public location?: string;
	public reminder?: number;
	public readonly createdAt!: Date;
	public readonly updatedAt!: Date;
}

CalendarEvent.init(
	{
		id: {
			type: DataTypes.INTEGER,
			autoIncrement: true,
			primaryKey: true,
		},
		ownerId: {
			type: DataTypes.INTEGER,
			allowNull: false,
		},
		title: {
			type: DataTypes.STRING(255),
			allowNull: false,
		},
		description: {
			type: DataTypes.TEXT,
			allowNull: true,
		},
		date: {
			type: DataTypes.STRING(10), // YYYY-MM-DD
			allowNull: false,
		},
		startTime: {
			type: DataTypes.STRING(5), // HH:MM
			allowNull: true,
		},
		endTime: {
			type: DataTypes.STRING(5), // HH:MM
			allowNull: true,
		},
		color: {
			type: DataTypes.STRING(7), // #RRGGBB
			allowNull: true,
			defaultValue: '#ff3251',
		},
		location: {
			type: DataTypes.STRING(255),
			allowNull: true,
		},
		reminder: {
			type: DataTypes.INTEGER, // minutes before event
			allowNull: true,
		},
	},
	{
		sequelize,
		tableName: 'calendar_events',
		timestamps: true,
	}
);
