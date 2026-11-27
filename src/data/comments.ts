export interface Comment {
  _id: string;
  game: {
    _id: string;
    title: string;
  };
  date: string;
  content: string;
  status: "PUBLICADO" | "BORRADOR";
}
