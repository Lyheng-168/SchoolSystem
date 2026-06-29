const { Client, Databases, Storage, Account, Query, ID } = Appwrite;

const endpoint = "https://nyc.cloud.appwrite.io/v1";
const projectID = "lyheng1";
const databaseID = "6a1648b6003a3aabe388";
const storageID = "teacher_images";

const client = new Client()
  .setEndpoint(endpoint)
  .setProject(projectID);

const databases = new Databases(client);
const storage = new Storage(client);
const account = new Account(client);

export {
  client,
  databases,
  storage,
  account,
  databaseID,
  storageID,
  Query,
  ID
};