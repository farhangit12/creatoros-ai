"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import { userOwnsProject } from "@/features/projects";
import * as data from "./data";
import {
  createScriptSchema,
  listScriptsSchema,
  updateScriptSchema,
} from "./types";

export async function createScriptAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.createScript>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = createScriptSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  // A linked project must belong to the caller (cross-feature ownership, Rule 6).
  if (parsed.data.projectId && !(await userOwnsProject(userId, parsed.data.projectId))) {
    return fail("Invalid project");
  }

  return ok(await data.createScript(userId, parsed.data));
}

export async function listScriptsAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listScripts>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listScriptsSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.listScripts(userId, parsed.data));
}

export async function getScriptAction(
  id: string,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.getScript>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const script = await data.getScript(userId, id);
  if (!script) return fail("Not found");
  return ok(script);
}

export async function updateScriptAction(
  id: string,
  input: unknown,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.updateScript>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = updateScriptSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  if (
    typeof parsed.data.projectId === "string" &&
    !(await userOwnsProject(userId, parsed.data.projectId))
  ) {
    return fail("Invalid project");
  }

  const script = await data.updateScript(userId, id, parsed.data);
  if (!script) return fail("Not found");
  return ok(script);
}

export async function deleteScriptAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const deleted = await data.softDeleteScript(userId, id);
  if (!deleted) return fail("Not found");
  return ok({ id });
}
