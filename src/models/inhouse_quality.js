module.exports = function (sequelize, DataTypes) {
    var Inhouse_quality = sequelize.define(
      "inhouse_quality",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          quality_name: {
            type: DataTypes.STRING,
            allowNull: true
          },
          quality_weight: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          need_quality_name_in_challan: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          quality_group: {
            type: DataTypes.STRING,
            allowNull: true
          },
          need_quality_group_in_challan: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          design_no: {
            type: DataTypes.STRING,
            allowNull: true
          },
          machine_name: {
            type: DataTypes.STRING,
            allowNull: true
          },
          vat_hsn_no: {
            type: DataTypes.STRING,
            allowNull: true
          },
          licence_meter: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          weight: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          need_weight_in_challan: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          weight_from: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          weight_to: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          production_rate: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          yarn_type: {
            type: DataTypes.ENUM('s/z', 's', 'z', 'zero'),
            allowNull: true
          },
          show_to_party_broker: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false,
          },
          weight_from: {
            type: DataTypes.FLOAT,
            allowNull: true,
          },
          weight_to: {
            type: DataTypes.FLOAT,
            allowNull: true,
          },
          production_rate: {
            type: DataTypes.FLOAT,
            allowNull: true,
          },
          yarn_type: {
            type: DataTypes.ENUM('s/z', 's', 'z', 'zero'),
            allowNull: true,
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          max_taka: {
            type: DataTypes.FLOAT,
            allowNull: true,
          },
          tpm_s: {
            type: DataTypes.FLOAT
          },
          tpm_z: {
            type: DataTypes.FLOAT
          },
          need_design_no_in_challan: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
          },
          per_day_production: {
            type: DataTypes.FLOAT,
            defaultValue: 0
          },
          require_non_pasarela_beam: {
            type: DataTypes.FLOAT,
            allowNull: true,
          },
          require_pasarela_beam: {
            type: DataTypes.FLOAT,
            allowNull: true,
          },
          is_active: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: true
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
        tableName: "inhouse_quality",
        freezeTableName: true,
        paranoid: true,
      }
    );
   
    Inhouse_quality.associate = function (models) {
      Inhouse_quality.hasMany(models.inhouse_weft_details, { foreignKey: "quality_id" });
      Inhouse_quality.hasMany(models.inhouse_waraping_details, { foreignKey: "quality_id" });
      Inhouse_quality.hasOne(models.inhouse_beam_rate, { foreignKey: "quality_id" });
      Inhouse_quality.hasMany(models.inhouse_production_type, { foreignKey: "quality_id" });
      Inhouse_quality.hasOne(models.opening_production_stocks, { foreignKey: "quality_id" });
    }

    return Inhouse_quality;
  };
  