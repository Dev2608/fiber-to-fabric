module.exports = (sequelize, DataTypes) => {
    const job_yarn_sale_return = sequelize.define(
      "job_yarn_sale_return",
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        yarn_sale_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        cartoons: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        kg: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        company_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        created_by: {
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
        deletedAt: {
          type: DataTypes.DATE,
          allowNull: true,
        },
      },
      {
        tableName: "job_yarn_sale_return",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    job_yarn_sale_return.associate = function (models) {
      job_yarn_sale_return.belongsTo(models.companies, {
        foreignKey: "company_id",
      });
  
      job_yarn_sale_return.belongsTo(models.users, {
        foreignKey: "created_by",
      });
  
      job_yarn_sale_return.belongsTo(models.yarn_sales, {
        foreignKey: "yarn_sale_id",
      });

      job_yarn_sale_return.hasOne(models.credit_notes, {
        foreignKey: "yarn_sale_retrun_id",
      })
    };
  
    return job_yarn_sale_return;
  };
  