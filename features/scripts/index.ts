// Public entry for the scripts (Script Studio) feature (Rule 2).
export type { ActionResult } from "@/lib/action";

export {
  createScriptAction,
  listScriptsAction,
  getScriptAction,
  updateScriptAction,
  deleteScriptAction,
} from "./actions";

export {
  createScriptSchema,
  updateScriptSchema,
  listScriptsSchema,
  type CreateScriptInput,
  type UpdateScriptInput,
  type ListScriptsInput,
} from "./types";
