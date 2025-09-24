module.exports = function (sequelize, DataTypes) {
    var wastage_task_log = sequelize.define(
        "wastage_task_log",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            task_id: {
                allowNull: false,
                type: DataTypes.INTEGER
            },
            status: {
                allowNull: false,
                type: DataTypes.ENUM('pending', 'in_progress', 'completed')
            },
            changedAt: {
                allowNull: false,
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW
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
            tableName: "wastage_task_log",
            freezeTableName: true,
        paranoid: true,
        }
    );

    wastage_task_log.associate = function (models) {
        wastage_task_log.belongsTo(models.wastage_report_tasks, {
            foreignKey: "task_id",
        });

    }
        
  
    return wastage_task_log;
  };
  