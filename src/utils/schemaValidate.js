const ApiError = require("./apiError");

const schemaValidate = async (schema , body) => {
    try {
        let { value, error } = schema.validate(body);

        if (error) {
            throw new ApiError(400, 'schema valdiation fail')
        }
        return value;
    } catch (error) {
        throw new ApiError(400, 'schema valdiation fail')
    }
};


module.exports = {
    schemaValidate,
}