module.exports = function (sequelize, DataTypes) {
    var trading_quality = sequelize.define(
      "trading_quality",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          quality_name: {
            type: DataTypes.STRING,
            allowNull: true
          },
          quality_weight: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          quality_group: {
            type: DataTypes.STRING,
            allowNull: true
          },
          vat_hsn_no: {
            type: DataTypes.STRING,
            allowNull: true
          },
          machine_name: {
            type: DataTypes.STRING,
            allowNull: true
          },
          is_active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
          },
          company_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          created_by : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          production_type: {
            type: DataTypes.ENUM('taka(in house)', 'purchase/trading', 'job'),
            allowNull: false,
            defaultValue: 'purchase/trading'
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
        tableName: "trading_quality",
        freezeTableName: true,
        paranoid: true,
      }
    );
   
    return trading_quality;
  };
  