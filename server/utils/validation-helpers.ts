import { readBody, getQuery, getRouterParams } from 'h3';
import { z } from 'zod';
import type { H3Event } from 'h3';

export async function validateBody<T>(event: H3Event, schema: z.ZodSchema<T>): Promise<T> {
  const body = await readBody(event);
  return schema.parse(body);
}

export function validateQuery<T>(event: H3Event, schema: z.ZodSchema<T>): T {
  const query = getQuery(event);
  return schema.parse(query);
}

export function validateParams<T>(event: H3Event, schema: z.ZodSchema<T>): T {
  const params = getRouterParams(event);
  return schema.parse(params);
}
