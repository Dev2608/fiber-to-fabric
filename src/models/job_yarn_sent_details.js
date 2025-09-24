module.exports = function (sequelize, DataTypes) {
    var job_yarn_sent_details = sequelize.define(
      "job_yarn_sent_details",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          job_yarn_sent_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          yarn_company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          current_stock: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          cartoon: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          kg: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          remaining_stock: {
            type: DataTypes.FLOAT,
            allowNull: false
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
        tableName: "job_yarn_sent_details",
        freezeTableName: true,
        paranoid: true,
      }
    );

    job_yarn_sent_details.associate = function(models) {
        job_yarn_sent_details.belongsTo(models.job_yarn_sent, {
            foreignKey: 'job_yarn_sent_id'
        })

        job_yarn_sent_details.belongsTo(models.yarn_stock_company, {
            foreignKey: 'yarn_company_id'
        })
    }
  
    return job_yarn_sent_details;
  };
  