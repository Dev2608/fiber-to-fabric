'use strict';

module.exports = (sequelize, DataTypes) => {
  const beam_sale = sequelize.define('beam_sale', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    created_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      company_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      supplier_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      vehicle_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      challan_no: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      machine_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      beam_type: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      quality_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      enter_weight: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      total_meter: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      is_paid : {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      bill_status : {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: 'pending'
      },
      is_delivery : {
        type : DataTypes.BOOLEAN,
        allowNull : false,
        defaultValue : false
      },
      delivery_date : {
        type : DataTypes.DATE,
        allowNull : true
      },
      metadata : {
        type : DataTypes.TEXT,
        allowNull : true
      }
  }, {
    tableName: 'beam_sale',
    freezeTableName: true,
    paranoid: true,
  });

  beam_sale.associate = function(models) {
    beam_sale.hasMany(models.beam_sale_detail, { foreignKey: 'beam_sale_id' });
    beam_sale.hasMany(models.beam_sale_warp_deniers, { foreignKey: 'beam_sale_id' });
    beam_sale.belongsTo(models.supplier, { foreignKey: 'supplier_id', targetKey : "user_id" });
    beam_sale.belongsTo(models.users, { foreignKey: 'vehicle_id', as : 'vehicle' });
    beam_sale.belongsTo(models.inhouse_quality, { foreignKey: 'quality_id' });
    beam_sale.belongsTo(models.users, { foreignKey: 'created_by' });
    beam_sale.hasOne(models.beam_sale_bill, { foreignKey: 'beam_sale_id' });
    beam_sale.belongsTo(models.companies, { foreignKey: "company_id" })
  };

  return beam_sale;
};
