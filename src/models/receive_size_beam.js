module.exports = function (sequelize, DataTypes) {
  var receive_size_beam = sequelize.define(
    "receive_size_beam",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      size_beam_order_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      quality_id: {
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
      supplier_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      challan_no: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      deletedAt : {
        type : DataTypes.DATE,
        allowNull : true
      },
      beam_type: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      receive_date: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      total_meter: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      remaining_meter: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      bill_status : {
        type: DataTypes.ENUM("pending", "completed", "canceled"),
        allowNull: true
      },
      machine_name: {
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
      tableName: "receive_size_beam",
      freezeTableName: true,
        paranoid: true,
    }
  );

receive_size_beam.associate = function (models) {
    
    receive_size_beam.belongsTo(models.inhouse_quality, {
      foreignKey: "quality_id"
    });

    receive_size_beam.hasMany(models.recieve_size_beam_details, {
      foreignKey: "receive_size_beam_id",
    })

    receive_size_beam.belongsTo(models.size_beam_orders, {
      foreignKey: "size_beam_order_id"
    })

    receive_size_beam.belongsTo(models.companies, {
      foreignKey: "company_id"
    })

    receive_size_beam.belongsTo(models.users, {
      foreignKey: "created_by",
      as: "createdBy"
    })

    receive_size_beam.belongsTo(models.users, {
      foreignKey: "supplier_id",
      as : "supplier"
    })

    receive_size_beam.hasOne(models.receive_size_beam_bill, {
      foreignKey: "receive_size_beam_id"
    })

  }

  return receive_size_beam;
};
