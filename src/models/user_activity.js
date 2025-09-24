module.exports = function (sequelize, DataTypes) {
    var User_activity = sequelize.define(
        "user_activity",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            user_id: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            company_id: {
                type: DataTypes.INTEGER,
                allowNull: true
            },
            deletedAt : {
                type : DataTypes.DATE,
                allowNull : true
              },
            action: {
                type: DataTypes.STRING,
                allowNull: true
            },
            username: {
                type: DataTypes.STRING,
                allowNull: true
            },
            role_id: {
                type: DataTypes.STRING,
                allowNull: true
            },
            activity: {
                type: DataTypes.STRING,
                allowNull: true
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
            tableName: "user_activity",
            freezeTableName: true,
        paranoid: true,
        }
    );
  
    User_activity.associate = (models) => {
        User_activity.belongsTo(models.users, { foreignKey: "user_id" })
    }

    return User_activity;
};
