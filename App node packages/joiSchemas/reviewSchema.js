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
            validate(HTMLInput, helpers) {
                const HTMLFreeOutput = sanitizeHtml(HTMLInput, {
                    allowedTags: [],
                    allowedAttributes: {}
                });
                if (HTMLFreeOutput !== HTMLInput) return helpers.error('string.escapeHTML', { HTMLInput })
                return HTMLFreeOutput;
            }
        }
    }
});

const Joi = baseJoi.extend(extension);

module.exports.reviewSchema = Joi.object({
    review: Joi.object({
        body: Joi.string().required().escapeHTML(),
        rating: Joi.number().required().min(1).max(5)
    }).required()
});