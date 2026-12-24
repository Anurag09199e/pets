import type { NextFunction, Request, Response } from 'express';
import { z, type ZodType } from 'zod';

interface ValidationSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

export interface ValidatedData<
  TBody = unknown,
  TQuery = unknown,
  TParams = unknown,
> {
  body: TBody;
  query: TQuery;
  params: TParams;
}

// Express 5 exposes req.query as a read-only getter, so parsed query/params are
// stored on res.locals.validated rather than mutating req.query directly.
export function validate(schemas: ValidationSchemas) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const current = (res.locals.validated ?? {}) as Partial<ValidatedData>;

      if (schemas.body) {
        const parsedBody = schemas.body.parse(req.body);
        req.body = parsedBody;
        current.body = parsedBody;
      }
      if (schemas.query) {
        current.query = schemas.query.parse(req.query);
      }
      if (schemas.params) {
        current.params = schemas.params.parse(req.params);
      }

      res.locals.validated = current;
      next();
    } catch (error) {
      next(error);
    }
  };
}

export const idParamSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid identifier format'),
});

export const applicationIdParamSchema = z.object({
  applicationId: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/, 'Invalid application identifier format'),
});
