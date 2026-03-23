import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../index';

interface ModifiedVehicleAttributes {
    id: number;
    plate: string;
    tuning: any;
}

interface ModifiedVehicleCreationAttributes extends Optional<ModifiedVehicleAttributes, 'id'> { }

export class ModifiedVehicle extends Model<ModifiedVehicleAttributes, ModifiedVehicleCreationAttributes> implements ModifiedVehicleAttributes {
    public id!: number;
    public plate!: string;
    public tuning!: any;
}

ModifiedVehicle.init({
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    plate: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    tuning: {
        type: DataTypes.JSONB,
        defaultValue: {}
    }
}, {
    sequelize,
    tableName: 'modified_vehicles'
});
