module.exports = function (sequelize, DataTypes) {
    var Vehicle = sequelize.define(
      "vehicles",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          user_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          vehicleNo: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          vehicleName: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          rateType: {
            type: DataTypes.ENUM('perTaka', 'perMeter'),
            allowNull: false,
          },
          pricePerRate: {
            type: DataTypes.DECIMAL(10, 2), // Adjust the precision and scale as needed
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
        tableName: "vehicles",
        freezeTableName: true,
        paranoid: true,
      }
    );

    Vehicle.associate = (models) => {
      Vehicle.belongsTo(models.users , { foreignKey: "user_id" })
    }
  
    return Vehicle;
  };
  