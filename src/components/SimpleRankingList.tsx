import { useState } from "react";

interface SimpleRankingListProps {
  title: string;
  description: string;
  ranking: [string, number][];
}

function SimpleRankingList({
  title,
  description,
  ranking,
}: SimpleRankingListProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const visibleItems = isExpanded ? ranking : ranking.slice(0, 5);

  return (
    <section className="rating-ranking">
      <div className="rating-section-heading">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <span>{ranking.length} RECORDS</span>
      </div>

      {visibleItems.length > 0 ? (
        <ol className="rating-ranking-list">
          {visibleItems.map(([name, count], index) => (
            <li key={name}>
              <span className="rating-rank-number">
                {String(index + 1).padStart(2, "0")}
              </span>

              <span className="rating-game-name">{name}</span>

              <strong>{count} GAMES</strong>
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

export default SimpleRankingList;
