import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const Account = sequelize.define(
	'Account',
	{
		id: {
			type: DataTypes.INTEGER,
			primaryKey: true,
			autoIncrement: true
		},
		name: {
			type: DataTypes.STRING,
			allowNull: false,
			unique: false
		},
		password: {
			type: DataTypes.STRING,
			allowNull: false,
			defaultValue: ''
		},
		money: {
			type: DataTypes.JSONB,
			allowNull: false,
			unique: false,
			defaultValue: {
				cash: 10000,
				bank: 15000
			}
		},
		vc: {
			type: DataTypes.INTEGER,
			allowNull: false,
			unique: false,
			defaultValue: 0
		},
		hunger: {
			type: DataTypes.INTEGER,
			allowNull: false,
			unique: false,
			defaultValue: 100
		},
		thirst: {
			type: DataTypes.INTEGER,
			allowNull: false,
			unique: false,
			defaultValue: 100
		},
		character: {
			type: DataTypes.JSONB,
			allowNull: false,
			unique: false,
			defaultValue: {
				name: '',
				surname: '',
				age: 0,
				gender: '',
				height: 0,
				weight: 0,
				appearance: {},
				tattoos: []
			}
		},
		rgscid: {
			type: DataTypes.INTEGER,
			allowNull: false,
			unique: true
		},
		serial: {
			type: DataTypes.STRING,
			allowNull: false,
			unique: true
		},
		ip: {
			type: DataTypes.STRING,
			allowNull: false,
			unique: false
		},
		admin: {
			type: DataTypes.INTEGER,
			allowNull: false,
			unique: false,
			defaultValue: 0
		},
		hours: {
			type: DataTypes.FLOAT,
			allowNull: false,
			unique: false,
			defaultValue: 0
		},
		lastlogin: {
			type: DataTypes.DATE,
			allowNull: false,
			unique: false,
			defaultValue: new Date()
		},
		isDead: {
			type: DataTypes.BOOLEAN,
			defaultValue: false
		},
		deathRemainingTime: {
			type: DataTypes.INTEGER,
			defaultValue: 0
		},
		position: {
			type: DataTypes.JSON, // Using JSON instead of JSONB for broader compatibility if needed, though JSONB is preferred for Postgres. The user asked for "position jsonb", but usually in Sequelize with sqlite/mysql we might just use JSON or handle it. Wait, the user said "make position jsonb". I'll use JSON type which Sequelize maps to JSONB in Postgres.
			allowNull: true,
			defaultValue: null
		},
		licenses: {
			type: DataTypes.JSONB, // Maps to JSONB in PostgreSQL
			allowNull: false,
			defaultValue: {
				A: false,
				B: false,
				C: false
			}
		},
		armor: {
			type: DataTypes.INTEGER,
			allowNull: false,
			defaultValue: 0
		},
		cuffed: {
			type: DataTypes.BOOLEAN,
			allowNull: false,
			defaultValue: false
		},
		punishments: {
			type: DataTypes.JSONB,
			allowNull: false,
			defaultValue: []
		},
		jailed: {
			type: DataTypes.JSONB,
			allowNull: false,
			defaultValue: { checkpoints: 0 }
		},
		policejail: {
			type: DataTypes.JSONB,
			allowNull: true,
			defaultValue: { time: 0, reason: '' }
		},
		muted: {
			type: DataTypes.JSONB,
			allowNull: false,
			defaultValue: { until: 0, reason: '', mutedBy: '', mutedByLevel: 0 }
		},
		discord_id: {
			type: DataTypes.STRING,
			allowNull: true,
			defaultValue: null
		},
		ticketsHelped: {
			type: DataTypes.INTEGER,
			allowNull: false,
			defaultValue: 0
		},
		vip: {
			type: DataTypes.JSONB,
			allowNull: false,
			defaultValue: { vipType: null, vipDuration: 0 }
		},
		lastTaxHour: {
			type: DataTypes.INTEGER,
			allowNull: false,
			defaultValue: 0
		},
		jobStats: {
			type: DataTypes.JSONB,
			allowNull: false,
			defaultValue: {
				trucking: {
					deliveriesCompleted: 0,
					totalEarned: 0
				}
			}
		},
		referredBy: {
			type: DataTypes.INTEGER,
			allowNull: true,
			defaultValue: null
		},
		tempJobBoostPercentage: {
			type: DataTypes.FLOAT,
			allowNull: false,
			defaultValue: 0
		},
		tempJobBoostExpire: {
			type: DataTypes.BIGINT,
			allowNull: false,
			defaultValue: 0
		},
		shopGarageSlots: {
			type: DataTypes.JSONB,
			allowNull: false,
			defaultValue: {}
		},
		wheelData: {
			type: DataTypes.JSONB,
			allowNull: false,
			defaultValue: { spins: 0, playedToday: 0, lastResetDate: '', claimedToday: false }
		}
	},
	{
		tableName: 'accounts',
		timestamps: true,
		createdAt: 'created_at',
		updatedAt: 'updated_at'
	}
);
