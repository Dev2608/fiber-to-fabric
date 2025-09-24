module.exports = function (sequelize, DataTypes) {
    var Assign_roll_reports = sequelize.define(
      "assign_roll_reports",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          type: {
            type: DataTypes.STRING,
            allowNull: false
          },
          user_id: {
            type: DataTypes.STRING,
            allowNull: false
          },
          tpm: {
            type: DataTypes.ENUM('s','z','zero'),
            allowNull: false
          },
          yarn_stock_company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          rolls: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          weight: {
            type: DataTypes.DECIMAL(10, 4), // Total 10 digits with 4 decimal places
            allowNull: false
          },
          notes: {
            type: DataTypes.TEXT,
            allowNull: true
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: false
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
        tableName: "assign_roll_reports",
        freezeTableName: true,
        paranoid: true,
      }
    );

    Assign_roll_reports.associate = function (models) {
        Assign_roll_reports.belongsTo(models.users, { foreignKey: "created_by" });
        Assign_roll_reports.belongsTo(models.yarn_stock_company, { foreignKey: "yarn_stock_company_id" });
        Assign_roll_reports.belongsTo(models.users, { foreignKey: "user_id", as : 'employee' });
    }
  
    return Assign_roll_reports;
  };
  