module.exports = (sequelize, DataTypes) => {
    const passbook_particular_type = sequelize.define('passbook_particular_type', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      particular_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      head : {
        type: DataTypes.STRING,
        allowNull: true
      },
      is_cost_per_meter : {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      company_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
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
      head : {
        type: DataTypes.STRING,
        allowNull: true
      },
      is_main : {
        type: DataTypes.BOOLEAN,
        allowNull: true
      },
      label : {
        type: DataTypes.STRING,
        allowNull: true
      },
      is_cost_per_meter : {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    }, {
      tableName: 'passbook_particular_type',
      paranoid: true,
      timestamps: true,
    });
  
    return passbook_particular_type;
  };
  