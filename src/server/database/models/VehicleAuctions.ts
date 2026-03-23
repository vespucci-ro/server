import { DataTypes } from "sequelize";
import { sequelize } from "..";

export const VehicleAuction = sequelize.define('VehicleAuction', {
	id: {
		type: DataTypes.INTEGER,
		primaryKey: true,
		autoIncrement: true
	},
	vehicleId: {
		type: DataTypes.INTEGER,
		allowNull: false
	},
	name: {
		type: DataTypes.STRING,
		allowNull: false
	},
	description: {
		type: DataTypes.TEXT,
		allowNull: false,
		defaultValue: ''
	},
	images: {
		type: DataTypes.JSONB,
		allowNull: false,
		defaultValue: []
	},
	previousOwnerId: {
		type: DataTypes.INTEGER,
		allowNull: true
	},
	previousOwnerName: {
		type: DataTypes.STRING,
		allowNull: true
	},
	createdById: {
		type: DataTypes.INTEGER,
		allowNull: true
	},
	status: {
		type: DataTypes.STRING,
		allowNull: false,
		defaultValue: 'upcoming'
	},
	startAt: {
		type: DataTypes.DATE,
		allowNull: false
	},
	endAt: {
		type: DataTypes.DATE,
		allowNull: false
	},
	minBid: {
		type: DataTypes.INTEGER,
		allowNull: false,
		defaultValue: 0
	},
	reservePrice: {
		type: DataTypes.INTEGER,
		allowNull: false,
		defaultValue: 0
	},
	bidIncrement: {
		type: DataTypes.INTEGER,
		allowNull: false,
		defaultValue: 1
	},
	buyoutPrice: {
		type: DataTypes.INTEGER,
		allowNull: false,
		defaultValue: 0
	},
	reserveMet: {
		type: DataTypes.BOOLEAN,
		allowNull: false,
		defaultValue: false
	},
	highestBid: {
		type: DataTypes.INTEGER,
		allowNull: false,
		defaultValue: 0
	},
	highestBidderRgscId: {
		type: DataTypes.INTEGER,
		allowNull: true
	},
	highestBidderName: {
		type: DataTypes.STRING,
		allowNull: true
	}
}, {
	tableName: 'vehicle_auctions',
	timestamps: true
});

export const VehicleAuctionBid = sequelize.define('VehicleAuctionBid', {
	id: {
		type: DataTypes.INTEGER,
		primaryKey: true,
		autoIncrement: true
	},
	auctionId: {
		type: DataTypes.INTEGER,
		allowNull: false
	},
	bidderRgscId: {
		type: DataTypes.INTEGER,
		allowNull: false
	},
	bidderName: {
		type: DataTypes.STRING,
		allowNull: false
	},
	amount: {
		type: DataTypes.INTEGER,
		allowNull: false
	}
}, {
	tableName: 'vehicle_auction_bids',
	timestamps: true
});
