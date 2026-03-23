import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const ShopPurchase = sequelize.define('ShopPurchase', {
	id: {
		type: DataTypes.INTEGER,
		primaryKey: true,
		autoIncrement: true
	},
	buyerRgscId: {
		type: DataTypes.INTEGER,
		allowNull: false
	},
	buyerAccountId: {
		type: DataTypes.INTEGER,
		allowNull: true,
		defaultValue: null
	},
	productId: {
		type: DataTypes.INTEGER,
		allowNull: false
	},
	productClass: {
		type: DataTypes.STRING,
		allowNull: false
	},
	vcPrice: {
		type: DataTypes.INTEGER,
		allowNull: false,
		defaultValue: 0
	},
	status: {
		type: DataTypes.STRING,
		allowNull: false,
		defaultValue: 'completed'
	},
	meta: {
		type: DataTypes.JSONB,
		allowNull: false,
		defaultValue: {}
	}
}, {
	tableName: 'shop_purchases',
	timestamps: true,
	createdAt: 'created_at',
	updatedAt: 'updated_at'
});
