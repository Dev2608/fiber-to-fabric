module.exports = function (sequelize, DataTypes) {
    var task_assignments_log = sequelize.define(
        "task_assignments_log",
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
            deletedAt : {
                type : DataTypes.DATE,
                allowNull : true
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
        },
        {
            tableName: "task_assignments_log",
            freezeTableName: true,
        paranoid: true,
        }
    );

    return task_assignments_log;
};
