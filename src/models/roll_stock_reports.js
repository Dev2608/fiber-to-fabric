module.exports = function (sequelize, DataTypes) {
    var roll_stock_reports = sequelize.define(
      "roll_stock_reports",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          report_date: {
            type: DataTypes.DATE,
            allowNull: false
          },
          yarn_stock_company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          yarn_type: {
            type: DataTypes.ENUM('s','z'),
            allowNull: false
          },
          roll_stock: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          weight_stock: {
            type: DataTypes.DECIMAL(10, 4), // Total 10 digits with 4 decimal places
            allowNull: false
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
      },
      {
        tableName: "roll_stock_reports",
        freezeTableName: true,
        paranoid: true,
      }
    );

    roll_stock_reports.associate = function (models) {
        roll_stock_reports.belongsTo(models.users, { foreignKey: "created_by" });
        roll_stock_reports.belongsTo(models.yarn_stock_company, { foreignKey: "yarn_stock_company_id" });
    }
  
    return roll_stock_reports;
  };
  