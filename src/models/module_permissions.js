module.exports = function (sequelize, DataTypes) {
    var module_permissions = sequelize.define(
      "module_permissions",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          sub_module_id: {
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
          user_permission: {
            type: DataTypes.JSON,
            allowNull: false,
            // get() {
            //   const value = this.getDataValue('user_permission');
            //   return value ? JSON.parse(value) : null;
            // },
            // set(value) {
            //   this.setDataValue('user_permission', JSON.stringify(value));
            // },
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
        tableName: "module_permissions",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    module_permissions.associate = (models) => {
        module_permissions.belongsTo(models.sub_modules, { foreignKey: "sub_module_id" });
    }
    return module_permissions;
  };
  