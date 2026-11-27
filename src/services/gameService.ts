import { apiFetch } from "./api";
import type { Game } from "../data/games";

export function getGamesRequest(): Promise<Game[]> {
  return apiFetch<Game[]>("/library");
}


export function getGameByIdRequest(id: string): Promise<Game> {
  return apiFetch<Game>(`/library/${id}`);
}
