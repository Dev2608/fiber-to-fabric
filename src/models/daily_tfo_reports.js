module.exports = function (sequelize, DataTypes) {
    var Daily_tfo_reports = sequelize.define(
      "daily_tfo_reports",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          machine_name: {
            type: DataTypes.STRING,
            allowNull: false
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          machine_no: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          motor_type: {
            type: DataTypes.ENUM('up', 'down'),
            allowNull: false
          },
          yarn_stock_company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          total_cops: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          per_cops_weight: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          total_cops_weight: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          yarn_type: {
            type: DataTypes.ENUM('s','z'),
            allowNull: false
          },
          load_date: {
            type: DataTypes.DATE,
            allowNull: false
          },
          task_description: {
            type: DataTypes.TEXT,
            allowNull: true
          },
          tpm: {
            type: DataTypes.STRING,
            allowNull: true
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
      },
      {
        tableName: "daily_tfo_reports",
        freezeTableName: true,
        paranoid: true,
      }
    );

    Daily_tfo_reports.associate = function (models) {
        Daily_tfo_reports.belongsTo(models.users, { foreignKey: "created_by" });
        Daily_tfo_reports.belongsTo(models.yarn_stock_company, { foreignKey: "yarn_stock_company_id" });
    }
  
    return Daily_tfo_reports;
  };
  