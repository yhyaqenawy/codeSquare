import type { Post, User, Comment, Like } from "../../types";
import type { Datastore } from "../index";


export class InMemoryDatastore implements Datastore {
    getCommentById(id: string): Promise<Comment | undefined> {
        throw new Error("Method not implemented.");
    }
    getUserById(id: string): Promise<User | undefined> {
        return Promise.resolve(this.users.find(user => user.id === id));
    }
    private posts: Post[] = [];
    private users: User[] = [];
    private comments: Comment[] = [];
    private likes: Like[] = [];
    listPosts(): Promise<Post[]> {
        return Promise.resolve(this.posts);

    }
    createPost(post: Post): Promise<void> {
        this.posts.push(post);
        return Promise.resolve();
    }
    getPostById(id: string): Promise<Post | undefined> {
        return Promise.resolve(this.posts.find(post => post.id === id));
    }
    deletePost(id: string): Promise<void> {
        const index = this.posts.findIndex(post => post.id === id);
        if (index == -1) {
            return Promise.resolve();
        }
        this.posts.splice(index, 1);
        return Promise.resolve();
    }
    createUser(user: User): Promise<void> {
        this.users.push(user);
        return Promise.resolve();
    }
    getUserByEmail(email: string): Promise<User | undefined> {
        return Promise.resolve(this.users.find(user => user.email === email));
    }
    getUserByUsername(username: string): Promise<User | undefined> {
        return Promise.resolve(this.users.find(user => user.username === username));
    }
    createComment(comment: Comment): Promise<void> {
        this.comments.push(comment);
        return Promise.resolve();
    }
    listComments(postId: string): Promise<Comment[]> {
        return Promise.resolve(this.comments.filter(comment => comment.postId === postId));
    }
    deleteComment(id: string): Promise<void> {
        const index = this.comments.findIndex(comment => comment.id === id);
        if (index === -1) {
            return Promise.resolve();
        }
        this.comments.splice(index, 1);
        return Promise.resolve();
    }
    createLike(like: Like): Promise<void> {
        this.likes.push(like);
        return Promise.resolve();
    }
}