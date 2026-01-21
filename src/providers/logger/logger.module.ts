import { Module, Global, DynamicModule, Inject, Optional } from '@nestjs/common';
import { WinstonModule } from 'nest-winston';
import { ClsModule, ClsService } from 'nestjs-cls';
import { Logger } from './logger.service';
import { buildWinstonForRoot } from './utils';
import { ConfigurableLoggerModule, defaultOptions, LOGGER_OPTIONS_TOKEN, LoggerOptions, CLS_REQ } from './utils';
import merge from 'deepmerge';

@Global()
@Module({})
export class LoggerModule extends ConfigurableLoggerModule {
  static forRoot(options?: LoggerOptions): DynamicModule {
    const _options = merge(defaultOptions, options ?? {});
    const module = super.forRoot(_options);
    module.imports = module.imports ?? [];
    module.exports = module.exports ?? [];
    module.imports.push(WinstonModule.forRoot(buildWinstonForRoot(_options.winston!)));
    if (_options.injectRequestContext?.enabled) {
      module.imports.push(
        ClsModule.forRoot({
          global: true,
          middleware: {
            mount: true,
            saveReq: true,
            generateId: !!_options.injectRequestContext?.http?.idGenerator,
            idGenerator: _options.injectRequestContext?.http?.idGenerator,
            setup: _options.injectRequestContext?.http?.middlewareSetup,
          },
          interceptor: _options.injectRequestContext?.rpc
            ? {
                mount: false,
                setup: _options.injectRequestContext?.rpc?.interceptorSetup,
                idGenerator: _options.injectRequestContext?.rpc?.idGenerator,
                generateId: !!_options.injectRequestContext?.rpc?.idGenerator,
              }
            : undefined,
        }),
      );
    }

    module.exports.push(WinstonModule);
    module.exports.push(LOGGER_OPTIONS_TOKEN);

    return module;
  }

  constructor(@Inject(LOGGER_OPTIONS_TOKEN) options: LoggerOptions, @Optional() clsService: ClsService) {
    super();

    if (clsService) {
      const clsOpts = options.injectRequestContext!;
      Logger.setTraceGetter(() => clsService.getId());
      Logger.setMetaGetter(() => clsOpts.http?.metaMapFn?.(clsService.get(clsOpts.requestCtxKey ?? CLS_REQ)));
    }
  }
}
