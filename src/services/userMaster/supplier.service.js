const models = require("../../models");
const pagination = require("../../utils/pagination");

const createSupplier = async (payload, transaction) => {
  try {
    if (transaction) {
      return await models.supplier.create(payload, { transaction });
    }
    return await models.supplier.create(payload);
  } catch (error) {
    throw error;
  }
};

const createSupplierTypes = async (payload, transaction) => {
  try {
    if (transaction) {
      return await models.supplier_type.bulkCreate(payload, { transaction });
    }
    return await models.supplier_type.bulkCreate(payload);
  } catch (error) {
    throw error;
  }
};

const createSupplierBroker = async (payload, transaction) => {
  try {
    if (transaction) {
      return await models.supplier_broker.bulkCreate(payload, { transaction });
    }
    return await models.supplier_broker.bulkCreate(payload);
  } catch (error) {
    throw error;
  }
};

const updateSupplierUser = async (payload, condition, transaction) => {
  try {
    let res;
    if (transaction) {
      res = await models.supplier.update(payload, condition, { transaction });
    } else {
      res = await models.supplier.update(payload, condition);
    }
    return await models.supplier.findOne(condition);
  } catch (error) {
    throw error;
  }
};

const deleteSupplierType = async (condition, transaction) => {
  try {
    if (transaction) {
      return await models.supplier_type.destroy(condition, { transaction });
    }
    return await models.supplier_type.destroy(condition);
  } catch (error) {
    throw error;
  }
};

const deleteSupplierBroker = async (condition, transaction) => {
  try {
    if (transaction) {
      return await models.supplier_broker.destroy(condition, { transaction });
    }
    return await models.supplier_broker.destroy(condition);
  } catch (error) {
    throw error;
  }
};

const getAllSupplier = async (
  conditions,
  { page, pageSize },
  order,
  supplier_type,
  supplier_name
) => {
  try {
    const query = pagination(
      {
        where: conditions,
        order,
        include: [
          {
            model: models.supplier,
            include: {
              model: models.users,
              as: "broker",
            },
            required: false,
          },
          {
            model: models.supplier_type,
            required: false,
          }
        ],
      },
      { page, pageSize }
    );
    console.log(query, "/supplier_names/list/supplier_names/list");
    const rows = await models.users.findAll(query);
    const count = await models.users.count({ where: conditions });
    return { rows, count };
  } catch (error) {
    throw error;
  }
};

const getSupplierByCondition = async (condition) => {
  try {
    return await models.supplier.findOne(condition);
  } catch (error) {
    console.log("error ocure in create user", error);
    throw error;
  }
};

const getDropDownSupplierList = async (query) => {
  try {
    return await models.supplier.findAll(query);
  } catch (error) {
    console.log("error ocure in create user", error);
    throw error;
  }
};

const findSupplierName = async (condition) => {
  try {
    return await models.supplier_names.findOne(condition);
  } catch (error) {
    console.log("error ocure in create user", error);
    throw error;
  }
};

const createSuppliername = async (payload, transaction) => {
  try {
    if (transaction) {
      return await models.supplier_names.create(payload, { transaction });
    }
    return await models.supplier_names.create(payload);
  } catch (error) {
    console.log("error ocure in create user", error);
    throw error;
  }
};

const getSupplierNamesDropDownList = async (query) => {
  try {
    return await models.supplier_names.findAll(query);
  } catch (error) {
    console.log("error ocure in create user", error);
    throw error;
  }
};

const getSupplierByQuery = async (supplier_type, supplier_name, company_id) => {
  try {
    return await models.sequelize.query(
      `SELECT s.user_id FROM supplier s
        JOIN supplier_type st ON st.user_id = s.user_id
        JOIN users u ON u.id = s.user_id
        WHERE ${
          supplier_name ? `s.supplier_name = '${supplier_name} AND'` : ""
        } st.type = '${supplier_type}' AND u.is_active = true AND u.company_id = ${company_id}`,
      { type: models.sequelize.QueryTypes.SELECT }
    );
  } catch (error) {
    console.log("error ocure in create user", error);
    throw error;
  }
};

const getSupplierBroker = async (supplier_id,company_id) => {
  try {
    let broker = await models.sequelize.query(`
        SELECT u.first_name , u.last_name , u.email, u.id
        from supplier_broker sb  
        inner join users u 
        on sb.broker_id = u.id 
        WHERE sb.supplier_id = ${supplier_id}
        and sb.company_id = ${company_id} and sb.deletedAt is null
      `,  { type: models.sequelize.QueryTypes.SELECT })
    return broker ; 
  } catch (error) {
    throw error ; 
  }
} 

module.exports = {
  createSupplier,
  createSupplierTypes,
  updateSupplierUser,
  deleteSupplierType,
  getAllSupplier,
  getDropDownSupplierList,
  findSupplierName,
  createSuppliername,
  getSupplierNamesDropDownList,
  getSupplierByCondition,
  getSupplierByQuery,
  createSupplierBroker,
  deleteSupplierBroker,
  getSupplierBroker
};
