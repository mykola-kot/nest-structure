import { Format } from 'logform';
import { format } from 'winston';
import { inspect } from 'util';
import safeStringify from 'fast-safe-stringify';

export type LogFormat = 'console' | 'gcp';

export type NestLikeConsoleFormatOptions = {
  colors?: boolean;
  prettyPrint?: boolean;
  processId?: boolean;
  appName?: boolean;
  extendedMeta?: boolean;
  logFormat?: LogFormat;
  hidePayload?: boolean;
};

const clc = {
  bold: (text: string) => `\x1B[1m${text}\x1B[0m`,
  green: (text: string) => `\x1B[32m${text}\x1B[39m`,
  yellow: (text: string) => `\x1B[33m${text}\x1B[39m`,
  red: (text: string) => `\x1B[31m${text}\x1B[39m`,
  magentaBright: (text: string) => `\x1B[95m${text}\x1B[39m`,
  cyanBright: (text: string) => `\x1B[96m${text}\x1B[39m`,
};

const nestLikeColorScheme: Record<string, (text: string) => string> = {
  log: clc.green,
  error: clc.red,
  warn: clc.yellow,
  debug: clc.magentaBright,
  verbose: clc.cyanBright,
};

const nestLikeConsoleFormat = (
  appName = 'NestWinston',
  options: NestLikeConsoleFormatOptions = {
    colors: !process.env.NO_COLOR,
    prettyPrint: false,
    processId: true,
    appName: true,
    extendedMeta: false,
    logFormat: 'console',
    hidePayload: false,
  },
): Format =>
  format.printf(({ context, level, timestamp, message, ms, ...meta }) => {
    if ('info' === level) {
      level = 'log';
    }

    if (options.logFormat === 'gcp') {
      return safeStringify({
        appName,
        timestamp,
        severity: level,
        context,
        message: `[${appName}] ${level.toUpperCase()} [${context}] ${message}`,
        ms,
        ...meta,
      });
    }

    if (timestamp && 'undefined' !== typeof timestamp) {
      // Only format the timestamp to a locale representation if it's ISO 8601 format. Any format
      // that is not a valid date string will throw, just ignore it (it will be printed as-is).
      try {
        if (timestamp === new Date(timestamp as string).toISOString()) {
          timestamp = new Date(timestamp).toLocaleString();
        }
      } catch (error) {
        // eslint-disable-next-line no-empty
      }
    }

    const color = (options.colors && nestLikeColorScheme[level]) || ((text: string): string => text);
    const yellow = options.colors ? clc.yellow : (text: string): string => text;

    const stringifiedMeta = safeStringify({
      ...(options.extendedMeta ? { context, level } : {}),
      ...meta,
    });
    const formattedMeta = options.prettyPrint
      ? inspect(JSON.parse(stringifiedMeta), { colors: options.colors, depth: null })
      : stringifiedMeta;

    return (
      (options.appName ? color(`[${appName}]`) + ' ' : '') +
      (options.processId ? color(String(process.pid)).padEnd(6) + ' ' : '') +
      ('undefined' !== typeof timestamp ? `${timestamp} ` : '') +
      `${color(level.toUpperCase().padStart(7))} ` +
      ('undefined' !== typeof context ? `${yellow('[' + context + ']')}` : '') +
      ('undefined' !== typeof message ? ` ${color(message as string)}` : '') +
      (!options.hidePayload && formattedMeta && formattedMeta !== '{}' ? ` - ${formattedMeta}` : '') +
      ('undefined' !== typeof ms ? ` ${yellow(ms as string)}` : '')
    );
  });

export const utilities = {
  format: {
    nestLike: nestLikeConsoleFormat,
  },
};
