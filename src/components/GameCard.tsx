import { Link } from "react-router-dom";
import type { Game } from "../data/games";

interface GameCardProps {
  game: Game;
  onEdit: (game: Game) => void;
  onDelete: (game: Game) => void;
}

function GameCard({ game, onEdit, onDelete }: GameCardProps) {
  return (
    <div className="game-card-container">
      <Link to={`/library/${game._id}`} className="game-card-link">
        <article className="game-card">
          <div className="game-card-reference">
            <span>N.º {game._id.slice(-3).toUpperCase()}</span>
            <span>GA / 024</span>
          </div>

          <div className="game-cover-placeholder">
            {game.imageUrl ? (
              <img
                src={game.imageUrl}
                alt={`Portada de ${game.title}`}
                className="game-cover-image"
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
          </div>

          <h3>{game.title}</h3>

          <p className="game-metadata">
            {game.platform} · {game.year}
          </p>

          <div className="game-card-footer">
            <span className={game.completed ? "completed" : "in-progress"}>
              {game.completed ? "COMPLETADO" : "EN CURSO"}
            </span>

            <span>{game.score ?? "—"}/10</span>
          </div>
        </article>
      </Link>

      <div className="game-card-actions">
        <button
          type="button"
          className="game-card-edit-button"
          onClick={() => onEdit(game)}
        >
          EDITAR
        </button>

        <button
          type="button"
          className="game-card-delete-button"
          onClick={() => onDelete(game)}
        >
          ELIMINAR
        </button>
      </div>
    </div>
  );
}

export default GameCard;
