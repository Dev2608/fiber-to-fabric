module.exports = function (sequelize, DataTypes) {
    var Task_assignments = sequelize.define(
        "task_assignments",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            user_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            company_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            deletedAt : {
                type : DataTypes.DATE,
                allowNull : true
              },
            assign_by: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            is_every_day_task: {
                type: DataTypes.BOOLEAN,
                allowNull: false
            },
            monday: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            },
            tuesday: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            },
            wednesday: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            },
            thursday: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            },
            friday: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            },
            saturday: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            },
            sunday: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            },
            everyday: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            },
            task_detail: {
                type: DataTypes.STRING,
                allowNull: false
            },
            achievement: {
                type: DataTypes.STRING,
                allowNull: true
            },
            status: {
                type: DataTypes.ENUM("PENDING", "PROGRESS" ,"COMPLETED"),
                defaultValue: "PENDING",
                allowNull: false
            },
            reason : {
                type : DataTypes.STRING,
                allowNull : true
            },
            assign_time : {
                type : DataTypes.STRING,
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
            tableName: "task_assignments",
            freezeTableName: true,
            paranoid: true,
        }
    );

    Task_assignments.associate = function (models) {

        Task_assignments.hasMany(models.task_assignments_log, {
            foreignKey: "task_id",
        });
        
    }

    return Task_assignments;
};
