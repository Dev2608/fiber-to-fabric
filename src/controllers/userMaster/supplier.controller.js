const catchAsync = require("../../utils/catchAsync");
const models = require("../../models");
const { ApiResponse } = require("../../utils/apiResponse");
const { user_role, user_role_id } = require("../../constants/user_role");
const pagination = require("../../utils/pagination");
const { Op, json } = require("sequelize");
const { userService, supplierService } = require("../../services");
const ApiError = require("../../utils/apiError");

const getSupplierControllerById = catchAsync(async (req, res) => {
  const supplier_id = req.params.id;

  const supplier = await userService.findOneUser({
    where: { id: supplier_id },
    include: [
      {
        model: models.supplier,
        include: {
          model: models.users,
          as: "broker",
        },
        required: true,
      },
      {
        model: models.supplier_type,
        required: true,
      },
    ],
  });

  const suplier_broker = await models.supplier_broker.findAll({
    where: {
        supplier_id:  supplier_id
    }
  })

  if (!supplier) {
    throw new ApiError(404, "broker not found");
  }

  res
    .status(200)
    .json(
      new ApiResponse(200, { user: supplier, "broker": suplier_broker }, "supervisor fetch successfully")
    );
});

const getSuppliers = catchAsync(async (req, res) => {
  let { page, pageSize, search, supplier_type, sortOn, sortOrder } = req.query;
  const company_id = req.query.company_id;

  let condition = { role_id: 5, company_id };

  if (supplier_type) {
    const supplier_type_users = await models.supplier_type.findAll({
      where: { type: supplier_type },
      attributes: ["user_id"],
    });

    if (supplier_type_users.length) {
      condition.id = {
        [Op.in]: supplier_type_users.map(
          (supplier_type_user) => supplier_type_user.user_id
        ),
      };
    }
  }

  if (sortOn && sortOrder) {
    sortOn = sortOn;
    sortOrder = sortOrder;
  } else {
    sortOn = "id";
    sortOrder = "DESC";
  }
  if (search) {
    condition[Op.or] = {
      [Op.or]: [
        {
          first_name: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          last_name: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          mobile: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          email: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          address: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          gst_no: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          adhar_no: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          pancard_no: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          username: {
            [Op.like]: `%${search}%`,
          },
        },
      ],
    };
  }
  let order = [[sortOn, sortOrder]];
  const supplierList = await supplierService.getAllSupplier(
    condition,
    { page, pageSize },
    order
  );

  res
    .status(200)
    .json(
      new ApiResponse(200, { supplierList }, "supervisor fetch successfully")
    );
});

const getSupplierDropDownList = catchAsync(async (req, res) => {
  const { supplier_type, page, pageSize, company_id, supplier_name } =
    req.query;

  let condition = {};

  const users = await userService.userList({
    where: {
      company_id,
      role_id: user_role_id["supplier"],
    },
    attributes: ["id"],
  });
  condition.user_id = { [Op.in]: users.map((user) => user.id) };

  let supplierSearch = null;
  if (supplier_type) {
    supplierSearch = await supplierService.getSupplierByQuery(
      supplier_type,
      supplier_name,
      company_id
    );
    condition.user_id = {
      [Op.in]: supplierSearch.map((supplier) => supplier.user_id),
    };
    if (!supplierSearch.length) {
      return res
        .status(200)
        .json(new ApiResponse(200, [], "No supplier found"));
    }
  }
  const supplierList = await supplierService.getDropDownSupplierList({
    attributes: [
      "supplier_name",
      [
        models.Sequelize.literal(`JSON_ARRAYAGG(
                JSON_OBJECT(
                    'supplier_id', user_id,
                    'supplier_company', supplier_company,
                    'broker_id', broker_id,
                    'users', (
                        SELECT JSON_OBJECT(
                            'id', users.id,
                            'first_name', users.first_name,
                            'last_name', users.last_name,
                            'mobile', users.mobile,
                            'email', users.email,
                            'address', users.address,
                            'otp_verified', users.otp_verified,
                            'email_verified', users.email_verified,
                            'registration_step', users.registration_step,
                            'role_id', users.role_id,
                            'gst_no', users.gst_no,
                            'adhar_no', users.adhar_no,
                            'pancard_no', users.pancard_no,
                            'username', users.username,
                            'salary', users.salary,
                            'is_active', users.is_active,
                            'company_id', users.company_id,
                            'createdAt', users.createdAt,
                            'updatedAt', users.updatedAt
                          )
                        FROM users
                        WHERE users.id = supplier.user_id
                      )
                )
            )`),
        "supplier_company",
      ],
    ],
    where: condition,
    group: ["supplier_name"],
  });

  return res
    .status(200)
    .json(
      new ApiResponse(200, { supplierList }, "supplier list fetch successfully")
    );
});

const getSupplierNamesDropDownList = catchAsync(async (req, res) => {
  const { page, pageSize } = req.query;
  const condition = {
    company_id: req.query.company_id,
  };
  const supplierList = await supplierService.getSupplierNamesDropDownList({
    where: condition,
  });
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { supplierList },
        "supplier names list fetch successfully"
      )
    );
});

const getSupplierBroker = catchAsync(async (req, res) => {
  const {supplier_id, company_id} = req.query;
  const supplierBroker = await supplierService.getSupplierBroker(supplier_id, company_id);

  res.status(200).json(
    new ApiResponse(
      200, 
      {broker: supplierBroker}, 
      "Supplier broker fetch successfully"
    )
  );
});

module.exports = {
  getSupplierControllerById,
  getSuppliers,
  getSupplierDropDownList,
  getSupplierNamesDropDownList,
  getSupplierBroker
};
