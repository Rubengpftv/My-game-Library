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
import formatDate from "../utils/formatDate";
import CommentForm from "../components/CommentForm";
import type { CommentFormData } from "../components/CommentForm";
import ConfirmModal from "../components/ConfirmModal";

function Comments() {
  const [games, setGames] = useState<Game[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [selectedGame, setSelectedGame] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingComment, setEditingComment] = useState<Comment | null>(null);

  const [commentToDelete, setCommentToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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
    setEditingComment(null);
    setShowForm(true);
  }

  function handleEdit(comment: Comment) {
    setEditingComment(comment);
    setShowForm(true);
  }

  async function handleSubmit(data: CommentFormData) {
    try {
      if (editingComment !== null) {
        await updateCommentRequest(editingComment._id, data);
      } else {
        await createCommentRequest(data);
      }

      const updatedComments = await getCommentsRequest();
      setComments(updatedComments);

      setShowForm(false);
      setEditingComment(null);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "No se pudo guardar el comentario.",
      );
    }
  }

  async function handleDelete() {
    if (!commentToDelete || isDeleting) return;

    setIsDeleting(true);

    try {
      await deleteCommentRequest(commentToDelete);

      setComments((currentComments) =>
        currentComments.filter((comment) => comment._id !== commentToDelete),
      );

      setCommentToDelete(null);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el comentario.",
      );
    } finally {
      setIsDeleting(false);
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
      <ConfirmModal
        isOpen={commentToDelete !== null}
        title="ELIMINAR COMENTARIO"
        message="¿Estás seguro de que quieres eliminar este comentario? Esta acción no se puede deshacer."
        confirmText="ELIMINAR"
        cancelText="CANCELAR"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!isDeleting) {
            setCommentToDelete(null);
          }
        }}
      />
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
          {comments.filter((comment) => comment.status === "PUBLICADO").length}
          PUBLICADOS
        </span>
        <span>
          {comments.filter((comment) => comment.status === "BORRADOR").length}
          BORRADORES
        </span>
      </div>

      {showForm && (
        <CommentForm
          key={editingComment?._id ?? "new"}
          games={games}
          comment={editingComment}
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingComment(null);
          }}
        />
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
                <span>{formatDate(comment.date)} </span>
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
                    onClick={() => setCommentToDelete(comment._id)}
                  >
                    ELIMINAR
                  </button>{" "}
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
