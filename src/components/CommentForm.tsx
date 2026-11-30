import { useState, type FormEvent } from "react";
import type { Game } from "../data/games";
import type { Comment } from "../data/comments";

export interface CommentFormData {
  gameId: string;
  content: string;
  status: Comment["status"];
}

interface CommentFormProps {
  games: Game[];
  comment: Comment | null;
  onSubmit: (data: CommentFormData) => Promise<void>;
  onCancel: () => void;
}

function CommentForm({ games, comment, onSubmit, onCancel }: CommentFormProps) {
  const [formGameId, setFormGameId] = useState(comment?.game._id ?? "");
  const [formContent, setFormContent] = useState(comment?.content ?? "");
  const [formStatus, setFormStatus] = useState<Comment["status"]>(
    comment?.status ?? "PUBLICADO",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting || !formGameId || !formContent.trim()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await onSubmit({
        gameId: formGameId,
        content: formContent.trim(),
        status: formStatus,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <h3>{comment ? "EDITAR COMENTARIO" : "NUEVO COMENTARIO"}</h3>
      <label htmlFor="comment-game">VIDEOJUEGO</label>
      <select
        id="comment-game"
        value={formGameId}
        onChange={(event) => setFormGameId(event.target.value)}
        required
      >
        <option value="">SELECCIONA UN VIDEOJUEGO</option>

        {games.map((game) => (
          <option key={game._id} value={game._id}>
            {game.title}
          </option>
        ))}
      </select>
      <label htmlFor="comment-content">CONTENIDO</label>
      <textarea
        id="comment-content"
        value={formContent}
        onChange={(event) => setFormContent(event.target.value)}
        placeholder="ESCRIBE TUS OBSERVACIONES..."
        rows={4}
        required
      />
      <label htmlFor="comment-status">ESTADO</label>
      <select
        id="comment-status"
        value={formStatus}
        onChange={(event) =>
          setFormStatus(event.target.value as Comment["status"])
        }
      >
        <option value="PUBLICADO">PUBLICADO</option>
        <option value="BORRADOR">BORRADOR</option>
      </select>
      <div className="comment-form-actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "GUARDANDO..."
            : comment
              ? "GUARDAR CAMBIOS"
              : "CREAR COMENTARIO"}
        </button>

        <button type="button" onClick={onCancel} disabled={isSubmitting}>
          CANCELAR
        </button>
      </div>{" "}
    </form>
  );
}

export default CommentForm;
