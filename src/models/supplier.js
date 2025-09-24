module.exports = function (sequelize, DataTypes) {
    var Supplier = sequelize.define(
      "supplier",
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
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          supplier_name: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          supplier_company: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          hsn_code: {
            type: DataTypes.STRING,
            allowNull: true,
          },
          broker_id: {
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
      },
      {
        tableName: "supplier",
        freezeTableName: true,
        paranoid: true,
      }
    );

    Supplier.associate = (models) => {
        Supplier.belongsTo(models.users, {foreignKey : "user_id"})
        Supplier.belongsTo(models.users, {foreignKey : "broker_id", as : "broker"})
        Supplier.hasMany(models.supplier_type , {foreignKey : "user_id", sourceKey : "user_id"})
      }

    return Supplier;
  };
  