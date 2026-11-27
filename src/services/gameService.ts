import { apiFetch } from "./api";
import type { Game } from "../data/games";

export interface GameData {
  title: string;
  platform: string;
  year: number;
  completed: boolean;
  genre: string;
  developer: string;
  synopsis: string;
  imageUrl: string;
  purchaseDate: string;
  personalNotes: string;
}

export function getGamesRequest(): Promise<Game[]> {
  return apiFetch<Game[]>("/library");
}

export function getGameByIdRequest(id: string): Promise<Game> {
  return apiFetch<Game>(`/library/${id}`);
}

export async function createGameRequest(data: GameData): Promise<void> {
  await apiFetch<unknown>("/purchased_games", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateGameRequest(
  id: string,
  data: GameData,
): Promise<void> {
  await apiFetch<unknown>(`/purchased_games/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteGameRequest(id: string): Promise<void> {
  await apiFetch<unknown>(`/purchased_games/${id}`, {
    method: "DELETE",
  });
}
