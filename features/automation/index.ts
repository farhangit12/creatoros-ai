// Public entry for the automation feature (Rule 2).
export type { ActionResult } from "@/lib/action";

export {
  createWorkflowAction,
  listWorkflowsAction,
  getWorkflowAction,
  updateWorkflowAction,
  deleteWorkflowAction,
  listWorkflowRunsAction,
  requestWorkflowRunAction,
} from "./actions";

export {
  createWorkflowSchema,
  updateWorkflowSchema,
  listWorkflowsSchema,
  type CreateWorkflowInput,
  type UpdateWorkflowInput,
  type ListWorkflowsInput,
} from "./types";
