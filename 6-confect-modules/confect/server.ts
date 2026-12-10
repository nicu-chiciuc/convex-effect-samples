// The schema, and the builders and services typed by it: what
// `confect/_generated/server.ts` and `services.ts` hold in a Confect app
// with codegen. Add a table to `schema` when you add one to `model.ts`.
import {
  DatabaseReader as DatabaseReader_,
  DatabaseSchema,
  DatabaseWriter as DatabaseWriter_,
  QueryRunner as QueryRunner_,
} from "@confect/server";
import * as FunctionImpl_ from "@confect/server/FunctionImpl";
import { messages } from "./model";

export * as GroupImpl from "@confect/server/GroupImpl";

export const schema = DatabaseSchema.make({ messages });

export const FunctionImpl = FunctionImpl_.builder<typeof schema>();

export const DatabaseReader = DatabaseReader_.DatabaseReader<typeof schema>();
export const DatabaseWriter = DatabaseWriter_.DatabaseWriter<typeof schema>();
export const QueryRunner = QueryRunner_.QueryRunner;
