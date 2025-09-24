module.exports = function (sequelize, DataTypes) {
    var Yarn_stock_reports = sequelize.define(
        "yarn_stock_reports",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            report_date: {
                type: DataTypes.DATE,
                allowNull: false,
            },
            yarn_company_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            cartoon: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            current_stock: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            require_stock: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            lot_no: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            created_by: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            is_confirm: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            confirmedAt : {
                type: DataTypes.DATE,
                allowNull: true
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            deletedAt : {
                type : DataTypes.DATE,
                allowNull : true
              },
            updatedAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
        },
        {
            tableName: "yarn_stock_reports",
            freezeTableName: true,
        paranoid: true,
        }
    );


    Yarn_stock_reports.associate = (models) => {
        Yarn_stock_reports.belongsTo(models.yarn_stock_company, {foreignKey : "yarn_company_id"})
      }

    return Yarn_stock_reports;
};
