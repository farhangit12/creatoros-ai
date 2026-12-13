"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import * as data from "./data";
import {
  createTemplateSchema,
  listTemplatesSchema,
  updateTemplateSchema,
} from "./types";

export async function createTemplateAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.createTemplate>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = createTemplateSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.createTemplate(userId, parsed.data));
}

export async function listTemplatesAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listTemplates>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listTemplatesSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.listTemplates(userId, parsed.data));
}

export async function getTemplateAction(
  id: string,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.getTemplate>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const template = await data.getTemplate(userId, id);
  if (!template) return fail("Not found");
  return ok(template);
}

export async function updateTemplateAction(
  id: string,
  input: unknown,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.updateTemplate>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = updateTemplateSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  const template = await data.updateTemplate(userId, id, parsed.data);
  if (!template) return fail("Not found");
  return ok(template);
}

export async function deleteTemplateAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const deleted = await data.softDeleteTemplate(userId, id);
  if (!deleted) return fail("Not found");
  return ok({ id });
}
