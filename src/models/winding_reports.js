module.exports = function (sequelize, DataTypes) {
    var winding_drops_reports = sequelize.define(
      "winding_drops_reports",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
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
          cartoon_open: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          cops: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          weight: {
            type: DataTypes.DECIMAL(10, 4), 
            allowNull: false
          },
          total_weight: {
            type: DataTypes.DECIMAL(10, 4), 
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
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
      },
      {
        tableName: "winding_drops_reports",
        freezeTableName: true,
        paranoid: true,
      }
    );

    winding_drops_reports.associate = function (models) {
        winding_drops_reports.belongsTo(models.users, { foreignKey: "created_by" });
        winding_drops_reports.belongsTo(models.yarn_stock_company, { foreignKey: "yarn_stock_company_id" });
    }
  
    return winding_drops_reports;
  };
  