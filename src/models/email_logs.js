'use strict' ;

module.exports = (sequelize, DataTypes) => {
    const email_logs = sequelize.define('email_logs', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      company_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      }, 
      email: {
        type: DataTypes.STRING,
        allowNull: false
      }, 
      status: {
        type: DataTypes.STRING,
        allowNull: false
      }, 
      response: {   
        type: DataTypes.STRING, 
        allowNull: true
      }, 
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      }
    }, {
      tableName: 'email_logs',
      freezeTableName: true,
      timestamps: true
    });
  
    return email_logs;
  };
  