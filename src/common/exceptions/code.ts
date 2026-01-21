import { HttpStatus } from '@nestjs/common';

export type ApiCodeEntry = {
  code: string;
  message: string;
  statusCode: HttpStatus;
  errors?: string[];
  metadata?: unknown;
};

export const ApiCode = {
  NOT_FOUND: {
    code: 'NOT_FOUND',
    message: 'Not found',
    statusCode: HttpStatus.NOT_FOUND,
  },
  FORBIDDEN: {
    code: 'FORBIDDEN',
    message: 'You do not have permission to access this resource.',
    statusCode: HttpStatus.FORBIDDEN,
  },
  BAD_REQUEST: {
    code: 'BAD_REQUEST',
    message: 'Bad request',
    statusCode: HttpStatus.BAD_REQUEST,
  },
  SYSTEM_RATE_LIMIT: {
    code: 'SYSTEM_RATE_LIMIT',
    message: 'Rate limit exceeded',
    statusCode: HttpStatus.TOO_MANY_REQUESTS,
  },
  KEY_EXISTS: (key: string) => ({
    code: 'KEY_EXISTS',
    message: 'Key {{key}} already exists',
    statusCode: HttpStatus.CONFLICT,
    metadata: {
      key,
    },
  }),
  INSUFFICIENT_PERMISSIONS: {
    code: 'INSUFFICIENT_PERMISSIONS',
    message: 'Insufficient permissions',
    statusCode: HttpStatus.FORBIDDEN,
  },
} as const;
