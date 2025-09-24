module.exports = function (sequelize, DataTypes) {
  var User = sequelize.define(
    "users",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      first_name: {
        type: DataTypes.STRING,
        allowNull : true
      },
      last_name: {
        type: DataTypes.STRING,
        allowNull : true
      },
      deletedAt : {
        type : DataTypes.DATE,
        allowNull : true
      },
      mobile : {
        type: DataTypes.STRING,
      },
      email: {
        type: DataTypes.STRING,
        allowNull : true
      },
      address : {
        type: DataTypes.STRING,
        allowNull : true
      },
      otp_verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      email_verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      password: {
        type: DataTypes.STRING,
      },
      registration_step : {
        type: DataTypes.INTEGER,
        defaultValue: 1,
        allowNull: true,
      },
      role_id : {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      gst_no : {
        type: DataTypes.STRING,
        allowNull : true
      },
      adhar_no : {
        type: DataTypes.STRING,
        allowNull : true
      },
      pancard_no : {
        type: DataTypes.STRING,
        allowNull : true
      },
      username : {
        type: DataTypes.STRING,
        allowNull : true
      },
      salary : {
        type : DataTypes.INTEGER,
        allowNull : true 
      },
      is_active : {
        type : DataTypes.BOOLEAN,
        defaultValue : 1
      },
      company_id : {
        type : DataTypes.INTEGER,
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
      root_user_id : {
        type : DataTypes.INTEGER,
        allowNull : true
      },
      gst_registered_date : {
        type : DataTypes.DATE,
        allowNull : true
      },
      gst_date : {
        type : DataTypes.DATE,
        allowNull : true
      },
      stripe_customer_id : {
        type : DataTypes.STRING,
        allowNull : true
      }
    },
    {
      tableName: "users",
      freezeTableName: true,
        paranoid: true,
    }
  );

  User.addScope(
    "defaultScope",
    {
      attributes: { exclude: ["password"] },
    },
    { override: true }
  );
   
  User.associate = (models) => {
    User.hasOne(models.supervisors , { foreignKey: "user_id" })
    User.hasMany(models.supervisor_companies , { foreignKey: "user_id" })
    User.hasOne(models.parties, {foreignKey : "user_id"})
    User.hasMany(models.party_broker, {foreignKey : "broker_id", as : "broker"})
    User.hasMany(models.party_broker, {foreignKey : "party_id", as : "party_user"})
    User.hasOne(models.supplier, {foreignKey : "user_id"})
    User.hasMany(models.supplier_type, {foreignKey : "user_id"})
    User.hasOne(models.supplier, {foreignKey : "broker_id", as : "Supplier_broker"})
    User.hasOne(models.employers, {foreignKey : "user_id"})
    User.hasOne(models.vehicles, {foreignKey : "user_id"})
    User.hasOne(models.user_activity, {foreignKey : "user_id"})
    User.hasOne(models.folding_mending_user_details, {foreignKey : "user_id"})
    User.hasMany(models.user_attendances, {foreignKey : "user_id"}), 
    User.hasMany(models.supplier_broker, {foreignKey: "broker_id", as : "supplier_broker_info"}),
    User.hasMany(models.supplier_broker, {foreignKey: "supplier_id", as: "broker_supplier"})
  }
  return User;
};
