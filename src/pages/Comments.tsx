import { useEffect, useState } from "react";
import { getGamesRequest } from "../services/gameService";
import {
  getCommentsRequest,
  createCommentRequest,
  updateCommentRequest,
  deleteCommentRequest,
} from "../services/commentService";
import type { Game } from "../data/games";
import type { Comment } from "../data/comments";

function Comments() {
  const [games, setGames] = useState<Game[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [selectedGame, setSelectedGame] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [formGameId, setFormGameId] = useState("");
  const [formContent, setFormContent] = useState("");
  const [formStatus, setFormStatus] = useState<Comment["status"]>("PUBLICADO");

  useEffect(() => {
    async function loadData() {
      try {
        const [gamesResponse, commentsResponse] = await Promise.all([
          getGamesRequest(),
          getCommentsRequest(),
        ]);

        setGames(gamesResponse);
        setComments(commentsResponse);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar los comentarios.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredComments = comments.filter((comment) => {
    const matchesSearch =
      comment.content.toLowerCase().includes(search.toLowerCase()) ||
      comment.game.title.toLowerCase().includes(search.toLowerCase());

    const matchesGame =
      selectedGame === "all" || comment.game._id === selectedGame;

    return matchesSearch && matchesGame;
  });

  function handleCreate() {
    setEditingCommentId(null);
    setFormGameId("");
    setFormContent("");
    setFormStatus("PUBLICADO");
    setShowForm(true);
  }

  function handleEdit(comment: Comment) {
    setEditingCommentId(comment._id);
    setFormGameId(comment.game._id);
    setFormContent(comment.content);
    setFormStatus(comment.status);
    setShowForm(true);
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!formGameId || !formContent.trim()) {
      return;
    }

    try {
      const data = {
        gameId: formGameId,
        content: formContent.trim(),
        status: formStatus,
      };

      if (editingCommentId !== null) {
        await updateCommentRequest(editingCommentId, data);
      } else {
        await createCommentRequest(data);
      }

      const updatedComments = await getCommentsRequest();
      setComments(updatedComments);

      setShowForm(false);
      setEditingCommentId(null);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "No se pudo guardar el comentario.",
      );
    }
  }

  async function handleDelete(commentId: string) {
    const confirmed = window.confirm(
      "¿Estás seguro de que quieres eliminar este comentario?",
    );

    if (!confirmed) return;

    try {
      await deleteCommentRequest(commentId);

      setComments((currentComments) =>
        currentComments.filter((comment) => comment._id !== commentId),
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el comentario.",
      );
    }
  }

  if (isLoading) {
    return <div className="comments-page">CARGANDO COMENTARIOS...</div>;
  }

  if (error) {
    return <div className="comments-page">ERROR: {error}</div>;
  }

  return (
    <div className="comments-page">
      <div className="document-reference">
        <span>G.A. / ARCHIVO PERSONAL</span>
        <span>SECCIÓN 03 - REGISTRO DE COMENTARIOS</span>
      </div>

      <section className="comments-heading">
        <div>
          <h2>COMMENTS</h2>
          <p>Todo expediente guarda una historia.</p>
          <small>Registro de observaciones personales.</small>
        </div>

        <button
          className="comment-create-button"
          onClick={handleCreate}
          disabled={games.length === 0}
        >
          + NUEVO COMENTARIO
        </button>
      </section>

      <div className="comments-summary">
        <span>{comments.length} COMENTARIOS</span>
        <span>
          {comments.filter((comment) => comment.status === "PUBLICADO").length}{" "}
          PUBLICADOS
        </span>
        <span>
          {comments.filter((comment) => comment.status === "BORRADOR").length}{" "}
          BORRADORES
        </span>
      </div>

      {showForm && (
        <form className="comment-form" onSubmit={handleSubmit}>
          <h3>
            {editingCommentId !== null
              ? "EDITAR COMENTARIO"
              : "NUEVO COMENTARIO"}
          </h3>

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
            <button type="submit">
              {editingCommentId !== null
                ? "GUARDAR CAMBIOS"
                : "CREAR COMENTARIO"}
            </button>

            <button type="button" onClick={() => setShowForm(false)}>
              CANCELAR
            </button>
          </div>
        </form>
      )}

      <div className="comments-filters">
        <input
          type="text"
          placeholder="BUSCAR COMENTARIO O VIDEOJUEGO..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={selectedGame}
          onChange={(event) => setSelectedGame(event.target.value)}
        >
          <option value="all">VIDEOJUEGO: TODOS</option>

          {games.map((game) => (
            <option key={game._id} value={game._id}>
              {game.title}
            </option>
          ))}
        </select>
      </div>

      <div className="comments-list">
        {filteredComments.length > 0 ? (
          filteredComments.map((comment) => (
            <article className="comment-card" key={comment._id}>
              <div className="comment-card-reference">
                <span>
                  COMENTARIO N.º {comment._id.slice(-3).toUpperCase()}
                </span>
                <span>
                  {new Date(comment.date).toLocaleDateString("es-ES")}
                </span>
              </div>

              <h3>{comment.game.title}</h3>

              <p>{comment.content}</p>

              <div className="comment-card-footer">
                <span
                  className={
                    comment.status === "PUBLICADO" ? "completed" : "in-progress"
                  }
                >
                  {comment.status}
                </span>

                <div className="comment-actions">
                  <button type="button" onClick={() => handleEdit(comment)}>
                    EDITAR
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(comment._id)}
                  >
                    ELIMINAR
                  </button>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="comments-empty">
            <h3>NINGÚN REGISTRO ENCONTRADO</h3>
            <p>No hay comentarios que coincidan con la búsqueda.</p>
          </div>
        )}
      </div>

      <div className="document-footer">
        MOSTRANDO {filteredComments.length} DE {comments.length} COMENTARIOS
      </div>
    </div>
  );
}

export default Comments;
