import { z } from "zod";

export type ValidationIssue = {
  path: string;
  message: string;
  code: string;
  expected?: unknown;
  received?: unknown;
  minimum?: number;
  maximum?: number;
  inclusive?: boolean;
  exact?: number;
  options?: unknown[];
  validation?: string;
};

export function formatZodError(error: z.ZodError): ValidationIssue[] {
  return error.issues.map((i) => {
    const anyI = i as any;
    const base: ValidationIssue = {
      path: Array.isArray(anyI.path) ? anyI.path.join(".") : String(anyI.path),
      message: anyI.message,
      code: String(anyI.code),
    };

    // populate common extra fields when present
    if (anyI.expected !== undefined) base.expected = anyI.expected;
    if (anyI.received !== undefined) base.received = anyI.received;
    if (anyI.minimum !== undefined) base.minimum = anyI.minimum;
    if (anyI.maximum !== undefined) base.maximum = anyI.maximum;
    if (anyI.inclusive !== undefined) base.inclusive = anyI.inclusive;
    if (anyI.exact !== undefined) base.exact = anyI.exact;
    if (anyI.options !== undefined) base.options = anyI.options;
    if (anyI.validation !== undefined) base.validation = anyI.validation;

    return base;
  });
}

export function hasMissingFields(error: z.ZodError): boolean {
  // Zod represents missing fields as invalid_type with received undefined
  return error.issues.some((i: any) => {
    try {
      return (
        i.code === "invalid_type" &&
        (i.received === undefined || i.received === "undefined")
      );
    } catch (e) {
      return false;
    }
  });
}
