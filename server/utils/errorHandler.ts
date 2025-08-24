import type { NitroErrorHandler } from 'nitropack';
import { handleError } from '@/server/utils/errors';

const errorHandler: NitroErrorHandler = async (error, event) => {
  console.error('Global error handler:', {
    url: event.node.req.url,
    method: event.node.req.method,
    error: error.message,
    stack: error.stack,
  });

  return handleError(error);
};

export default errorHandler;
