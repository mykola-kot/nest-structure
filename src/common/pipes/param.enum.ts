import { Param, ParseEnumPipe } from '@nestjs/common';

export function EnumParam(name: string, enumType: any): ParameterDecorator {
  return Param(name, new ParseEnumPipe(enumType));
}
