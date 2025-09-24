module.exports = function (sequelize, DataTypes) {
    var gate_pass = sequelize.define(
      "gate_pass",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          sr_no: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          person_name: {
            type: DataTypes.STRING,
            allowNull: false
          },
          company_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          created_by : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          company_name: {
            type: DataTypes.STRING,
            allowNull: false
          },
          address: {
            type: DataTypes.TEXT,
            allowNull: false
          },
          gate_pass_date: {
            type: DataTypes.DATE,
            allowNull: false
          },
          is_returnable: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
          },
          status: {
            type: DataTypes.ENUM('received', 'pending'),
            allowNull: false,
            defaultValue: 'pending'
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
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
        tableName: "gate_pass",
        freezeTableName: true,
        paranoid: true
      }
    );


    gate_pass.associate = function (models) {
        gate_pass.hasMany(models.gate_pass_details, {
          foreignKey: "gate_pass_id"
        });
    }
  
    return gate_pass;
  };
  