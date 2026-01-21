import superjson from 'superjson';
import { Prisma } from '../../../prisma/.generated/client';

superjson.registerCustom(
  {
    isApplicable: (v: any): v is Prisma.Decimal => Prisma.Decimal.isDecimal(v),
    serialize: (v: any) => v.toJSON(),
    deserialize: (v: any) => new Prisma.Decimal(v),
  },
  'decimal',
);

function sanitize(value: string): string {
  return value.replace(/[^a-zA-Z0-9_.-]/g, '_');
}

function serializeValue(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }

  if (typeof value === 'string') {
    return sanitize(value);
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  if (value instanceof Date) {
    return value.toISOString().replace(/[-:]/g, '').replace('T', '-');
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return '';
    return value.sort().map(serializeValue).filter(Boolean).sort().join('.');
  }

  if (typeof value === 'object') {
    const sortedKeys = Object.keys(value).sort();
    const parts = sortedKeys
      .map((key) => {
        const val = serializeValue((value as Record<string, unknown>)[key]);
        return val ? `${key}.${val}` : '';
      })
      .filter(Boolean);
    return parts.join('_');
  }

  return sanitize(String(value));
}

export function cacheKey(prefix: string, args: any[]) {
  const parts = args.map((arg) => serializeValue(arg));
  return `${prefix}:${parts.join(':')}`;
}

export function cacheSerialize(value: unknown): string {
  return superjson.stringify(value);
}

export function cacheDeserialize<T = unknown>(value: string): T {
  return superjson.parse(value);
}
