module.exports = function (sequelize, DataTypes) {
    const received_rework_taka = sequelize.define(
        "received_rework_taka",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            company_id: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            rework_challan_id : {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            machine_name: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            quality_id: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            taka_no: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            meter: {
                type: DataTypes.FLOAT,
                allowNull: true,
            },
            received_meter: {
                type: DataTypes.FLOAT,
                allowNull: true,
            },
            short: {
                type: DataTypes.FLOAT,
                allowNull: true,
            },
            received_weight: {
                type: DataTypes.FLOAT,
                allowNull: true,
            },
            average: {
                type: DataTypes.FLOAT,
                allowNull: true,
            },
            tp: {
                type: DataTypes.FLOAT,
                allowNull: true,
            },
            pis: {
                type: DataTypes.FLOAT,
                allowNull: true,
            },
            supplier_id: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            is_stock: {
                type: DataTypes.BOOLEAN,
                allowNull: true,
                defaultValue: false
            },
            last_production_weight : {
                type : DataTypes.FLOAT,
                allowNull : true
            },
            updatedAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            deletedAt: {
                type: DataTypes.DATE,
                allowNull: true,
            },
        },
        {
            tableName: "received_rework_taka",
            freezeTableName: true,
            paranoid: true,
        }
    );


    received_rework_taka.associate = function (models) {
        received_rework_taka.belongsTo(models.inhouse_quality, { foreignKey: 'quality_id' });
        received_rework_taka.belongsTo(models.supplier, { foreignKey: 'supplier_id', targetKey : "user_id" });
        received_rework_taka.belongsTo(models.companies, { foreignKey: 'company_id' });
        received_rework_taka.belongsTo(models.job_rework_challan_details, { foreignKey: 'taka_no', targetKey: 'taka_no' });
        received_rework_taka.belongsTo(models.job_rework_challan, { foreignKey: 'rework_challan_id' });
    };

    return received_rework_taka;
};
