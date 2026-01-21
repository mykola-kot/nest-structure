import {
  BadRequestException,
  FileTypeValidator,
  Injectable,
  ParseFilePipe,
  PipeTransform,
  UploadedFile,
} from '@nestjs/common';
import { IMAGE_FILE_TYPE_REGEX } from '../utils';

export function ImageFileParam(options: { required?: boolean } = { required: true }): ParameterDecorator {
  return UploadedFile(
    new ParseFilePipe({
      fileIsRequired: options.required,
      validators: [new FileTypeValidator({ fileType: IMAGE_FILE_TYPE_REGEX })],
    }),
  );
}

@Injectable()
export class ImageFilesValidationPipe implements PipeTransform {
  private readonly requiredField?: string;

  constructor(options?: { requiredField?: string }) {
    this.requiredField = options?.requiredField;
  }

  async transform(value: Record<string, Express.Multer.File[]>) {
    const validator = new FileTypeValidator({ fileType: IMAGE_FILE_TYPE_REGEX });
    const allFiles = Object.values(value || {}).flat();

    if (this.requiredField) {
      const files = value?.[this.requiredField];
      if (!files || files.length === 0) {
        throw new BadRequestException(`The "${this.requiredField}" file field is required.`);
      }
    }

    for (const file of allFiles) {
      const isValid = await validator.isValid(file);
      if (!isValid) {
        throw new BadRequestException(
          `Invalid file type: ${file.originalname}. Only JPG, JPEG, PNG, AVIF, SVG, and WEBP are allowed.`,
        );
      }
    }

    return value;
  }
}
