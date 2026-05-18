import express from 'express';
import dotenv from 'dotenv';
dotenv.config();

import { initDb } from './datastore';
import { signInHandler, signUpHandler } from './handlers/authHandller';
import { createPostHandler, deletePostHandler, getPostHandler, listPostsHandler } from './handlers/postHandlers';
import { createCommentHandler, deleteCommentHandler, listCommentsHandler } from './handlers/commentHandlers';
import { createLikeHandler } from './handlers/likeHandlers';
import { requestLoggerMiddleware } from './middleware/loggerMiddleware';
import { errHandler } from './middleware/errorMiddleware';
import { authMiddleware } from './middleware/authMiddleware';

(async () => {
    await initDb();
    const app = express();
    app.use(express.json());
    app.use(requestLoggerMiddleware);

    // ── Public routes (no auth required) ──────────────────────────────────────
    app.post('/signup', signUpHandler);
    app.post('/signin', signInHandler);

    // ── Protected routes (JWT required) ───────────────────────────────────────
    app.use(authMiddleware);

    // Auth
    app.post('/signout', (_req, res) => res.sendStatus(200));

    // Posts
    app.get('/posts',       listPostsHandler);
    app.post('/posts',      createPostHandler);
    app.get('/posts/:id',   getPostHandler);
    app.delete('/posts/:id', deletePostHandler);

    // Likes
    app.post('/likes', createLikeHandler);

    // Comments
    app.post('/comments',      createCommentHandler);
    app.get('/comments',       listCommentsHandler);       // ?postId=<id>
    app.delete('/comments/:id', deleteCommentHandler);

    app.use(errHandler);

    app.listen(5000, () => {
        console.log('🚀 Server is running on port 5000');
    });
})();