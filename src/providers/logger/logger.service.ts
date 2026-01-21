import { Logger as NestLogger, LogLevel } from '@nestjs/common';
import { IContextLogger, IContextLoggerOptions, ILogger, LoggerContext, tryWrapper } from './utils';

class LoggerService implements ILogger {
  create(context: Function | string, options: IContextLoggerOptions = {}): IContextLogger {
    return new LoggerContext(context, this, options);
  }

  setTraceGetter(fn: () => string | undefined) {
    this.getTraceId = tryWrapper(fn);
  }

  private getTraceId?: () => string | undefined;

  setMetaGetter(fn: () => Record<string, any> | undefined) {
    this.getMeta = tryWrapper(fn);
  }

  private getMeta?: () => Record<string, any> | undefined;

  verbose<E extends Error>(
    context: Function | string,
    messageOrError: string | E,
    errorOrPayload?: E | object,
    error?: E | any,
  ) {
    this.write('verbose', context, messageOrError, errorOrPayload, error);
  }

  debug<E extends Error>(
    context: Function | string,
    messageOrError: string | E,
    errorOrPayload?: E | object,
    error?: E | any,
  ) {
    this.write('debug', context, messageOrError, errorOrPayload, error);
  }

  log<E extends Error>(
    context: Function | string,
    messageOrError: string | E,
    errorOrPayload?: E | object,
    error?: E | any,
  ) {
    this.write('log', context, messageOrError, errorOrPayload, error);
  }

  warn<E extends Error>(
    context: Function | string,
    messageOrError: string | E,
    errorOrPayload?: E | object,
    error?: E | any,
  ) {
    this.write('warn', context, messageOrError, errorOrPayload, error);
  }

  error<E extends Error>(
    context: Function | string,
    messageOrError: string | E,
    errorOrPayload?: E | object,
    error?: E | any,
  ) {
    this.write('error', context, messageOrError, errorOrPayload, error);
  }

  fatal<E extends Error>(
    context: Function | string,
    messageOrError: string | E,
    errorOrPayload?: E | object,
    error?: E | any,
  ) {
    this.write('fatal', context, messageOrError, errorOrPayload, error);
  }

  write<E extends Error>(
    level: LogLevel,
    context: Function | string,
    messageOrError: string | Error,
    errorOrPayload?: Error | any,
    error?: E | any,
  ) {
    const $context = typeof context === 'string' ? context : context.name;
    let $message = typeof messageOrError === 'string' ? messageOrError : undefined;
    let $payload =
      typeof errorOrPayload === 'object' && !(errorOrPayload instanceof Error) ? errorOrPayload : undefined;
    let $error = error
      ? error
      : errorOrPayload instanceof Error
        ? errorOrPayload
        : messageOrError instanceof Error
          ? messageOrError
          : undefined;
    const $errorPayload =
      $error && ($error.stack || $error?.message)
        ? {
            name: $error?.constructor?.name ?? $error?.name,
            message: $error.message,
            stack: $error.stack,
            code: ($error as any)?.apiCode ?? ($error as any)?.code,
            stringified: $error?.toString(),
          }
        : ($error?.toString() ?? undefined);

    NestLogger[level]({
      ...(this.getTraceId?.() ? { _traceId: this.getTraceId?.() } : {}),
      ...(this.getMeta?.() ? { _meta: this.getMeta?.() } : {}),
      context: $context,
      ...($message ? { message: $message } : {}),
      ...($payload ? { payload: $payload } : {}),
      ...($errorPayload ? { error: $errorPayload } : {}),
    });
  }
}

export const Logger = new LoggerService();
