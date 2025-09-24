module.exports = function (sequelize, DataTypes) {
    var Yarn_order_advances = sequelize.define(
      "yarn_order_advances",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          yarn_order_id: {
            allowNull: true,
            type: DataTypes.INTEGER
          },
          company_id: {
            allowNull: true,
            type: DataTypes.INTEGER
          },
          bank_name: {
            type: DataTypes.STRING
          },
          supplier_id: {
            allowNull: true,
            type: DataTypes.INTEGER
          },
          cheque_no: {
            allowNull: true,
            type: DataTypes.STRING
          },
          advance_amount: {
            allowNull: true,
            type: DataTypes.DECIMAL(10, 2)
          },
          remaining_amount: {
            allowNull: true,
            type: DataTypes.DECIMAL(10, 2)
          },
          status: {
            allowNull: true,
            type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED', 'COMPLETED'),
            deaultValue: 'PENDING'         
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          created_by: {
            allowNull: false,
            type: DataTypes.INTEGER
          },
          bank_id: {
            allowNull: true,
            type: DataTypes.INTEGER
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
        tableName: "yarn_order_advances",
        freezeTableName: true,
        paranoid: true,
      }
    );
  

    Yarn_order_advances.associate = (models) => {
      Yarn_order_advances.belongsTo(models.yarn_orders, {
        foreignKey: "yarn_order_id"
      })
      Yarn_order_advances.belongsTo(models.companies, {
        foreignKey: "company_id"
      })
      Yarn_order_advances.belongsTo(models.users, {
        foreignKey: "supplier_id", as : "supplier"
      })
      Yarn_order_advances.belongsTo(models.company_bank_details, {
        foreignKey: "bank_id",
      })
    }
    return Yarn_order_advances;
  };
  