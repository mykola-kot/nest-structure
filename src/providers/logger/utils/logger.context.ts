import { IContextLogger, IContextLoggerOptions, ILogger } from './logger.interface';

export class LoggerContext implements IContextLogger {
  constructor(context: Function | string, logger: ILogger, options: IContextLoggerOptions = {}) {
    this.context = context;
    this.logger = logger;
    this.options = options ?? { mute: {} };
  }

  private readonly logger: ILogger;
  readonly options: IContextLoggerOptions;
  readonly context: Function | string;

  verbose<E extends Error>(messageOrError: string | E, errorOrPayload?: E | object, error?: E | any) {
    if (this.options.mute?.verbose) return;
    this.logger.verbose(this.context, messageOrError, errorOrPayload, error);
  }
  debug<E extends Error>(messageOrError: string | E, errorOrPayload?: E | object, error?: E | any) {
    if (this.options.mute?.debug) return;
    this.logger.debug(this.context, messageOrError, errorOrPayload, error);
  }
  log<E extends Error>(messageOrError: string | E, errorOrPayload?: E | object, error?: E | any) {
    if (this.options.mute?.log) return;
    this.logger.log(this.context, messageOrError, errorOrPayload, error);
  }
  warn<E extends Error>(messageOrError: string | E, errorOrPayload?: E | object, error?: E | any) {
    if (this.options.mute?.warn) return;
    this.logger.warn(this.context, messageOrError, errorOrPayload, error);
  }
  error<E extends Error>(messageOrError: string | E, errorOrPayload?: E | object, error?: E | any) {
    if (this.options.mute?.error) return;
    this.logger.error(this.context, messageOrError, errorOrPayload, error);
  }
  fatal<E extends Error>(messageOrError: string | E, errorOrPayload?: E | object, error?: E | any) {
    if (this.options.mute?.fatal) return;
    this.logger.fatal(this.context, messageOrError, errorOrPayload, error);
  }
}
