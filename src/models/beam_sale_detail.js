'use strict';

module.exports = (sequelize, DataTypes) => {
  const beam_sale_detail = sequelize.define('beam_sale_detail', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    beam_load_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    beam_sale_id: {
      type: DataTypes.INTEGER,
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
    is_return: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    beam_sale_return_id : {
      type: DataTypes.INTEGER,  
      allowNull: true
    },
    weight : {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    }
  }, {
    tableName: 'beam_sale_detail',
    freezeTableName: true,
    paranoid: true,
  });

  beam_sale_detail.associate = function(models) {
    beam_sale_detail.belongsTo(models.job_beam_sent, { foreignKey: 'beam_sale_id' });
    beam_sale_detail.belongsTo(models.loaded_beams, { foreignKey: 'beam_load_id' });
    beam_sale_detail.belongsTo(models.beam_sale_return, { foreignKey: 'beam_sale_return_id' });
  };

  return beam_sale_detail;
};
