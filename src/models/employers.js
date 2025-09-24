module.exports = function (sequelize, DataTypes) {
    var Employers = sequelize.define(
      "employers",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          user_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          salary_type: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          joining_date: {
            type: DataTypes.DATE,
            allowNull: false,
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          machineNo_from: {
            type: DataTypes.INTEGER,
          },
          machineNo_to: {
            type: DataTypes.INTEGER,
          },
          tds: {
            type: DataTypes.FLOAT,
          },
          salary : {
            type : DataTypes.INTEGER,
            allowNull : false,
            defaultValue : 0
          },
          per_attendance : {
           type : DataTypes.FLOAT,
           allowNull : true,
           defaultValue : 0
          },
          per_meter : {
            type : DataTypes.FLOAT,
            allowNull : true,
            defaultValue : 0
          },
          employee_type_id : {
            type : DataTypes.INTEGER,
            allowNull : true
          },
          shift : {
            type : DataTypes.ENUM('day','night'),
            allowNull : true,
            defaultValue : 'day'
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
        tableName: "employers",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    Employers.associate = (models) => {
      Employers.belongsTo(models.users , { foreignKey: "user_id" })
      Employers.belongsTo(models.companies , { foreignKey : "company_id" })
      Employers.belongsTo(models.employee_types , { foreignKey : "employee_type_id" })
    }
    return Employers;
  };
  