import { RequestHandler } from "express";
import {db} from "../datastore/index";
import { ExpressHandler, JwtObject, Post } from "../types";
import crypto from "crypto";
import {
    CreatePostRequest, CreatePostResponse,
    DeletePostRequest, DeletePostResponse,
    GetPostRequest, GetPostResponse,
    listPostsRequest, listPostsResponse
} from "../api";

export const listPostsHandler:ExpressHandler<listPostsRequest,listPostsResponse> = async (req, res) => {
    res.send({ posts: await db.listPosts() });
}

export const getPostHandler:ExpressHandler<GetPostRequest,GetPostResponse> = async (req, res) => {
    const { id } = req.params as any;
    if (!id) return res.sendStatus(400);
    const post = await db.getPostById(id);
    if (!post) return res.sendStatus(404);
    return res.status(200).send({ post });
}

export const createPostHandler:ExpressHandler<CreatePostRequest,CreatePostResponse> = async (req, res) => {
    if(!req.body.title||!req.body.url){
       return res.status(400).send({ error: 'title and url are required' });
    }
    // userId comes from the verified JWT via authMiddleware
    const { userId } = (req as any).user as JwtObject;
    const post:Post = {
        id:crypto.randomUUID(),
        title:req.body.title,
        url:req.body.url,
        userId,
        postedAt:Date.now()
    }
   await db.createPost(post);
    return res.sendStatus(200);
}

export const deletePostHandler:ExpressHandler<DeletePostRequest,DeletePostResponse> = async (req, res) => {
    const { id } = req.params as any;
    if (!id) return res.sendStatus(400);
    const { userId } = (req as any).user as JwtObject;
    const post = await db.getPostById(id);
    if (!post) return res.sendStatus(404);
    if (post.userId !== userId) return res.sendStatus(403);
    await db.deletePost(id);
    return res.sendStatus(200);
}
