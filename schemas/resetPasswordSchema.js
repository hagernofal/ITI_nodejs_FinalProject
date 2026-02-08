const Joi = require("joi");

const resetPasswordSchema = Joi.object({
  newPassword: Joi.string().min(6).required(),
  repeatPassword: Joi.valid(Joi.ref("newPassword")).required()
}).messages({
  "any.only": "Passwords do not match"
});

module.exports = {
  body: resetPasswordSchema
};
