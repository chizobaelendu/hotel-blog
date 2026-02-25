const baseJoi = require("joi");
const sanitizeHtml = require('sanitize-html');

const extension = (joi) => ({
    type: "string",
    base: joi.string(),
    messages: {
        'string.escapeHTML': '{{#label}} must not include HTML!'
    },
    rules: {
        escapeHTML: {
            validate(reqBody, helpers) {
                const HTMLFreeOutput = sanitizeHtml(reqBody, {
                    allowedTags: [],
                    allowedAttributes: {}
                });
                if (HTMLFreeOutput !== reqBody) return helpers.error('string.escapeHTML', {reqBody: reqBody})
                return HTMLFreeOutput;
            }
        }
    } //Validation rule names and their implementation
});

const Joi = baseJoi.extend(extension);

module.exports.hotelSchema = Joi.object({
    name: Joi.string().required().escapeHTML(),
    //image: joi.string().required(),
    price: Joi.number().required().min(0),
    description: Joi.string().required().escapeHTML(),
    location: Joi.string().required().escapeHTML(),
    deleteImages: Joi.array()
});