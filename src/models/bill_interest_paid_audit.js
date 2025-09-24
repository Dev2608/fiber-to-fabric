module.exports = function (sequelize, DataTypes) {
    var bill_interest_paid_audit = sequelize.define(
      "bill_interest_paid_audit",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          bill_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          model: {
            type: DataTypes.STRING,
            allowNull: true,
          },
          party_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          supplier_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          bill_no : {
            type: DataTypes.STRING,
            allowNull: true,
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
          },
          interest_amount : {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          cashbook_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          is_reverted : {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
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
        tableName: "bill_interest_paid_audit",
        freezeTableName: true,
        paranoid: true,
      }
    );

    bill_interest_paid_audit.associate = function (models) {
      bill_interest_paid_audit.belongsTo(models.users, {
        foreignKey: "created_by",
      });

      bill_interest_paid_audit.belongsTo(models.cashbook_audit, {
        foreignKey: "cashbook_id",
      });

      bill_interest_paid_audit.belongsTo(models.companies, {
        foreignKey: "company_id",
      });

      bill_interest_paid_audit.belongsTo(models.parties, {
        foreignKey: "party_id",
      })
    };
  
    return bill_interest_paid_audit;
  };
  