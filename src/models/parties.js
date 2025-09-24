module.exports = function (sequelize, DataTypes) {
    var Party = sequelize.define(
      "parties",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          user_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          checker_name: {
            type: DataTypes.STRING,
            allowNull: true,
          },
          checker_number: {
            type: DataTypes.STRING,
            allowNull: true,
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          delivery_address: {
            type: DataTypes.TEXT,
            allowNull: true,
          },
          overdue_day_limit: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          due_day_limit_active: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: true
          },
          credit_limit: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
          },
          broker_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          company_name: {
            type: DataTypes.STRING,
            allowNull: true,
          },
          company_gst_number: {
            type: DataTypes.STRING,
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
      },
      {
        tableName: "parties",
        freezeTableName: true,
        paranoid: true,
      }
    );


    Party.associate = (models) => {
      Party.belongsTo(models.users, {
        foreignKey: "user_id",
      });


      Party.hasMany(models.party_broker, {
        foreignKey: "party_id",
        targetKey : "Party_id",
        as: "party_broker",
      })
    };
  
    return Party;
  };
  