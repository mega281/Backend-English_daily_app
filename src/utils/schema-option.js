// utils/schema-options.js

const schemaOptions = {
    timestamps: true,
    versionKey: false,

    toJSON: {
        transform: (doc, ret) => {
            delete ret.createdAt;
            delete ret.updatedAt;
            return ret;
        },
    },
    toObject: {
        transform: (doc, ret) => {
            delete ret.createdAt;
            delete ret.updatedAt;
            return ret;
        },
    },
};

module.exports = schemaOptions;