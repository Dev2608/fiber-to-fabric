module.exports = function (sequelize, DataTypes) {
    var User_attendance_reports = sequelize.define(
      "user_attendance_reports",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          machine_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          absent_employee_count: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          attendance_date: {
            type: DataTypes.DATEONLY,
            allowNull: true
          },
          shift: {
            type: DataTypes.ENUM("day", "night"),
            allowNull: true,
            defaultValue: "day"
          },
          report_no: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          is_confirm: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          confirmedAt: {
            type: DataTypes.DATE,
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
      },
      {
        tableName: "user_attendance_reports",
        freezeTableName: true,
        paranoid: true,
      }
    );


    User_attendance_reports.associate = (models) => {

        User_attendance_reports.hasMany(models.report_absentees, {
            foreignKey: "attendance_report_id",
            sourceKey: "id"
        });
        User_attendance_reports.belongsTo(models.companies, {
            foreignKey: "company_id",
            sourceKey: "id"
        })
        User_attendance_reports.belongsTo(models.machines, {
            foreignKey: "machine_id",
            sourceKey: "id"
        })
        User_attendance_reports.belongsTo(models.users, {
            foreignKey: "created_by",
            sourceKey: "id"
        })
    }
  
    return User_attendance_reports;
  };
  