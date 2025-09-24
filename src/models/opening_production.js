module.exports = function (sequelize, DataTypes) {
    var opening_production = sequelize.define(
      "opening_production",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          deliver_address: {
            type: DataTypes.STRING,
            allowNull: true
          },
          order_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          vehicle_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          challan_no: {
            type: DataTypes.STRING,
            allowNull: true
          },
          customer_gst: {
            type: DataTypes.STRING,
            allowNull: true
          },
          taka_no: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          meter: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          weight: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          machine_no: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          machine_name: {
            type: DataTypes.STRING,
            allowNull: true
          },
          status : {
            type : DataTypes.STRING,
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
        tableName: "opening_production",
        freezeTableName: true,
        paranoid: true,
      }
    );
  

    opening_production.associate = function (models) {
      opening_production.belongsTo(models.gray_orders, { foreignKey: "order_id" });

      opening_production.belongsTo(models.users, { foreignKey: "created_by" });

      opening_production.belongsTo(models.vehicles, { foreignKey: "vehicle_id", targetKey : "user_id" });
    }
    return opening_production;
  };
  