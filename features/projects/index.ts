// Public entry for the projects feature. Other features/UI import only from here (Rule 2).
export type { ActionResult } from "@/lib/action";

export {
  createProjectAction,
  listProjectsAction,
  getProjectAction,
  updateProjectAction,
  archiveProjectAction,
  deleteProjectAction,
} from "./actions";

// Cross-feature ownership check (used by scripts/thumbnails to validate projectId).
export { userOwnsProject } from "./data";

export {
  projectStatusSchema,
  createProjectSchema,
  updateProjectSchema,
  listProjectsSchema,
  type ProjectStatus,
  type CreateProjectInput,
  type UpdateProjectInput,
  type ListProjectsInput,
} from "./types";
