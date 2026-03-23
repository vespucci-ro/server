import { DataTypes } from 'sequelize';
import { sequelize } from '..';

export const ShopProduct = sequelize.define('ShopProduct', {
	id: {
		type: DataTypes.INTEGER,
		primaryKey: true,
		autoIncrement: true
	},
	externalId: {
		type: DataTypes.STRING,
		allowNull: false,
		unique: true
	},
	title: {
		type: DataTypes.STRING,
		allowNull: false
	},
	description: {
		type: DataTypes.TEXT,
		allowNull: false,
		defaultValue: ''
	},
	details: {
		// Long-form rich text / markdown for the product detail view.
		// TEXT preserves all whitespace, newlines and non-ASCII characters.
		type: DataTypes.TEXT,
		allowNull: false,
		defaultValue: ''
	},
	class: {
		type: DataTypes.STRING,
		allowNull: false
	},
	vcPrice: {
		type: DataTypes.INTEGER,
		allowNull: false,
		defaultValue: 0
	},
	image: {
		type: DataTypes.STRING,
		allowNull: false,
		defaultValue: ''
	},
	colors: {
		type: DataTypes.JSONB,
		allowNull: false,
		defaultValue: {
			primary: '#ff3251',
			secondary: '#11131a',
			accent: '#ffffff'
		}
	},
	payload: {
		type: DataTypes.JSONB,
		allowNull: false,
		defaultValue: {}
	},
	isActive: {
		type: DataTypes.BOOLEAN,
		allowNull: false,
		defaultValue: true
	},
	sortOrder: {
		type: DataTypes.INTEGER,
		allowNull: false,
		defaultValue: 0
	}
}, {
	tableName: 'shop_products',
	timestamps: true,
	createdAt: 'created_at',
	updatedAt: 'updated_at'
});
