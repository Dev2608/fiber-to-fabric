module.exports = function (sequelize, DataTypes) {
    var sub_modules = sequelize.define(
      "sub_modules",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          name: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          label: {
            type: DataTypes.STRING,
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
        tableName: "sub_modules",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    sub_modules.associate = (models) => {
        sub_modules.hasMany(models.module_permissions, { foreignKey: "sub_module_id" });
    }
    return sub_modules;
  };
  