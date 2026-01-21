import winston from 'winston';
import { WinstonModuleOptions } from 'nest-winston';
import { utilities } from './winston.formatter';
import { BuildWinstonForRootArgs } from './logger.options';

export const buildWinstonForRoot = (args: BuildWinstonForRootArgs): WinstonModuleOptions => ({
  level: args.level ?? 'info',
  format: winston.format.combine(
    ...(args.timestamp ? [winston.format.timestamp()] : []),
    utilities.format.nestLike(args.serviceName, {
      appName: true,
      extendedMeta: args.extendedMeta ?? true,
      colors: args.colors ?? true,
      prettyPrint: args.prettyPrint ?? false,
      logFormat: args.logFormat ?? 'console',
      hidePayload: args.hidePayload ?? false,
    }),
  ),
  transports: args.transports ?? [new winston.transports.Console()],
});

export const tryWrapper = <T>(fn: () => T): (() => T | undefined) => {
  return () => {
    try {
      return fn();
    } catch (error) {
      return undefined;
    }
  };
};
