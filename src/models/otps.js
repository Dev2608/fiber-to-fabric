module.exports = function (sequelize, DataTypes) {
    let OTP = sequelize.define('otps', {
      id: {
        type: DataTypes.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true
      },
      otp: {
        type: DataTypes.STRING,
        allowNull: false
      },
      reason: {                                                                                       
        type: DataTypes.STRING,
      },
      user_id: {
        type: DataTypes.STRING,
        allowNull: true
      },
      deletedAt : {
        type : DataTypes.DATE,
        allowNull : true
      },
    }, {
      tableName: 'otps',
      freezeTableName: true,
        paranoid: true,
    });
  
    return OTP;
  };
  