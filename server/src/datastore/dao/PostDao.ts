import type { Post } from "../../types.js";

export interface PostDao {
    listPosts(): Promise<Post[]>;
    createPost(post: Post): Promise<void>;
    getPostById(id: string): Promise<Post | undefined>;
    deletePost(id: string): Promise<void>;
}