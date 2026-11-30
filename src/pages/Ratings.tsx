import { useEffect, useState } from "react";
import GameRankingList from "../components/GameRankingList";
import SimpleRankingList from "../components/SimpleRankingList";
import type { Game } from "../data/games";
import { getGamesRequest } from "../services/gameService";
import formatDate from "../utils/formatDate";

function Ratings() {
  const [games, setGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadGames() {
      try {
        setIsLoading(true);
        setError("");

        const gamesData = await getGamesRequest();
        setGames(gamesData);
      } catch (error) {
        console.error("Error al cargar los juegos:", error);
        setError("No se pudieron cargar las valoraciones.");
      } finally {
        setIsLoading(false);
      }
    }

    loadGames();
  }, []);

  const ratedGames = games.filter((game) => game.score !== null);

  const unratedGames = games.filter((game) => game.score === null);

  const bestRated = [...ratedGames].sort(
    (a, b) => (b.score ?? 0) - (a.score ?? 0),
  );

  const worstRated = [...ratedGames].sort(
    (a, b) => (a.score ?? 0) - (b.score ?? 0),
  );

  const gamesWithPurchaseDate = games.filter(
    (game) => game.purchaseDate,
  );

  const oldestGames = [...gamesWithPurchaseDate].sort(
    (a, b) =>
      new Date(a.purchaseDate!).getTime() - new Date(b.purchaseDate!).getTime(),
  );

  const newestGames = [...gamesWithPurchaseDate].sort(
    (a, b) =>
      new Date(b.purchaseDate!).getTime() - new Date(a.purchaseDate!).getTime(),
  );

  const averageScore =
    ratedGames.length > 0
      ? (
          ratedGames.reduce((total, game) => total + (game.score ?? 0), 0) /
          ratedGames.length
        ).toFixed(2)
      : "—";
  const getCounts = (values: string[]) => {
    return Object.entries(
      values.reduce<Record<string, number>>((counts, value) => {
        counts[value] = (counts[value] ?? 0) + 1;
        return counts;
      }, {}),
    ).sort((a, b) => b[1] - a[1]);
  };

  const platformRanking = getCounts(games.map((game) => game.platform));

  const genreRanking = getCounts(games.map((game) => game.genre));

  const developerRanking = getCounts(
    games.map((game) => game.developer),
  );

  if (isLoading) {
    return <p>Cargando valoraciones...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="ratings-page">
      <header className="ratings-header">
        <div>
          <h2>COLLECTION RANKINGS</h2>
          <p>CLASIFICACIÓN Y REGISTROS DE LA COLECCIÓN</p>
        </div>
        <span className="ratings-file-code">FILE Nº 006 / RATINGS</span>
      </header>

      <section className="ratings-overview">
        <article className="rating-overview-card">
          <span>TOTAL RECORDS</span>
          <strong>{games.length}</strong>
          <small>JUEGOS REGISTRADOS</small>
        </article>

        <article className="rating-overview-card">
          <span>AVERAGE SCORE</span>
          <strong>{averageScore}</strong>
          <small>MEDIA DE VALORACIONES</small>
        </article>

        <article className="rating-overview-card">
          <span>TOTAL INVESTMENT</span>
          <strong>NO DISPONIBLE</strong>
          <small>DINERO INVERTIDO</small>
        </article>

        <article className="rating-overview-card">
          <span>AVERAGE PRICE</span>
          <strong>NO DISPONIBLE</strong>
          <small>PRECIO MEDIO POR JUEGO</small>
        </article>
      </section>

      <div className="ratings-category-heading">
        <h2>01 / VALORACIONES</h2>
        <span>PERSONAL SCORES</span>
      </div>

      <div className="ratings-grid">
        <GameRankingList
          title="BEST RATED"
          description="JUEGOS CON MAYOR PUNTUACIÓN"
          ranking={bestRated}
          value={(game) => `${game.score} / 10`}
        />
        <GameRankingList
          title="LOWEST RATED"
          description="JUEGOS CON MENOR PUNTUACIÓN"
          ranking={worstRated}
          value={(game) => `${game.score} / 10`}
        />{" "}
      </div>

      <GameRankingList
        title="PENDING EVALUATION"
        description="JUEGOS TODAVÍA SIN VALORACIÓN"
        ranking={unratedGames}
        value={() => "PENDING"}
      />

      <div className="ratings-category-heading">
        <h2>02 / ANTIGÜEDAD</h2>
        <span>ACQUISITION RECORDS</span>
      </div>

      <div className="ratings-grid">
        <GameRankingList
          title="OLDEST ACQUISITIONS"
          description="JUEGOS QUE LLEVAN MÁS TIEMPO EN LA BIBLIOTECA"
          ranking={oldestGames}
          value={(game) => formatDate(game.purchaseDate)}
        />
        <GameRankingList
          title="LATEST ACQUISITIONS"
          description="JUEGOS ADQUIRIDOS MÁS RECIENTEMENTE"
          ranking={newestGames}
          value={(game) => formatDate(game.purchaseDate)}
        />{" "}
      </div>

      <div className="ratings-category-heading">
        <h2>03 / CURIOSIDADES</h2>
        <span>COLLECTION INSIGHTS</span>
      </div>

      <div className="ratings-grid">
        <SimpleRankingList
          title="PLATFORM RECORDS"
          description="JUEGOS POR PLATAFORMA"
          ranking={platformRanking}
        />
        <SimpleRankingList
          title="GENRE RECORDS"
          description="GÉNEROS MÁS FRECUENTES"
          ranking={genreRanking}
        />
        <SimpleRankingList
          title="DEVELOPER RECORDS"
          description="DESARROLLADORAS MÁS REPRESENTADAS"
          ranking={developerRanking}
        />{" "}
      </div>

      <footer className="ratings-footer">
        <p>LOS DATOS SE OBTIENEN DE LOS REGISTROS DE LA COLECCIÓN.</p>
        <p>LIBGA P.D. / END OF CLASSIFICATION REPORT</p>
      </footer>
    </div>
  );
}

export default Ratings;
