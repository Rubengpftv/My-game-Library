import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getGameByIdRequest } from "../services/gameService";
import type { Game } from "../data/games";

function GameDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [game, setGame] = useState<Game | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadGame() {
      if (!id) {
        setError("Identificador de expediente no válido.");
        setIsLoading(false);
        return;
      }

      try {
        const response = await getGameByIdRequest(id);
        setGame(response);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "No se pudo cargar el expediente.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadGame();
  }, [id]);

  if (isLoading) {
    return <div className="placeholder-page">CARGANDO EXPEDIENTE...</div>;
  }

  if (error || !game) {
    return (
      <div className="placeholder-page">
        <h2>EXPEDIENTE NO ENCONTRADO</h2>
        <p>{error || "NO EXISTE NINGÚN REGISTRO CON ESE IDENTIFICADOR."}</p>

        <button onClick={() => navigate("/library")}>
          VOLVER A LA BIBLIOTECA
        </button>
      </div>
    );
  }

  return (
    <div className="game-detail">
      <div className="document-reference">
        <span>G.A. / ARCHIVO PERSONAL</span>
        <span>EXPEDIENTE N.º {game._id.slice(-3).toUpperCase()}</span>
      </div>

      <div className="game-detail-top">
        <div>
          <p className="game-detail-label">EXPEDIENTE DE VIDEOJUEGO</p>
          <h2>{game.title}</h2>
          <span className={game.completed ? "completed" : "in-progress"}>
            {game.completed ? "COMPLETADO" : "EN CURSO"}
          </span>
        </div>

        <button
          className="close-detail-button"
          onClick={() => navigate("/library")}
        >
          ✕ CERRAR EXPEDIENTE
        </button>
      </div>

      <div className="game-detail-content">
        <section className="game-detail-cover">
          {game.imageUrl ? (
            <img
              src={game.imageUrl}
              alt={`Portada de ${game.title}`}
              className="game-detail-cover-image"
              onError={(event) => {
                event.currentTarget.style.display = "none";
                event.currentTarget.parentElement?.classList.add(
                  "game-cover-unavailable",
                );
              }}
            />
          ) : (
            "PORTADA NO DISPONIBLE"
          )}
        </section>

        <section className="game-detail-information">
          <div className="detail-section">
            <h3>FICHA TÉCNICA</h3>

            <div className="detail-data">
              <p>
                <strong>PLATAFORMA:</strong> {game.platform}
              </p>
              <p>
                <strong>AÑO:</strong> {game.year}
              </p>
              <p>
                <strong>GÉNERO:</strong> {game.genre}
              </p>
              <p>
                <strong>DESARROLLADORA:</strong> {game.developer}
              </p>
            </div>
          </div>

          <div className="detail-section">
            <h3>SINOPSIS</h3>
            <p>{game.synopsis || "SIN SINOPSIS DISPONIBLE."}</p>
          </div>

          <div className="detail-section">
            <h3>REGISTRO PERSONAL</h3>
            <div className="detail-data">
              <p>
                <strong>ADQUISICIÓN:</strong>{" "}
                {game.purchaseDate
                  ? new Date(game.purchaseDate).toLocaleDateString("es-ES")
                  : "NO REGISTRADA"}
              </p>
              <p>
                <strong>VALORACIÓN:</strong> {game.score ?? "—"}/10
              </p>
              <p>
                <strong>ESTADO:</strong>{" "}
                {game.completed ? "COMPLETADO" : "EN CURSO"}
              </p>
            </div>
          </div>

          <div className="detail-section">
            <h3>OBSERVACIONES DEL PROPIETARIO</h3>
            <p>{game.personalNotes || "SIN OBSERVACIONES."}</p>
          </div>
        </section>
      </div>

      <div className="document-footer">
        REGISTRO {game._id.slice(-3).toUpperCase()} / LIBGA P.D.
      </div>
    </div>
  );
}

export default GameDetail;
