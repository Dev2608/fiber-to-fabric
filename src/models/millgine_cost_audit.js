module.exports = function (sequelize, DataTypes) {
    var millgine_cost_audit = sequelize.define(
      "millgine_cost_audit",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          for_machine: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
          },
          code: {
            type: DataTypes.STRING,
            allowNull: true,
          },
          description : {
            type : DataTypes.STRING,
            allowNull : true
          },
          quantity: {
            type: DataTypes.FLOAT,
            allowNull: false,
          },
          pcs: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          amount: {
            type: DataTypes.FLOAT,
            allowNull: false,
          },
          remark: {
            type: DataTypes.TEXT,
            allowNull: true,
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: false,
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
            defaultValue: new Date(),
          },
      },
      {
        tableName: "millgine_cost_audit",
        freezeTableName: true,
        paranoid: true,
      }
    );

    millgine_cost_audit.associate = function (models) {
      millgine_cost_audit.belongsTo(models.users, {
        foreignKey: "created_by",
      })
    };
  
    return millgine_cost_audit;
  };
  