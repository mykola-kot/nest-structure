import { HttpException } from '@nestjs/common';
import { ApiCodeEntry } from './code';

export class ApiException extends HttpException {
  constructor(
    apiCode: ApiCodeEntry,
    message: string | null = null,
    metadata: unknown | null = null,
    public errors: any[] | null = null,
  ) {
    const apiCodeEntry = { ...apiCode } as ApiCodeEntry;
    if (message) {
      apiCodeEntry.message = message;
    }
    if (metadata) {
      apiCodeEntry.metadata = metadata;
    }
    super(apiCodeEntry, apiCodeEntry.statusCode);
  }

  getResponse(): ApiCodeEntry {
    const baseError = super.getResponse() as ApiCodeEntry;
    return {
      ...baseError,
      ...(this.errors ? { errors: this.errors } : {}),
    };
  }
}
