'use strict';

module.exports = (sequelize, DataTypes) => {
  const beam_sale_warp_deniers = sequelize.define('beam_sale_warp_deniers', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    inhouse_warp_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    beam_sale_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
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
  }, {
    tableName: 'beam_sale_warp_deniers',
    freezeTableName: true,
    paranoid: true,
  });

  beam_sale_warp_deniers.associate = function(models) {
    beam_sale_warp_deniers.belongsTo(models.job_beam_sent, { foreignKey: 'beam_sale_id', as: 'jobBeamSent' });
    beam_sale_warp_deniers.belongsTo(models.inhouse_waraping_details, { foreignKey: 'inhouse_warp_id' });
  };

  return beam_sale_warp_deniers;
};
