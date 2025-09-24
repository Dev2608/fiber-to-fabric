module.exports = function (sequelize, DataTypes) {
    var Wastage_sale_reports = sequelize.define(
      "wastage_sale_reports",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          particular: {
            type: DataTypes.STRING,
            allowNull: false
          },
          particular_type: {
            type: DataTypes.STRING,
            allowNull: false
          },
          pis: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          rate_par_pis: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          total: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          notes: {
            type: DataTypes.STRING,
            allowNull: true
          },
          cashbook_audit_id : {
            type: DataTypes.INTEGER,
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
          report_date: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue : DataTypes.NOW
          },
          update_cashbook: {
            type: DataTypes.BOOLEAN,
            defaultValue : 0,
            allowNull : true
          },
          deletedAt : {
            type: DataTypes.DATE,
            allowNull: true
          },
          deleted_by : {
            type: DataTypes.INTEGER,
            allowNull: true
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
          is_confirm : {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
          }
      },
      {
        tableName: "wastage_sale_reports",
        freezeTableName: true,
        paranoid: true,
        paranoid: true
      }
    );
  
    return Wastage_sale_reports;
  };
  