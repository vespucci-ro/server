import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../index';

export type PlantNeedType = 'water' | 'fertilizer';

interface TobaccoPlantAttributes {
    id: string;
    ownerRgscId: number | null;
    position: { x: number; y: number; z: number };
    dimension: number;
    progress: number;
    stage: number;
    isDead: boolean;
    readyToHarvest: boolean;
    activeNeedType: PlantNeedType | null;
    needDeadlineAt: Date | null;
    nextNeedAt: Date;
    lastWateredAt: Date | null;
    lastFertilizedAt: Date | null;
    plantedAt: Date;
    metadata: any;
    createdAt?: Date;
    updatedAt?: Date;
}

class TobaccoPlant extends Model<TobaccoPlantAttributes> implements TobaccoPlantAttributes {
    public id!: string;
    public ownerRgscId!: number | null;
    public position!: { x: number; y: number; z: number };
    public dimension!: number;
    public progress!: number;
    public stage!: number;
    public isDead!: boolean;
    public readyToHarvest!: boolean;
    public activeNeedType!: PlantNeedType | null;
    public needDeadlineAt!: Date | null;
    public nextNeedAt!: Date;
    public lastWateredAt!: Date | null;
    public lastFertilizedAt!: Date | null;
    public plantedAt!: Date;
    public metadata!: any;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

TobaccoPlant.init(
    {
        id: {
            type: DataTypes.STRING,
            primaryKey: true,
        },
        ownerRgscId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: null,
        },
        position: {
            type: DataTypes.JSONB,
            allowNull: false,
        },
        dimension: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
        },
        progress: {
            type: DataTypes.FLOAT,
            allowNull: false,
            defaultValue: 0,
        },
        stage: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1,
        },
        isDead: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        readyToHarvest: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        activeNeedType: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: null,
        },
        needDeadlineAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: null,
        },
        nextNeedAt: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        lastWateredAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: null,
        },
        lastFertilizedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: null,
        },
        plantedAt: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        metadata: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: {},
        },
    },
    {
        sequelize,
        tableName: 'tobacco_plants',
        timestamps: true,
    }
);

export { TobaccoPlant };
