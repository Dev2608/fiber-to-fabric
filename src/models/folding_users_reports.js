module.exports = function (sequelize, DataTypes) {
    var folding_users_reports = sequelize.define(
        "folding_users_reports",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            user_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            inhouse_production_id : {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            taka_no: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            machine_name : {
                type: DataTypes.STRING,
                allowNull: false,
            },
            quality_id : {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            day_meter : {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue : 0,
            },
            night_meter : {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue : 0,
            },
            machine_no: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            beam_load_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            is_paid: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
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
            company_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            created_by: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
        },
        {
            tableName: "folding_users_reports",
            freezeTableName: true,
            paranoid: true,
        }
    );

    folding_users_reports.associate = function (models) {
        folding_users_reports.belongsTo(models.users, {
            foreignKey: "user_id",
        });
        folding_users_reports.belongsTo(models.inhouse_quality, {
            foreignKey: "quality_id",
        });
        folding_users_reports.belongsTo(models.inhouse_production, {
            foreignKey: "inhouse_production_id",
        });
        folding_users_reports.belongsTo(models.loaded_beams, {
            foreignKey: "beam_load_id",
        });
    };

    return folding_users_reports;
};
