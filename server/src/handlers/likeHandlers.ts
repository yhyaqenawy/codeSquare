import { CreateLikeRequest, CreateLikeResponse } from '../api';
import { db } from '../datastore';
import { ExpressHandler, JwtObject, Like } from '../types';

export const createLikeHandler: ExpressHandler<CreateLikeRequest, CreateLikeResponse> = async (req, res) => {
    const { postId } = req.body;
    if (!postId) return res.status(400).send({ error: 'postId is required' });

    const post = await db.getPostById(postId);
    if (!post) return res.status(404).send({ error: 'Post not found' });

    const { userId } = (req as any).user as JwtObject;
    const like: Like = { userId, postId };
    await db.createLike(like);
    return res.sendStatus(200);
};
