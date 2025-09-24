module.exports = function (sequelize, DataTypes) {
    var Inhouse_beam_rate = sequelize.define(
      "inhouse_beam_rate",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          quality_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          pasaria_rate: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          is_taar_pasaria_rate: {
            type: DataTypes.BOOLEAN,
            allowNull: true
          },
          beam_maker_primary: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          is_meter_beam_maker_primary: {
            type: DataTypes.BOOLEAN,
            allowNull: true
          },
          beam_maker_secondary: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          is_meter_beam_maker_secondary: {
            type: DataTypes.BOOLEAN,
            allowNull: true
          },
          beam_pissing_secondary: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          is_taar_beam_pissing_secondary: {
            type: DataTypes.BOOLEAN,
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
        tableName: "inhouse_beam_rate",
        freezeTableName: true,
        paranoid: true,
      }
    );

    Inhouse_beam_rate.associate = function (models) {
      Inhouse_beam_rate.belongsTo(models.inhouse_quality, { foreignKey: "quality_id" });
    }
  
    return Inhouse_beam_rate;
  };
  