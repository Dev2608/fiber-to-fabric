module.exports = function (sequelize, DataTypes) {
    var non_pasarela_beams = sequelize.define(
      "non_pasarela_beams",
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
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          machine_name: {
            type: DataTypes.STRING,
            allowNull: false
          },
          quality_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          employee_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          beam_type: {
            type: DataTypes.STRING,
            allowNull: false
          },
          quality_group : {
            type: DataTypes.STRING,
            allowNull: false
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
        tableName: "non_pasarela_beams",
        freezeTableName: true,
        paranoid: true,
      }
    );

    non_pasarela_beams.associate = function (models) {
      non_pasarela_beams.hasMany(models.non_pasarela_beam_details, {
        foreignKey: "non_pasarela_beam_id",
      })
    }
  
    return non_pasarela_beams;
  };
  