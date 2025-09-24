module.exports = function (sequelize, DataTypes) {
    var Supplier_type = sequelize.define(
      "supplier_type",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          type: {
            type: DataTypes.ENUM('purchase/trading', 'job', 'yarn', 'other', 're-work'),
            allowNull: false,
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          user_id: {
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
        tableName: "supplier_type",
        freezeTableName: true,
        paranoid: true,
      }
    );

    Supplier_type.associate = (models) => {
        Supplier_type.belongsTo(models.users, {foreignKey : "user_id"})
        Supplier_type.belongsTo(models.supplier, {foreignKey : "user_id" })
    }
    return Supplier_type;
  };
  