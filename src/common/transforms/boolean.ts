import { Transform } from 'class-transformer';

export function TransformBooleanLike(
  values: any[] = [1, 0, true, false, 'true', 'false', 'enabled'],
): PropertyDecorator {
  return Transform(({ obj, key }) => {
    return values.includes(obj[key]) ? [true, 'true', 1, 'enabled'].includes(obj[key]) : undefined;
  });
}
