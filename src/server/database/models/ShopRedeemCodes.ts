import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const ShopRedeemCode = sequelize.define('ShopRedeemCode', {
	id: {
		type: DataTypes.INTEGER,
		primaryKey: true,
		autoIncrement: true
	},
	code: {
		type: DataTypes.STRING,
		allowNull: false,
		unique: true
	},
	vcValue: {
		type: DataTypes.INTEGER,
		allowNull: false,
		defaultValue: 0
	},
	createdByRgscId: {
		type: DataTypes.INTEGER,
		allowNull: false
	},
	usedByRgscId: {
		type: DataTypes.INTEGER,
		allowNull: true,
		defaultValue: null
	},
	usedAt: {
		type: DataTypes.DATE,
		allowNull: true,
		defaultValue: null
	},
	isActive: {
		type: DataTypes.BOOLEAN,
		allowNull: false,
		defaultValue: true
	}
}, {
	tableName: 'shop_redeem_codes',
	timestamps: true,
	createdAt: 'created_at',
	updatedAt: 'updated_at'
});
