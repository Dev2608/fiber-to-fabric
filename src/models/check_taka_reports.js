module.exports = function (sequelize, DataTypes) {
    var Check_taka_reports = sequelize.define(
      "check_taka_reports",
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
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          employee_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          employee_name: {
            type: DataTypes.STRING,
            allowNull: true
          },
          machine_name: {
            type: DataTypes.STRING,
            allowNull: false
          },
          machine_no: {
            type: DataTypes.STRING,
            allowNull: false
          },
          quality_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          taka_no: {
            type: DataTypes.STRING,
            allowNull: false
          },
          problem: {
            type: DataTypes.TEXT,
            allowNull: true
          },
          fault: {
            type: DataTypes.TEXT,
            allowNull: true
          },
          is_solved: {
            type: DataTypes.BOOLEAN,
            allowNull: true
          },
          solved_notes : {
            type: DataTypes.TEXT,
            allowNull: true
          },
          solvedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue : DataTypes.NOW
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
        tableName: "check_taka_reports",
        freezeTableName: true,
        paranoid: true,
      }
    );

    Check_taka_reports.associate = function (models) {
      Check_taka_reports.belongsTo(models.users, { foreignKey: "employee_id", as : "employee" });
      Check_taka_reports.belongsTo(models.users, { foreignKey: "created_by" });
      Check_taka_reports.belongsTo(models.inhouse_quality, { foreignKey: "quality_id" });
    }
  
    return Check_taka_reports;
  };
  