/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

export function IsOrderBy(
  allowedFields: string[],
  validationOptions?: ValidationOptions,
) {
  const allowedDirections = ['asc', 'desc'];

  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isOrderBy',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, _args: ValidationArguments) {
          if (!value || typeof value !== 'string') return true;
          const parts = value.split(',').map((p) => p.trim());
          for (const part of parts) {
            const [field, direction] = part.split(' ');
            if (
              !allowedFields.includes(field) ||
              !allowedDirections.includes((direction || '').toLowerCase())
            ) {
              return false;
            }
          }
          return true;
        },
        defaultMessage(_args: ValidationArguments) {
          return `orderBy must be in the format "[field] [asc|desc]" separated by commas and valid fields are ${allowedFields.join(', ')}`;
        },
      },
    });
  };
}
