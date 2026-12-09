"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const handleDuplicateError = (err) => {
    var _a;
    const keyField = (err === null || err === void 0 ? void 0 : err.keyValue) ? Object.keys(err.keyValue)[0] : '';
    const keyVal = keyField ? err.keyValue[keyField] : undefined;
    const match = (_a = err === null || err === void 0 ? void 0 : err.message) === null || _a === void 0 ? void 0 : _a.match(/"([^"]*)"/);
    const extractedMessage = keyVal !== undefined ? String(keyVal) : (match && match[1]) || 'Value';
    const errorSources = [
        {
            path: keyField || '',
            message: `${extractedMessage} already exists!`,
        },
    ];
    const statusCode = 409;
    return {
        statusCode,
        message: 'Duplicate field value!',
        errorSources,
    };
};
exports.default = handleDuplicateError;
