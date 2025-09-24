module.exports = function (sequelize, DataTypes) {
    var Supervisors = sequelize.define(
      "supervisors",
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        user_id: {
            type: DataTypes.INTEGER,
            unique: true,
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
        supervisor_type: {
            type: DataTypes.ENUM('senior', 'super_senior'),
            allowNull: true,
            defaultValue: 'super_senior',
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
        tableName: "supervisors",
        freezeTableName: true,
        paranoid: true,
      }
    );

    Supervisors.associate = (models) => {
        Supervisors.belongsTo(models.users , { foreignKey: "user_id" })
        Supervisors.hasMany(models.supervisor_companies , { foreignKey: "user_id" , targetKey : "user_id" })
      }

    return Supervisors;
  };
  