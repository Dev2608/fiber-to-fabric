const { Op, where } = require("sequelize");
const { userService,brokerService } = require("../../services");
const ApiError = require("../../utils/apiError");
const { ApiResponse } = require("../../utils/apiResponse");
const catchAsync = require("../../utils/catchAsync");
const models = require('../../models')

const getBrokerById = catchAsync(async (req,res) => {
    const company_id = req.query.company_id
    const broker_id = req.params.id
    let broker = await userService.findOneUser({
        where: { id: broker_id, role_id: 3, company_id },
        include: [
          {
            model: models.party_broker,
            as: 'broker',
            include: [
              {
                model: models.users,
                as: 'party'
              },
            ],
          },
        ],
      });

    if(!broker){
        throw new ApiError(404, "broker not found")
    }

    res.status(200).json(new ApiResponse(200, {user : broker}, "supervisor fetch successfully"))
})

const getBrokers = catchAsync(async (req,res) => {
    let { page , pageSize,search, sortOn, sortOrder, party_id, supplier_id} = req.query 
    const company_id = req.query.company_id
    let condition = { role_id : 3 , company_id}

    if(sortOn && sortOrder){
        sortOn = sortOn
        sortOrder = sortOrder
    }else{
        sortOn = "id"
        sortOrder = "DESC"
    }


    if(party_id){
      const brokerParty = await models.party_broker.findAll({
          where : {
            party_id
          }
      })

      condition.id = {
          [Op.in] : brokerParty.map(broker => broker.broker_id)
      }
    }

    if (supplier_id){
        const supplierInfo = await models.supplier.findOne({
            where: {
                supplier_name: supplier_id
            }
        })
        let supplierBroker = undefined ; 
        if (supplierInfo?.id){
            supplierBroker = await models.supplier_broker.findAll({
                where: {
                    supplier_id: supplierInfo?.user_id
                }
            })
            console.log(supplierInfo?.id);
            console.log("Supplier broker");
            console.log(supplierBroker);
            
        }
        if (supplierBroker){
            condition.id = {    
                [Op.in] : supplierBroker.map(element => element.broker_id)
            }
        }
    }
    
    if(search){
        condition[Op.or] = {
            [Op.or]: [{
                first_name: {
                    [Op.like]:  `%${search}%`,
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
                }
            }
            ]
            
        }
    }
    let order = [[sortOn, sortOrder]]
    const brokerList = await brokerService.getAllBrokers(condition, {page ,pageSize},order)

    res.status(200).json(new ApiResponse(200, {brokerList}, "supervisor fetch successfully"))
})


module.exports = {
    getBrokerById,
    getBrokers
}
