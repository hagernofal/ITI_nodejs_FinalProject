const Joi = require("joi");

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).required(),
  repeatPassword: Joi.valid(Joi.ref("newPassword")).required()

}).messages({
  "any.only": "Passwords do not match"
});

module.exports = {
  body: changePasswordSchema
};
