module.exports = function (sequelize, DataTypes) {
    var folding_mending_user_details = sequelize.define(
      "folding_mending_user_details",
      {
        id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            autoIncrement: true,
            primaryKey: true,
          },
          user_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          is_regular_per_taka: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
          },
          regular_rate: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
          },
          is_rework_per_taka: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
          },
          is_folding: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
          },
          rework_rate: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
          },
          from_taka_number: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          to_taka_number: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          createdAt: {
            type: DataTypes.DATE,
            allowNull: true,
          },
          updatedAt: {
            type: DataTypes.DATE,
            allowNull: true,
          },
          deletedAt: {
            type: DataTypes.DATE,
            allowNull: true,
          },
      },
      {
        tableName: "folding_mending_user_details",
        freezeTableName: true,
        paranoid: true,
      }
    );

    folding_mending_user_details.associate = function (models) {
      folding_mending_user_details.belongsTo(models.users, { foreignKey: "user_id" }); 
      folding_mending_user_details.belongsTo(models.companies, { foreignKey: "company_id" }); 
    };
  
    return folding_mending_user_details;
  };
  