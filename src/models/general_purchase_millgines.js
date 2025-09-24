module.exports = function (sequelize, DataTypes) {
    var general_purchase_millgines = sequelize.define(
      "general_purchase_millgines",
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        general_purchase_entry_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        code: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        description: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        hsn_code: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        pis: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        quantity: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        rate: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        gst: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        amount: {
          type: DataTypes.DECIMAL,
          allowNull: true,
        },
        used_quantity : {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        used_pis : {
          type: DataTypes.FLOAT,
          allowNull: true,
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
        tableName: "general_purchase_millgines",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    general_purchase_millgines.associate = function (models) {
      general_purchase_millgines.belongsTo(models.general_purchase_entries, { foreignKey: "general_purchase_entry_id" });
    };
  
    return general_purchase_millgines;
  };
  