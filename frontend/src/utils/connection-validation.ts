type Schema = Record<string, string>;

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

const COMPATIBLE_TYPES: Record<string, string[]> = {
  integer: ['integer', 'number'],
  number: ['number'],
  string: ['string'],
  boolean: ['boolean'],
  array: ['array'],
  object: ['object'],
};

function isTypeCompatible(sourceType: string, targetType: string): boolean {
  const allowed = COMPATIBLE_TYPES[sourceType];
  if (!allowed) return sourceType === targetType;
  return allowed.includes(targetType);
}

export function validateConnection(
  sourceOutputSchema: Schema,
  targetInputSchema: Schema,
): ValidationResult {
  const errors: string[] = [];

  // Every field in target input must exist in source output with compatible type
  for (const [field, targetTypeDef] of Object.entries(targetInputSchema)) {
    const targetType = String(targetTypeDef);
    const sourceTypeDef = sourceOutputSchema[field];
    if (sourceTypeDef === undefined) {
      errors.push(`${field}: missing in source output`);
      continue;
    }
    const sourceType = String(sourceTypeDef);
    if (!isTypeCompatible(sourceType, targetType)) {
      errors.push(`${field}: ${sourceType} → ${targetType} (type mismatch)`);
    }
  }

  return { valid: errors.length === 0, errors };
}
