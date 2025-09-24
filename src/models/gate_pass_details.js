module.exports = function (sequelize, DataTypes) {
    var Gate_pass_details = sequelize.define(
      "gate_pass_details",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          gate_pass_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          particular: {
            type: DataTypes.STRING,
            allowNull: false
          },
          piece: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          quality: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          problem_in_material: {
            type: DataTypes.TEXT,
            allowNull: true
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
        tableName: "gate_pass_details",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return Gate_pass_details;
  };
  