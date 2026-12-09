/* eslint-disable @typescript-eslint/no-explicit-any */
import { TErrorSources, TGenericErrorResponse } from '../interface/error';

const handleDuplicateError = (err: any): TGenericErrorResponse => {
  const keyField = err?.keyValue ? Object.keys(err.keyValue)[0] : '';
  const keyVal = keyField ? err.keyValue[keyField] : undefined;
  const match = err?.message?.match(/"([^"]*)"/);
  const extractedMessage =
    keyVal !== undefined ? String(keyVal) : (match && match[1]) || 'Value';

  const errorSources: TErrorSources = [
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

export default handleDuplicateError;
