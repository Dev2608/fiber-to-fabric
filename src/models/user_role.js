'use strict';
module.exports = (sequelize, DataTypes) => {
  const UserRole = sequelize.define('user_role', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER,
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    deletedAt : {
      type : DataTypes.DATE,
      allowNull : true
    },
  }, {
    tableName: 'user_role',
    freezeTableName: true,
    paranoid: true,
  });

  return UserRole;
};
