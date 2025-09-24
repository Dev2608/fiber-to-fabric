module.exports = function (sequelize, DataTypes) {
    var Yarn_stock_company = sequelize.define(
        "yarn_stock_company",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
            },
            company_id: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            created_by: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            yarn_company_name: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            yarn_type: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            yarn_Sub_type: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            yarn_Sub_type_id: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            luster_type: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            yarn_color: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            yarn_count: {
                type: DataTypes.FLOAT,
                allowNull: true,
            },
            yarn_denier: {
                type: DataTypes.FLOAT,
                allowNull: true,
            },
            filament: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            hsn_no: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            avg_daily_stock: {
                type: DataTypes.FLOAT,
                allowNull: true,
            },
            stock_date: {
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
            },
            is_active: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: new Date(),
            },
            deletedAt : {
                type : DataTypes.DATE,
                allowNull : true
              },
            updatedAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: new Date(),
            },
        },
        {
            tableName: "yarn_stock_company",
            freezeTableName: true,
        paranoid: true,
        }
    );

    Yarn_stock_company.associate = (models) => {
        Yarn_stock_company.hasOne(models.yarn_stock_reports, {foreignKey : "yarn_company_id"})
        Yarn_stock_company.belongsTo(models.yarn_sub_types, {foreignKey : "yarn_Sub_type_id"})
        Yarn_stock_company.belongsTo(models.companies, {foreignKey : "company_id"}),
        Yarn_stock_company.hasMany(models.yarn_orders, {foreignKey : "yarn_stock_company_id"})
    }

    return Yarn_stock_company;
};
