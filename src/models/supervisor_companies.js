module.exports = function (sequelize, DataTypes) {
    var Supervisor_companies = sequelize.define(
      "supervisor_companies",
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          deletedAt : {
            type : DataTypes.DATE,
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
        tableName: "supervisor_companies",
        freezeTableName: true,
        paranoid: true,
      }
    );
     
    Supervisor_companies.associate = (models) => {
        Supervisor_companies.belongsTo(models.users , { foreignKey: "user_id" })
        Supervisor_companies.belongsTo(models.supervisors , { foreignKey: "user_id" , targetKey : "user_id" })
        Supervisor_companies.belongsTo(models.companies, { foreignKey : "company_id" , targetKey : "id"  })
      }
    return Supervisor_companies;
  };
  