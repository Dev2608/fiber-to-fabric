module.exports = function (sequelize, DataTypes) {
    var denier_wise_wastage_reports = sequelize.define(
      "denier_wise_wastage_reports",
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
          machine_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          yarn_stock_company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          wastage: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          notes: {
            type: DataTypes.STRING,
            allowNull: true
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: false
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
          is_confirm : {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
          }
      },
      {
        tableName: "denier_wise_wastage_reports",
        freezeTableName: true,
        paranoid: true,
      }
    );

    denier_wise_wastage_reports.associate = (models) => {
        denier_wise_wastage_reports.belongsTo(models.yarn_stock_company, {foreignKey : "yarn_stock_company_id"})
        denier_wise_wastage_reports.belongsTo(models.machines, {foreignKey : "machine_id"})
    }
  
    return denier_wise_wastage_reports;
  };
  