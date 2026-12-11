import { type SchemaTypeDefinition } from "sanity"
import { postType } from "./postType"
import { authorType } from "./authorType"
import { subjectType } from "./subjectType"

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [postType, authorType, subjectType],
}
