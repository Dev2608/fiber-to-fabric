module.exports = function (sequelize, DataTypes) {
    var size_beam_order_details = sequelize.define(
      "size_beam_order_details",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          ends_or_tars: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          tpm: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          grade: {
            type: DataTypes.STRING,
            allowNull: false
          },
          meters: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          pano: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          remark: {
            type: DataTypes.STRING,
            allowNull: true
          },
          order_no: {
            type: DataTypes.STRING,
            allowNull: false
          },
          size_beam_order_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          beam_no : {
            type: DataTypes.STRING,
            allowNull: false
          },
          supplier_beam_no : {
            type: DataTypes.STRING,
            allowNull: true
          },
          taka: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          net_weight : {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          is_received : {
            type: DataTypes.BOOLEAN,
            defaultValue : 0,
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
        tableName: "size_beam_order_details",
        freezeTableName: true,
        paranoid: true,
      }
    );

    size_beam_order_details.associate = function (models) {
        size_beam_order_details.belongsTo(models.size_beam_orders, {
            foreignKey: "size_beam_order_id",
        });
    }
  
    return size_beam_order_details;
  };
  