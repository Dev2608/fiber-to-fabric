module.exports = function (sequelize, DataTypes) {
    var yarn_company_name_list = sequelize.define(
      "yarn_company_name_list",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          yarn_company_name: {
            type: DataTypes.STRING,
            allowNull: false,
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
        tableName: "yarn_company_name_list",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return yarn_company_name_list;
  };
  