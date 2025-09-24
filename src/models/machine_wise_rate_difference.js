module.exports = function (sequelize, DataTypes) {
    var machine_wise_rate_difference = sequelize.define(
      "machine_wise_rate_difference",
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
          machine_no: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          rate: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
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
        tableName: "machine_wise_rate_difference",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return machine_wise_rate_difference;
  };
  