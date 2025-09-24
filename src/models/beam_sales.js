module.exports = function (sequelize, DataTypes) {
    var beam_sales = sequelize.define(
      "beam_sales",
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        company_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        challan_no: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        vehicle_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        supplier_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        machine_name: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        quality_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        warp_denier_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        beam_type: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        vehicle_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        bill_status: {
          type: DataTypes.ENUM("pending", "confirmed"),
          allowNull: true,
          defaultValue: "pending",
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
        tableName: "beam_sales",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return beam_sales;
  };
  