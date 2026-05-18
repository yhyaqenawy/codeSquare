import crypto from 'crypto';
import {
    CreateCommentRequest, CreateCommentResponse,
    DeleteCommentRequest, DeleteCommentResponse,
    ListCommentsRequest, ListCommentsResponse
} from '../api';
import { db } from '../datastore';
import { Comment, ExpressHandler, JwtObject } from '../types';

export const createCommentHandler: ExpressHandler<CreateCommentRequest, CreateCommentResponse> = async (req, res) => {
    const { postId, comment } = req.body;
    if (!postId || !comment) {
        return res.status(400).send({ error: 'postId and comment are required' });
    }
    const post = await db.getPostById(postId);
    if (!post) return res.status(404).send({ error: 'Post not found' });

    const { userId } = (req as any).user as JwtObject;
    const newComment: Comment = {
        id: crypto.randomUUID(),
        userId,
        postId,
        comment,
        postedAt: Date.now(),
    };
    await db.createComment(newComment);
    return res.sendStatus(200);
};

export const listCommentsHandler: ExpressHandler<ListCommentsRequest, ListCommentsResponse> = async (req, res) => {
    const { postId } = req.query as any;
    if (!postId) return res.status(400).send({ error: 'postId query param is required' });
    const comments = await db.listComments(postId);
    return res.status(200).send({ comments });
};

export const deleteCommentHandler: ExpressHandler<DeleteCommentRequest, DeleteCommentResponse> = async (req, res) => {
    const { id } = req.params as any;
    if (!id) return res.sendStatus(400);
    const { userId } = (req as any).user as JwtObject;
    const comment = await db.getCommentById(id);
    if (!comment) return res.sendStatus(404);
    if (comment.userId !== userId) return res.sendStatus(403);
    await db.deleteComment(id);
    return res.sendStatus(200);
};

