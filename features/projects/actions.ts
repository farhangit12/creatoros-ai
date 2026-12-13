"use server";

import { type ActionResult, currentUserId, fail, ok } from "@/lib/action";
import * as data from "./data";
import {
  createProjectSchema,
  listProjectsSchema,
  updateProjectSchema,
} from "./types";

export async function createProjectAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.createProject>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized"); // deny by default (Rule 8)

  const parsed = createProjectSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.createProject(userId, parsed.data));
}

export async function listProjectsAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listProjects>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = listProjectsSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  return ok(await data.listProjects(userId, parsed.data));
}

export async function getProjectAction(
  id: string,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.getProject>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const project = await data.getProject(userId, id);
  if (!project) return fail("Not found");
  return ok(project);
}

export async function updateProjectAction(
  id: string,
  input: unknown,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.updateProject>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const parsed = updateProjectSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input");

  const project = await data.updateProject(userId, id, parsed.data);
  if (!project) return fail("Not found");
  return ok(project);
}

export async function archiveProjectAction(
  id: string,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.archiveProject>>>>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const project = await data.archiveProject(userId, id);
  if (!project) return fail("Not found");
  return ok(project);
}

export async function deleteProjectAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const userId = await currentUserId();
  if (!userId) return fail("Unauthorized");

  const deleted = await data.softDeleteProject(userId, id);
  if (!deleted) return fail("Not found");
  return ok({ id });
}
