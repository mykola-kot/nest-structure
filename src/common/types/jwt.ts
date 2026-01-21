export class JwtPayloadDto {
  sub!: number;
  sessionId!: string;
  isRoot?: boolean;
}

export class AccessPayloadDto implements JwtPayloadDto {
  sub!: number;
  sessionId!: string;
  name!: string;
  isRoot?: boolean;
}
