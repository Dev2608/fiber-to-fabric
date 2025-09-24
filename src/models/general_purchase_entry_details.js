module.exports = function (sequelize, DataTypes) {
    var general_purchase_entry_details = sequelize.define(
      "general_purchase_entry_detail",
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
        class: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        total: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        discount: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        sgst: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        cgst: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        total_gst: {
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
        tableName: "general_purchase_entry_details",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    general_purchase_entry_details.associate = function (models) {
      general_purchase_entry_details.belongsTo(models.general_purchase_entries, { foreignKey: "general_purchase_entry_id" });
    };
  
    return general_purchase_entry_details;
  };
  