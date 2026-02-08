const Joi = require("joi");

const updateCommentSchema = {
  body: Joi.object({
    content: Joi.string().min(1).max(1000).required(),
  }).required(),
  params: Joi.object({
    id: Joi.string().hex().length(24).required(),
  }).required(),
};

module.exports = updateCommentSchema;
