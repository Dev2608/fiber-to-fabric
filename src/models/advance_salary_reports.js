module.exports = function (sequelize, DataTypes) {
    var advance_salary_reports = sequelize.define(
      "advance_salary_reports",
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
            allowNull: false,
          },
          is_clear: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
          },
          salary_type: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          mobile_no: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
          },
          is_cash: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
          },
          remark: {
            type: DataTypes.TEXT,
            allowNull: true,
          },
          bank_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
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
        tableName: "advance_salary_reports",
        freezeTableName: true,
        paranoid: true,
      }
    );

    advance_salary_reports.associate = function (models) {
      advance_salary_reports.belongsTo(models.users, {
        foreignKey: "user_id",
      });
    };
  
    return advance_salary_reports;
  };
  