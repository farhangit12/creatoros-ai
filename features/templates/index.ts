// Public entry for the templates (Templates) feature (Rule 2).
export type { ActionResult } from "@/lib/action";

export {
  createTemplateAction,
  listTemplatesAction,
  getTemplateAction,
  updateTemplateAction,
  deleteTemplateAction,
} from "./actions";

export {
  createTemplateSchema,
  updateTemplateSchema,
  listTemplatesSchema,
  type CreateTemplateInput,
  type UpdateTemplateInput,
  type ListTemplatesInput,
} from "./types";
