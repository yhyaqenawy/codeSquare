import type { CommentDao } from "./dao/CommentDao.js";
import type { LikeDao } from "./dao/LikeDao.js";
// import { InMemoryDatastore } from "./memorydb/index";
import type { PostDao } from "./dao/PostDao.js";
import type { UserDao } from "./dao/UserDao.js";
import { SqlDatastore } from "./sql/index";


export interface Datastore extends PostDao, UserDao, CommentDao, LikeDao { }

export let db: Datastore;

export async function initDb() {
    // db = new InMemoryDatastore();
    db = await new SqlDatastore().openDb();
}

