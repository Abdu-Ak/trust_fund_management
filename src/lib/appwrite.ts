import { Client, Account, Databases, Graphql, TablesDB } from "appwrite";

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!);

export const account = new Account(client);
export const databases = new Databases(client);
export const tablesDB = new TablesDB(client);
export const graphql = new Graphql(client);

export const APPWRITE_DATABASE_ID =
  process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;
// Table IDs (TablesDB terminology — same IDs, collections are now called tables)
export const CANTEEN_TABLE_ID =
  process.env.NEXT_PUBLIC_APPWRITE_CANTEEN_COLLECTION_ID!;
export const USERS_META_TABLE_ID =
  process.env.NEXT_PUBLIC_APPWRITE_USERS_META_COLLECTION_ID!;
export const ADMINS_TABLE_ID =
  process.env.NEXT_PUBLIC_APPWRITE_ADMINS_COLLECTION_ID!;

export default client;
