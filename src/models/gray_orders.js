module.exports = function (sequelize, DataTypes) {
    var Gray_orders = sequelize.define(
      "gray_orders",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          machine_name: {
            type: DataTypes.STRING,
            allowNull: false
          },
          order_type: {
            type: DataTypes.ENUM('taka(inhouse)', 'purchase/trading', 'job'),
            allowNull: false
          },
          broker_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          party_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          quality_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          order_date: {
            type: DataTypes.DATE,
            allowNull: false
          },
          order_no: {
            type: DataTypes.STRING,
            allowNull: false
          },
          notes: {
            type: DataTypes.TEXT,
            allowNull: true
          },
          party_notes: {
            type: DataTypes.TEXT,
            allowNull: true
          },
          order_count_in: {
            type: DataTypes.ENUM('taka', 'meter', 'lot'),
            allowNull: true
          },
          weight: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          total_taka: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          rate: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          total_amount: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          total_lot: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          total_meter: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          amount: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          credit_days: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          delivered_taka: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          delivered_meter: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          pending_taka: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          pending_meter: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          status: {
            type: DataTypes.ENUM('pending', 'cancel', 'complete'),
            allowNull: true
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          supplier_name : {
            type: DataTypes.STRING,
            allowNull: true
          },
          pending_weight : {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          discount : {
            type: DataTypes.FLOAT,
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
        tableName: "gray_orders",
        freezeTableName: true,
        paranoid: true,
      }
    );

    Gray_orders.associate = function (models) {
        Gray_orders.belongsTo(models.users, { foreignKey: 'broker_id', as : "broker" });
        Gray_orders.belongsTo(models.users, { foreignKey: 'party_id', as : "party" });
        Gray_orders.belongsTo(models.inhouse_quality, { foreignKey: 'quality_id' });
        Gray_orders.belongsTo(models.users, { foreignKey: 'created_by' });
    }
  
    return Gray_orders;
  };
  