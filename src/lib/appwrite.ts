import { Client, Account, Databases, Graphql } from "appwrite";

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!);

export const account = new Account(client);
export const databases = new Databases(client);
export const graphql = new Graphql(client);

export const APPWRITE_DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;
export const CANTEEN_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_CANTEEN_COLLECTION_ID!;
export const USERS_META_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_USERS_META_COLLECTION_ID!;

export default client;
