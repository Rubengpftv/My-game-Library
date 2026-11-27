export interface Game {
  _id: string;
  title: string;
  platform: string;
  year: number;
  completed: boolean;
  genre: string;
  developer: string;
  synopsis: string;
  imageUrl?: string | null;
  purchaseDate?: string | null;
  personalNotes: string;
  score: number | null;
  latestComment: string | null;
}
