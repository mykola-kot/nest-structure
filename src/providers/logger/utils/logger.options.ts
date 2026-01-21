import { ConfigurableModuleBuilder, ExecutionContext } from '@nestjs/common';
import { CLS_REQ } from './logger.const';
import { ClsService } from 'nestjs-cls';
import { LogFormat } from './winston.formatter';
import type * as Transport from 'winston-transport';

export type LoggerOptions = {
  /**
   * @description Winston options
   */
  winston?: BuildWinstonForRootArgs;
  /**
   * @description Enables request context injection to the logger
   */
  injectRequestContext?: {
    /**
     * @description Enables request context injection to the logger
     * @default true
     */
    enabled?: boolean;
    /**
     * @description Key to store request context in the CLS.
     * If middlewareSetup or interceptorSetup is provided,
     * this key will be used to store the request context.
     * @default CLS_REQ
     */
    requestCtxKey?: string;
    /**
     * @description HTTP options
     * @default
     * ready and enabled by default
     */

    http?: {
      /**
       * @description
       * Middleware setup function.
       * Returns root object for other options. Request by default is set.
       * @default (cls, req, res) => { cls.set(CLS_REQ, req); }
       */
      middlewareSetup?: (cls: ClsService, req: any, res: any) => void;
      /**
       * @description Generates trace ID
       * @default (req) => req.headers['X-Cloud-Trace-Context']
       */
      idGenerator?: (req: any) => string;
      /**
       * @description Maps request to meta
       * @default (req) => ({ userId: req?.user?.id })
       */
      metaMapFn?: (req: any) => Record<string, any>;
    };
    /**
     * @description For logging RPC requests
     * @default
     * not initialized by default.
     * Should be used directly by adding ClsInterceptor to the module.
     */
    rpc?: {
      /**
       * @description
       * Middleware setup function.
       * Returns root object for other options.
       */
      interceptorSetup?: (cls: ClsService, context: ExecutionContext) => void;
      /**
       * @description Generates trace ID to be logged.
       */
      idGenerator?: (context: any) => string;
      /**
       * @description Returned meta object will be logged in each request
       * @default (req) => ({ userId: req?.user?.id })
       */
      metaMapFn?: (context: any) => Record<string, any>;
    };
  };
};

export type BuildWinstonForRootArgs = {
  /**
   * @description Adds 'level' and 'context' name to the log's payload
   * @default true
   */
  extendedMeta?: boolean;
  /**
   * @description Log level
   * @default 'info'
   */
  level?: string;
  /**
   * @description The name of the service.
   * @default 'API'
   */
  serviceName: string;
  /**
   * @description Adds timestamp to the log's payload
   * @default true
   */
  timestamp?: boolean;
  /**
   * @description Formats json in a readable way
   * @default true
   */
  prettyPrint?: boolean;
  /**
   * @description The log format. 'console' for default or 'gcp' for JSON format
   * @default 'console'
   */
  logFormat?: LogFormat;
  /**
   * @description Colors the log. Should be false for GCP
   * @default true
   */
  colors?: boolean;
  /**
   * @description The transports to use.
   * @default [new winston.transports.Console()]
   */
  transports?: Transport[] | Transport;
  /**
   * @description Hides the payload. Useful for local development to reduce noise in stdout
   * @default false
   */
  hidePayload?: boolean;
};

export const defaultOptions = {
  winston: {
    extendedMeta: true,
    serviceName: 'API',
    level: 'info',
    timestamp: true,
    prettyPrint: false,
    logFormat: 'console',
    colors: true,
  },
  injectRequestContext: {
    enabled: true,
    requestCtxKey: CLS_REQ,
    http: {
      middlewareSetup: (cls, req, res) => {
        cls.set(CLS_REQ, req);
      },
      idGenerator: (req) => req.headers['X-Cloud-Trace-Context'],
      metaMapFn: (req: any) => ({
        userId: req?.user?.id,
      }),
    },
    rpc: {
      interceptorSetup: (cls, context: ExecutionContext) => {
        const ctx = context.switchToRpc().getContext();
        cls.set(CLS_REQ, ctx);
      },
      idGenerator: undefined,
      metaMapFn: (context) => ({
        userId: context?.user?.id,
      }),
    },
  },
} satisfies LoggerOptions;

const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } = new ConfigurableModuleBuilder<LoggerOptions>()
  .setClassMethodName('forRoot')
  .setExtras({
    isGlobal: true,
  })
  .build();

export const ConfigurableLoggerModule = ConfigurableModuleClass;
export const LOGGER_OPTIONS_TOKEN = MODULE_OPTIONS_TOKEN;
