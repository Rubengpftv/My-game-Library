import { useState } from "react";
import { Link } from "react-router-dom";
import type { Game } from "../data/games";

interface GameRankingListProps {
  title: string;
  description: string;
  ranking: Game[];
  value: (game: Game) => string;
}

function GameRankingList({
  title,
  description,
  ranking,
  value,
}: GameRankingListProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const visibleGames = isExpanded ? ranking : ranking.slice(0, 5);

  return (
    <section className="rating-ranking">
      <div className="rating-section-heading">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <span>{ranking.length} RECORDS</span>
      </div>

      {visibleGames.length > 0 ? (
        <ol className="rating-ranking-list">
          {visibleGames.map((game, index) => (
            <li key={game._id}>
              <span className="rating-rank-number">
                {String(index + 1).padStart(2, "0")}
              </span>

              <Link to={`/library/${game._id}`} className="rating-game-name">
                {game.title}
                <small>{game.platform}</small>
              </Link>

              <strong>{value(game)}</strong>
            </li>
          ))}
        </ol>
      ) : (
        <p className="rating-empty">NO RECORDS FOUND</p>
      )}

      {ranking.length > 5 && (
        <button
          className="rating-expand-button"
          type="button"
          onClick={() => setIsExpanded((previous) => !previous)}
        >
          {isExpanded ? "SHOW LESS" : "SHOW ALL"}
        </button>
      )}
    </section>
  );
}

export default GameRankingList;
