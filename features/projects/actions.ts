"use server";

import { getCurrentSession } from "@/lib/auth/session";
import * as data from "./data";
import {
  createProjectSchema,
  listProjectsSchema,
  updateProjectSchema,
} from "./types";

// Discriminated result — errors carry a short message only, never internals (Rule 9).
export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

async function currentUserId(): Promise<string | null> {
  const session = await getCurrentSession();
  return session?.user?.id ?? null;
}

export async function createProjectAction(
  input: unknown,
): Promise<ActionResult<Awaited<ReturnType<typeof data.createProject>>>> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "Unauthorized" }; // deny by default (Rule 8)

  const parsed = createProjectSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid input" };

  const project = await data.createProject(userId, parsed.data);
  return { ok: true, data: project };
}

export async function listProjectsAction(
  input: unknown = {},
): Promise<ActionResult<Awaited<ReturnType<typeof data.listProjects>>>> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "Unauthorized" };

  const parsed = listProjectsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid input" };

  const projects = await data.listProjects(userId, parsed.data);
  return { ok: true, data: projects };
}

export async function getProjectAction(
  id: string,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.getProject>>>>> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "Unauthorized" };

  const project = await data.getProject(userId, id);
  if (!project) return { ok: false, error: "Not found" };
  return { ok: true, data: project };
}

export async function updateProjectAction(
  id: string,
  input: unknown,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.updateProject>>>>> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "Unauthorized" };

  const parsed = updateProjectSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid input" };

  const project = await data.updateProject(userId, id, parsed.data);
  if (!project) return { ok: false, error: "Not found" };
  return { ok: true, data: project };
}

export async function archiveProjectAction(
  id: string,
): Promise<ActionResult<NonNullable<Awaited<ReturnType<typeof data.archiveProject>>>>> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, error: "Unauthorized" };

  const project = await data.archiveProject(userId, id);
  if (!project) return { ok: false, error: "Not found" };
  return { ok: true, data: project };
}
