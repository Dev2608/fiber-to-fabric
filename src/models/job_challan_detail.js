module.exports = function (sequelize, DataTypes) {
    var job_challan_detail = sequelize.define(
      "job_challan_detail",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          taka_challan_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          taka_no: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          meter: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          weight: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          in_stock: {
            type: DataTypes.BOOLEAN,
            allowNull: true
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          sale_challan_id : {
            type: DataTypes.INTEGER,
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
        tableName: "job_challan_detail",
        freezeTableName: true,
        paranoid: true,
      }
    );

    job_challan_detail.associate = (models) => {
        job_challan_detail.belongsTo(models.job_taka_challan, { foreignKey: "taka_challan_id" });
        job_challan_detail.belongsTo(models.sale_challans, { foreignKey: "sale_challan_id" });
    }
  
    return job_challan_detail;
  };
  