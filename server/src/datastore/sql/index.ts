import { Datastore } from "..";
import { Post, User, Comment, Like } from "../../types";
import sqlite3 from 'sqlite3'
import { open as sqliteOpen,Database } from 'sqlite'
import path from "node:path";

export class SqlDatastore implements Datastore {
    getUserById(id: string): Promise<User | undefined> {
       return this.db.get<User | undefined>('SELECT * FROM users WHERE id = ?', id);
    }
    private db!: Database<sqlite3.Database, sqlite3.Statement>;
    public async openDb(){
        this.db = await sqliteOpen({

      filename:path.join(__dirname, 'codersquare.sqlite'),
      driver: sqlite3.Database
    })
    this.db.run('PRAGMA foreign_keys = ON;');

    await this.db.migrate({
        migrationsPath: path.join(__dirname, 'migrations')
    })

    return this;
    }
    listPosts(): Promise<Post[]> {
       return this.db.all<Post[]>('SELECT * FROM posts');
    }
    async createPost(post: Post): Promise<void> {
        await this.db.run(
            'INSERT INTO posts (id, title, url, userId, postedAt) VALUES (?, ?, ?, ?, ?)',
            post.id,
            post.title,
            post.url,
            post.userId,
            post.postedAt
        );
    }
    getPostById(id: string): Promise<Post | undefined> {
        return this.db.get<Post | undefined>('SELECT * FROM posts WHERE id = ?', id);
    }
    async deletePost(id: string): Promise<void> {
        await this.db.run('DELETE FROM likes WHERE postId = ?', id);
        await this.db.run('DELETE FROM comments WHERE postId = ?', id);
        await this.db.run('DELETE FROM posts WHERE id = ?', id);
    }
    async createUser(user: User): Promise<void> {
        await this.db.run(
            'INSERT INTO users (id, email, firstName, lastName, username, password) VALUES (?, ?, ?, ?, ?, ?)',
            user.id,
            user.email,
            user.firstName,
            user.lastName,
            user.username,
            user.password
        );
    }
    getUserByEmail(email: string): Promise<User | undefined> {
        return this.db.get<User | undefined>('SELECT * FROM users WHERE email = ?', email);
    }
    getUserByUsername(username: string): Promise<User | undefined> {
        return this.db.get<User | undefined>('SELECT * FROM users WHERE username = ?', username);
    }
    async createComment(comment: Comment): Promise<void> {
        await this.db.run(
            'INSERT INTO comments (id, userId, postId, comment, postedAt) VALUES (?, ?, ?, ?, ?)',
            comment.id,
            comment.userId,
            comment.postId,
            comment.comment,
            comment.postedAt
        );
    }
    listComments(postId: string): Promise<Comment[]> {
        return this.db.all<Comment[]>('SELECT * FROM comments WHERE postId = ? ORDER BY postedAt DESC', postId);
    }
    getCommentById(id: string): Promise<Comment | undefined> {
        return this.db.get<Comment | undefined>('SELECT * FROM comments WHERE id = ?', id);
    }
    async deleteComment(id: string): Promise<void> {
        await this.db.run('DELETE FROM comments WHERE id = ?', id);
    }
    async createLike(like: Like): Promise<void> {
        await this.db.run(
            'INSERT OR IGNORE INTO likes (userId, postId) VALUES (?, ?)',
            like.userId,
            like.postId
        );
    }
}