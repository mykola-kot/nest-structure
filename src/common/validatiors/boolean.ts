import { applyDecorators } from '@nestjs/common';
import { IsBoolean } from 'class-validator';
import { TransformBooleanLike } from '../transforms';

export const IsBooleanLike = () => {
  return applyDecorators(TransformBooleanLike(), IsBoolean());
};
