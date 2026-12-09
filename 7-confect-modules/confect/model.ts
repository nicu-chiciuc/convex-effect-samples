// The tables with their names, and `Id` for them. Specs and clients import
// this file, so it holds nothing from `@confect/server`. Add a line here for
// each new table.
import * as GenericId from "@confect/core/GenericId";
import type * as Table from "@confect/core/Table";
import type { SystemTableNames } from "convex/server";
import messagesTable from "./tables/messages";

export const messages = messagesTable("messages");

type TableNames = Table.Name<typeof messages>;

export const Id = <const TableName extends TableNames | SystemTableNames>(tableName: TableName) =>
  GenericId.GenericId(tableName);
