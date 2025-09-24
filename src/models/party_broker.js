module.exports = function (sequelize, DataTypes) {
    var Party_broker = sequelize.define(
      "party_broker",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          broker_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          party_id : {
            type: DataTypes.INTEGER,
            allowNull: false,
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
        tableName: "party_broker",
        freezeTableName: true,
        paranoid: true,
      }
    );

    Party_broker.associate = (models) => {
        Party_broker.belongsTo(models.users , { foreignKey: "party_id" , as : "party" })
        Party_broker.belongsTo(models.users , { foreignKey: "broker_id" , as : "broker" })
      }
  
    return Party_broker;
  };
  