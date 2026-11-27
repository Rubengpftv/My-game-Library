import { useEffect, useState } from "react";
import type { Game } from "../data/games";
import type { Comment } from "../data/comments";
import { getGamesRequest } from "../services/gameService";
import { getCommentsRequest } from "../services/commentService";

function Statistics() {
  const [games, setGames] = useState<Game[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStatistics() {
      try {
        setIsLoading(true);
        setError("");

        const [gamesData, commentsData] = await Promise.all([
          getGamesRequest(),
          getCommentsRequest(),
        ]);

        setGames(gamesData);
        setComments(commentsData);
      } catch (error) {
        console.error("Error al cargar las estadísticas:", error);
        setError("No se pudieron cargar las estadísticas.");
      } finally {
        setIsLoading(false);
      }
    }

    loadStatistics();
  }, []);

  const completedGames = games.filter((game) => game.completed);

  const inProgressGames = games.filter((game) => !game.completed);

  const ratedGames = completedGames.filter((game) => game.score !== null);

  const averageScore =
    ratedGames.length > 0
      ? (
          ratedGames.reduce((total, game) => total + (game.score ?? 0), 0) /
          ratedGames.length
        ).toFixed(2)
      : "—";

  const publishedComments = comments.filter(
    (comment) => comment.status === "PUBLICADO",
  );

  const draftComments = comments.filter(
    (comment) => comment.status === "BORRADOR",
  );

  const platforms = games.reduce<Record<string, number>>((result, game) => {
    result[game.platform] = (result[game.platform] || 0) + 1;
    return result;
  }, {});

  const genres = games.reduce<Record<string, number>>((result, game) => {
    result[game.genre] = (result[game.genre] || 0) + 1;
    return result;
  }, {});

  if (isLoading) {
    return <p>Cargando estadísticas...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="statistics-page">
      <div className="document-reference">
        <span>G.A. / ARCHIVO PERSONAL</span>
        <span>SECCIÓN 05 - INFORME ESTADÍSTICO</span>
      </div>

      <section className="statistics-heading">
        <h2>STATISTICS</h2>
        <p>Análisis de actividad y composición de la colección.</p>
      </section>

      <section className="statistics-overview">
        <article className="statistics-card">
          <span>JUEGOS REGISTRADOS</span>
          <strong>{games.length}</strong>
        </article>

        <article className="statistics-card">
          <span>JUEGOS COMPLETADOS</span>
          <strong>{completedGames.length}</strong>
        </article>

        <article className="statistics-card">
          <span>JUEGOS EN CURSO</span>
          <strong>{inProgressGames.length}</strong>
        </article>

        <article className="statistics-card">
          <span>MEDIA DE VALORACIONES</span>
          <strong>{averageScore}</strong>
        </article>
      </section>

      <div className="statistics-details">
        <section className="statistics-container">
          <h3>DISTRIBUCIÓN POR PLATAFORMA</h3>

          {Object.entries(platforms).map(([platform, total]) => (
            <div className="statistics-row" key={platform}>
              <span>{platform}</span>
              <strong>{total}</strong>
            </div>
          ))}
        </section>

        <section className="statistics-container">
          <h3>DISTRIBUCIÓN POR GÉNERO</h3>

          {Object.entries(genres).map(([genre, total]) => (
            <div className="statistics-row" key={genre}>
              <span>{genre}</span>
              <strong>{total}</strong>
            </div>
          ))}
        </section>

        <section className="statistics-container">
          <h3>ACTIVIDAD DE COMENTARIOS</h3>

          <div className="statistics-row">
            <span>Publicados</span>
            <strong>{publishedComments.length}</strong>
          </div>

          <div className="statistics-row">
            <span>Borradores</span>
            <strong>{draftComments.length}</strong>
          </div>

          <div className="statistics-row">
            <span>Total</span>
            <strong>{comments.length}</strong>
          </div>
        </section>
      </div>

      <div className="document-footer">
        INFORME GENERADO A PARTIR DE LOS REGISTROS DISPONIBLES
      </div>
    </div>
  );
}

export default Statistics;
