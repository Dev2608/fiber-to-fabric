// company.js

"use strict";
module.exports = (sequelize, DataTypes) => {
  const Companies = sequelize.define(
    "companies",
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      gst_no: { type: DataTypes.STRING, allowNull: true },
      owner_name: { type: DataTypes.STRING, allowNull: true },
      company_name: { type: DataTypes.STRING, allowNull: true },
      owner_mobile: { type: DataTypes.STRING, allowNull: true },
      pancard_no: { type: DataTypes.STRING, allowNull: true },
      adhar_no: { type: DataTypes.STRING, allowNull: true },
      company_unit: { type: DataTypes.STRING, allowNull: true },
      bill_number_format: { type: DataTypes.STRING, allowNull: true },
      company_email: { type: DataTypes.STRING, allowNull: true },
      company_contact: { type: DataTypes.STRING, allowNull: true },
      address_line_1: { type: DataTypes.STRING, allowNull: true },
      address_line_2: { type: DataTypes.STRING, allowNull: true },
      country: { type: DataTypes.STRING, allowNull: true },
      state: { type: DataTypes.STRING, allowNull: true },
      city: { type: DataTypes.STRING, allowNull: true },
      pincode: { type: DataTypes.STRING, allowNull: true },
      bill_title: { type: DataTypes.STRING, allowNull: true },
      bank_name: { type: DataTypes.STRING, allowNull: true },
      account_number: { type: DataTypes.STRING, allowNull: true },
      ifsc_code: { type: DataTypes.STRING, allowNull: true },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue: true,
      },
      signature_url: { type: DataTypes.STRING, allowNull: true },
      company_logo_url: { type: DataTypes.STRING, allowNull: true },
      user_id: { type: DataTypes.INTEGER, allowNull: true },
      bhidan_of_month: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      year_limit : {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      month_limit : {
        type: DataTypes.FLOAT,
        allowNull: true
      },
      deletedAt: { type: DataTypes.DATE, allowNull: true },
    },
    {
      tableName: "companies",
      freezeTableName: true,
      paranoid: true,
    }
  );
  Companies.associate = (models) => {
    Companies.hasOne(models.users, { foreignKey: "id", tragetKey: "user_id" });
    Companies.hasMany(models.supervisor_companies, {
      foreignKey: "company_id",
      tragetKey: "id",
    });
    Companies.hasMany(models.employers, { foreignKey: "company_id" });
    Companies.hasMany(models.machines, { foreignKey: "company_id" }),
      Companies.hasMany(models.company_types, { foreignKey: "company_id" });
    Companies.hasMany(models.company_bank_details, {
      foreignKey: "company_id",
    });
  };
  return Companies;
};
