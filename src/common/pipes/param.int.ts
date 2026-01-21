import { Param, ParseIntPipe } from '@nestjs/common';

export function IntParam(name: string): ParameterDecorator {
  return Param(name, ParseIntPipe);
}
