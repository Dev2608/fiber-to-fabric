module.exports = function (sequelize, DataTypes) {
    var recevice_size_beam_return = sequelize.define(
      "recevice_size_beam_return",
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
          size_beam_order_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          receive_size_beam_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          supplier_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          beam_type: {
            type: DataTypes.STRING,
            allowNull: true,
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
        tableName: "recevice_size_beam_return",
        freezeTableName: true,
        paranoid: true,
      }
    );

    recevice_size_beam_return.associate = function (models) {
        recevice_size_beam_return.belongsTo(models.receive_size_beam, {
            foreignKey: "receive_size_beam_id",
        });
    }
  
    return recevice_size_beam_return;
  };
  