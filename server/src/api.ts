import { Comment, Post, User } from "./types";
 //Post APIs
 export interface listPostsRequest {};
 export interface listPostsResponse {
    posts:Post[]
 }
export type CreatePostRequest = Pick<Post,"title"|"url"|"userId">;
export interface CreatePostResponse {}
export interface GetPostRequest {}
export interface GetPostResponse {
    post: Post;
}
export interface DeletePostRequest {}
export interface DeletePostResponse {}

//User APIs
export type SignUpRequest = Pick<User,'email'|'firstName'|'lastName'|'username'|'password'>;
export interface SignUpResponse {
    jwt: string;
}
export interface SignInRequest {
    login: string;
    password: string;
}
export type SignInResponse = {
    user: Pick<User,'email'|'firstName'|'lastName'|'username'|'id'>;
    jwt:string;
}
export interface SignOutRequest {}
export interface SignOutResponse {}

// Comment APIs
export type CreateCommentRequest = Pick<Comment, 'postId' | 'comment'>;
export interface CreateCommentResponse {}
export interface ListCommentsRequest {}
export interface ListCommentsResponse {
    comments: Comment[];
}
export interface DeleteCommentRequest {}
export interface DeleteCommentResponse {}

// Like APIs
export type CreateLikeRequest = Pick<Comment, 'postId'>;
export interface CreateLikeResponse {}
