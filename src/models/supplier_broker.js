module.exports = function (sequelize, DataTypes) {
    var Supplier_broker = sequelize.define(
      "supplier_broker",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          company_id : {
            type : DataTypes.INTEGER,
            allowNull : true
          },
          supplier_id  :{
            type: DataTypes.INTEGER, 
            allowNull: true
          },
          broker_id: {
            type: DataTypes.INTEGER,
            allowNull: true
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
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
      },
      {
        tableName: "supplier_broker",
        freezeTableName: true,
        paranoid: true,
      }
    );

    Supplier_broker.associate = function (models){
        Supplier_broker.belongsTo(models.companies, {
            foreignKey: "company_id",
        }) ; 
        Supplier_broker.belongsTo(models.users, {
            foreignKey: "supplier_id", 
            as: "supplier"
        }); 
        Supplier_broker.belongsTo(models.users, {
            foreignKey: "broker_id", 
            as: "broker"
        })
    }
    return Supplier_broker;
  };
  