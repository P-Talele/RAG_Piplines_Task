import {
  IsOptional,
  IsISO8601,
  IsString,
  IsNotEmpty,
  MaxLength,
  ValidationError,
} from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';



export class IngestBodyDto {
  @IsOptional()
  @IsISO8601({}, { message: 'since must be a valid ISO 8601 date string' })
  since?: string;
}



export class QueryBodyDto {
  @IsString({ message: 'query must be a string' })
  @IsNotEmpty({ message: 'query must be a non-empty string' })
  @MaxLength(500, { message: 'query must not exceed 500 characters' })
  query!: string;
}


type FieldErrors = Record<string, string[]>;

function formatErrors(errors: ValidationError[]): FieldErrors {
  return errors.reduce<FieldErrors>((acc, err) => {
    const constraints = err.constraints;
    if (err.property && constraints) {
      acc[err.property] = Object.values(constraints);
    }
    return acc;
  }, {});
}


export async function validateDto<T extends object>(
  DtoClass: new () => T,
  body: unknown
): Promise<
  | { ok: true; value: T }
  | { ok: false; errors: FieldErrors }
> {
  const instance = plainToInstance(DtoClass, body);
  const errors = await validate(instance as object, {
    whitelist: true,
    forbidNonWhitelisted: false,
    stopAtFirstError: false,
  });

  if (errors.length > 0) {
    return { ok: false, errors: formatErrors(errors) };
  }
  return { ok: true, value: instance };
}
