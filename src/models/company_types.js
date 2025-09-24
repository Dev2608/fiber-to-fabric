module.exports = function (sequelize, DataTypes) {
    var Company_types = sequelize.define(
      "company_types",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          company_type: {
              type : DataTypes.ENUM('sale', 'purchase', 'production'),
              allowNull : true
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
        tableName: "company_types",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return Company_types;
  };
  