module.exports = function (sequelize, DataTypes) {
    var taka_tp_cuttings = sequelize.define(
        "taka_tp_cuttings",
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
            deletedAt: {
                type: DataTypes.DATE,
                allowNull: true,
            },
            created_by: {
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
            from_type: {
                type: DataTypes.ENUM('taka(inhouse)', 'purchase/trading', 'job'),
                allowNull: true,
            },
            to_type: {
                type: DataTypes.ENUM('taka(inhouse)', 'purchase/trading', 'job'),
                allowNull: true,
            },
            from_taka: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            to_taka: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            total_meter: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            total_weight: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            remark: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            from_taka_meter : {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            to_taka_meter : {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: true,
                defaultValue: DataTypes.NOW,
            },
            updatedAt: {
                type: DataTypes.DATE,
                allowNull: true,
                defaultValue: DataTypes.NOW,
            },
            is_taka_tp: {
                type: DataTypes.BOOLEAN,
                allowNull: true,
                defaultValue: false,
            },
            is_sample_cutting: {
                type: DataTypes.BOOLEAN,
                allowNull: true,
                defaultValue: false,
            },
            is_cut: {
                type: DataTypes.BOOLEAN,
                allowNull: true,
                defaultValue: false,
            },
            cut_pis: {
                type: DataTypes.BOOLEAN,
                allowNull: true,
                defaultValue: false,
            },
            status: {
                type: DataTypes.STRING,
                allowNull: true
            },
            sr_number : {
                type: DataTypes.STRING,
                allowNull: true
            },
            bill_status: {
                type: DataTypes.ENUM('pending', 'generated'),
                allowNull: true,
                defaultValue: 'pending' 
            }
        },
        {
            tableName: "taka_tp_cuttings",
            freezeTableName: true,
            paranoid: true,
        }
    );

    taka_tp_cuttings.associate = function (models) {
        taka_tp_cuttings.belongsTo(models.users, {
            foreignKey: "created_by",
            targetKey: "id",
        });

        taka_tp_cuttings.belongsTo(models.inhouse_quality, {
            foreignKey: "quality_id",
            targetKey: "id",
        });
    };

    return taka_tp_cuttings;
};
