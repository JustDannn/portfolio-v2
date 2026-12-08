import { z } from "zod";

export type ActionState = {
  ok: boolean;
  message?: string;
  errors?: Record<string, string[] | undefined>;
  // Changes on every submit so the client can react to repeated results.
  at?: number;
} | null;

export function invalid(error: z.ZodError): ActionState {
  return {
    ok: false,
    message: "Please fix the highlighted fields.",
    errors: z.flattenError(error).fieldErrors as Record<string, string[] | undefined>,
    at: Date.now(),
  };
}

export function failed(message: string): ActionState {
  return { ok: false, message, at: Date.now() };
}

export function succeeded(message: string): ActionState {
  return { ok: true, message, at: Date.now() };
}

// Postgres unique violation -> friendly field error.
export function dbError(error: { code?: string; message: string }, uniqueField?: string): ActionState {
  if (error.code === "23505" && uniqueField) {
    return { ok: false, message: "That value is already used.", errors: { [uniqueField]: ["Already used, pick another."] }, at: Date.now() };
  }
  return failed(error.message);
}
