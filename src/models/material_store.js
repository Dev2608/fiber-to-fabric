module.exports = function (sequelize, DataTypes) {
    var material_store = sequelize.define(
    "material_store",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          particular_name: {
            type: DataTypes.STRING,
            allowNull: true
          },
          total: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          in_use: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          empty: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          createdAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW
          },
          deletedAt: {
            type: DataTypes.DATE,
            allowNull: true
          },
          updatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW
          }
      },
      {
        tableName: "material_store",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return material_store;
  };
  