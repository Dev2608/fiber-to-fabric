module.exports = function (sequelize, DataTypes) {
    var job_yarn_stock_report = sequelize.define(
      "job_yarn_stock_report",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          supplier_name: {
            type: DataTypes.STRING,
            allowNull : true
          },
          supervisor_id: {
            type: DataTypes.INTEGER,
            allowNull : true
          },
          machine_name: {
            type: DataTypes.STRING,
            allowNull : true
          },
          quality_id: {
            type: DataTypes.INTEGER,
            allowNull : true
          },
          gray_stock_meter: {
            type: DataTypes.INTEGER,
            allowNull : true
          },
          taka: {
            type: DataTypes.INTEGER,
            allowNull : true
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull : true
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull : true
          },
          yarn_stock_total_kg: {
            type: DataTypes.FLOAT,
            allowNull : true
          },
          remark: {
            type: DataTypes.STRING,
            allowNull : true
          },
          beam_stock: {
            type: DataTypes.FLOAT,
            allowNull : true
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
        tableName: "job_yarn_stock_report",
        freezeTableName: true,
        paranoid: true,
      }
    );

    job_yarn_stock_report.associate = (models) => {
        job_yarn_stock_report.belongsTo(models.users, {foreignKey : "supervisor_id" , as : "supervisor"})
        job_yarn_stock_report.belongsTo(models.inhouse_quality, {foreignKey : "quality_id"})
    }

    return job_yarn_stock_report;
  };
  