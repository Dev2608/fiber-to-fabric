module.exports = function (sequelize, DataTypes) {
    var Machines = sequelize.define(
      "machines",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          machine_type: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          machine_name: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          no_of_machines: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          no_of_employees: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          machine_name_id : {
            type : DataTypes.INTEGER,
            allowNull : true
          },
          is_active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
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
        tableName: "machines",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    Machines.associate = (models) => {
        Machines.belongsTo(models.companies , { foreignKey : "company_id" })
    }
    return Machines;
  };
  