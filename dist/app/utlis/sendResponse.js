"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sendResponse = (res, data) => {
    res.status(data.statusCode).json(Object.assign(Object.assign({ success: data.success, message: data.message }, (data.meta ? { meta: data.meta } : {})), { data: data.data }));
};
exports.default = sendResponse;
