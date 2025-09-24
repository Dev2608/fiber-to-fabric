module.exports = function (sequelize, DataTypes) {
    var Other_reports = sequelize.define(
      "other_reports",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          report_date: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue : DataTypes.NOW
          },
          notes: {
            type: DataTypes.TEXT,
            allowNull: true,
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
        tableName: "other_reports",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return Other_reports;
  };
  