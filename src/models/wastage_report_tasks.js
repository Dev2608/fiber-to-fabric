module.exports = function (sequelize, DataTypes) {
    var wastage_report_tasks = sequelize.define(
      "wastage_report_tasks",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          created_by: {
            type: DataTypes.STRING,
            allowNull: true
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          status : {
            type: DataTypes.ENUM('pending','completed','in_progress'),
            defaultValue: 'pending',
            allowNull: true
          },
          assign_time: {
            type: DataTypes.DATE,
            allowNull: true
          },
          machine_type: {
            type: DataTypes.STRING,
            allowNull: true
          },
          floor: {
            type: DataTypes.STRING,
            allowNull: true
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          is_every_day_task: {
            type: DataTypes.BOOLEAN,
            allowNull: true
          },
          notes: {
            type: DataTypes.TEXT,
            allowNull: true
          },
          monday: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          tuesday: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          wednesday: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          thursday: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          friday: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          saturday: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          sunday: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          everyday: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          machine_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          machine_name: {
            type: DataTypes.STRING,
            allowNull: true
          },
          machine_from: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          machine_to: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          comment: {
            type: DataTypes.TEXT,
            allowNull: true
          },
          wastage: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          wastage_percent: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          user_id: {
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
      },
      {
        tableName: "wastage_report_tasks",
        freezeTableName: true,
        paranoid: true,
      }
    );

    wastage_report_tasks.associate = function (models) {
        wastage_report_tasks.belongsTo(models.users, { foreignKey: "user_id" });
        wastage_report_tasks.hasMany(models.wastage_task_log, { foreignKey: "task_id" });
    }
  
    return wastage_report_tasks;
  };
  