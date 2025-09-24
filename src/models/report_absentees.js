module.exports = function (sequelize, DataTypes) {
    var Report_absentees = sequelize.define(
      "report_absentees",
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
          attendance_report_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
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
        tableName: "report_absentees",
        freezeTableName: true,
        paranoid: true,
      }
    );
   
    Report_absentees.associate = (models) => {

        Report_absentees.belongsTo(models.user_attendance_reports , { foreignKey : "attendance_report_id" })
        Report_absentees.belongsTo(models.users , { foreignKey : "user_id" })
    }
    return Report_absentees;
  };
  