module.exports = function (sequelize, DataTypes) {
    var main_modules = sequelize.define(
      "main_modules",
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
            defaultValue: new Date(),
          },
      },
      {
        tableName: "main_modules",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    main_modules.associate = (models) => {
        main_modules.hasMany(models.sub_modules, { foreignKey: "main_module_id" });
    }
    return main_modules;
  };
  