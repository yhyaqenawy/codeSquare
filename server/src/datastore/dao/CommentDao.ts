import type { Comment } from "../../types.js";
export interface CommentDao{
    createComment(comment: Comment): Promise<void>;
    listComments(postId: string): Promise<Comment[]>;
    getCommentById(id: string): Promise<Comment | undefined>;
    deleteComment(id: string): Promise<void>;
}