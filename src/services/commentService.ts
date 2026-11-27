import { apiFetch } from "./api";
import type { Comment } from "../data/comments";

export interface CreateCommentData {
  gameId: string;
  content: string;
  status: "PUBLICADO" | "BORRADOR";
}

export interface UpdateCommentData {
  gameId?: string;
  content?: string;
  status?: "PUBLICADO" | "BORRADOR";
}

interface DeleteCommentResponse {
  msg: string;
}

export function getCommentsRequest(): Promise<Comment[]> {
  return apiFetch<Comment[]>("/comments");
}

export function getCommentByIdRequest(id: string): Promise<Comment> {
  return apiFetch<Comment>(`/comments/${id}`);
}

export function createCommentRequest(
  data: CreateCommentData,
): Promise<Comment> {
  return apiFetch<Comment>("/comments", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateCommentRequest(
  id: string,
  data: UpdateCommentData,
): Promise<Comment> {
  return apiFetch<Comment>(`/comments/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteCommentRequest(
  id: string,
): Promise<DeleteCommentResponse> {
  return apiFetch<DeleteCommentResponse>(`/comments/${id}`, {
    method: "DELETE",
  });
}
