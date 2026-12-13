// Public entry for the projects feature. Other features/UI import only from here (Rule 2).
export {
  createProjectAction,
  listProjectsAction,
  getProjectAction,
  updateProjectAction,
  archiveProjectAction,
  type ActionResult,
} from "./actions";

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
