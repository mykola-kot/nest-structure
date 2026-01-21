export interface ILogger {
  verbose<E extends Error>(
    context: Function | string,
    messageOrError: string | E,
    errorOrPayload?: E | object,
    error?: E | any,
  ): void;
  debug<E extends Error>(
    context: Function | string,
    messageOrError: string | E,
    errorOrPayload?: E | object,
    error?: E | any,
  ): void;
  log<E extends Error>(
    context: Function | string,
    messageOrError: string | E,
    errorOrPayload?: E | object,
    error?: E | any,
  ): void;
  warn<E extends Error>(
    context: Function | string,
    messageOrError: string | E,
    errorOrPayload?: E | object,
    error?: E | any,
  ): void;
  error<E extends Error>(
    context: Function | string,
    messageOrError: string | E,
    errorOrPayload?: E | object,
    error?: E | any,
  ): void;
  fatal<E extends Error>(
    context: Function | string,
    messageOrError: string | E,
    errorOrPayload?: E | object,
    error?: E | any,
  ): void;
}

export interface IContextLogger {
  context: Function | string;
  readonly options: IContextLoggerOptions;

  verbose<E extends Error>(messageOrError: string | E, errorOrPayload?: E | object, error?: E | any): void;
  debug<E extends Error>(messageOrError: string | E, errorOrPayload?: E | object, error?: E | any): void;
  log<E extends Error>(messageOrError: string | E, errorOrPayload?: E | object, error?: E | any): void;
  warn<E extends Error>(messageOrError: string | E, errorOrPayload?: E | object, error?: E | any): void;
  error<E extends Error>(messageOrError: string | E, errorOrPayload?: E | object, error?: E | any): void;
  fatal<E extends Error>(messageOrError: string | E, errorOrPayload?: E | object, error?: E | any): void;
}

export interface IContextLoggerOptions {
  mute?: {
    error?: boolean;
    warn?: boolean;
    log?: boolean;
    debug?: boolean;
    verbose?: boolean;
    fatal?: boolean;
  };
}
