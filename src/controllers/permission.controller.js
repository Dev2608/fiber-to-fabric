const Joi = require("joi");
const { user_role, user_role_id } = require("../constants/user_role");
const ApiError = require("../utils/apiError");
const { ApiResponse } = require("../utils/apiResponse");
const catchAsync = require("../utils/catchAsync");
const { permissionService, userService } = require("../services");
const _ = require("lodash")
const bcrypt = require("bcryptjs");
const salt = bcrypt.genSaltSync(10);
const models = require('../models');
const { Op } = require("sequelize");

const getPermission = catchAsync(async (req, res) => {
    const company_id = req.params.company_id
    const user_id = req.params.user_id
    const permissions =  await models.sub_modules.findAll({
        attributes : ["id", "name",[
            models.sequelize.literal(`JSON_EXTRACT(user_permission, '$.\"${user_id}\"')`),
            "operations"
          ]],
        include : [
            {
                attributes : [],
                model : models.module_permissions,
                where: {
                  company_id,
                },
                raw: true
            }
        ]
    })
    
    const permission = {};
    const permission_with_name = {}
    for (const p of permissions) {
        let id = p.dataValues.id
        let name = p.dataValues.name
        let operations = p.dataValues.operations
      if (operations) {
        permission[id] = { operations };
        permission_with_name[name] = { operations };
      }
    }    
    res.status(200).json(new ApiResponse(200, {permission, permission_with_name}, "success"))
})

const getModules = catchAsync(async (req, res) => {
    try {
        const modules = await await permissionService.fetchPermissions({
            attributes : ["id", "name"],
            include : {
                attributes : ["id", "name", "operations"],    
                model : models.sub_modules
            }
        })
        res.status(200).json(new ApiResponse(200, {modules}, "success"))
    } catch (error) {
        throw error
    }
})

const checkPermissionGranted = async ({
    sub_module , opration  , user_id  , company_id 
}) => {
    try {
        if(!company_id || !sub_module || !opration || !user_id){
            return false
        }
        const user = await userService.findOneUser({
            where : {
                id : user_id
            }
        })

        if(user.dataValues.role_id === user_role_id["admin"]){
            return true
        }
        const permission = await models.main_modules.findOne({ 
            attributes : ["id", "name"],
            include : [
                {
                    attributes : ["id", "name"],
                    model : models.sub_modules,
                    where : {
                        name : sub_module
                    },
                    include : [
                        {
                            attributes: [
                                [
                                    models.sequelize.literal(`JSON_EXTRACT(user_permission, '$.\"${user_id}\"')`),
                                    "operations"
                                  ]
                            ],
                            model: models.module_permissions,
                            where: {
                              company_id,
                            },
                            raw: true
                        }
                    ]
                }
            ]
        })
        const permission_x = permission?.dataValues?.sub_modules[0]?.dataValues?.module_permissions[0]?.dataValues?.operations 
        return permission_x && permission_x[opration]   
    } catch (error) {
        throw error
    }
};

const updatePermission = catchAsync(async (req, res) => {
    const t = await models.sequelize.transaction();
    const permissions = req.body.permissions
    const user_id = req.params.user_id
    const company_id = req.params.company_id
    if (!permissions) {
        throw new ApiError(400, "permissions not found")
    }

    const permissionSchema = Joi.object({
        read: Joi.number().valid(true, false),
        create: Joi.number().valid(true, false),
        delete: Joi.number().valid(true, false),
        export: Joi.number().valid(true, false),
        update: Joi.number().valid(true, false)
    }).pattern(/./, Joi.number().valid(true, false));
    
    // Define the schema for the permissions object
    const permissionsSchema = Joi.object().pattern(
        /\d+/, permissionSchema
    );
    
    // Validate permissions object
    const {value , error} = permissionsSchema.validate(req.body.permissions);

    if (error) {
        throw new ApiError(400, error.message)
    }
    
    let success = []
    let failer = []
    for (let permission of Object.entries(permissions)) {
        const subModulePermission = await permissionService.getModulePermissionByCompanyId({
            where: {
                sub_module_id: permission[0],
                company_id
            }
        })

        if (!subModulePermission) {
            //    create that permission
            const ExistSubModule = await permissionService.fetchModule({
                where: {
                    id: permission[0]
                }
            })

            if (!ExistSubModule) {
                failer.push(permission)
            }

            // if module exist then create permission and submodule entry 
            let permissionObj = {}
            permissionObj[user_id] = permission[1]
            const newPermission = await permissionService.createPermission({
                sub_module_id: permission[0],
                company_id,
                user_permission: permissionObj
            }, t)
            success.push(permission)
        } else {
            //  update old permission
            subModulePermission.user_permission[user_id] = permission[1]
            const updatePermission = await permissionService.updatePermission({
                user_permission: subModulePermission.user_permission
            }, {
                where: {
                    id: subModulePermission.id, company_id
                }
            }, t)
            success.push(permission)
        }
    }
    await t.commit();
    // const permission = await permissionService.updatePermission(payload)
    res.status(200).json(new ApiResponse(200, { success , failer }, "User Permission updated successfully"))
})
 

module.exports = {
    getPermission,
    checkPermissionGranted,
    getModules,
    updatePermission
}