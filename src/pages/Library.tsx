import { useEffect, useState } from "react";
import GameCard from "../components/GameCard";
import { getGamesRequest } from "../services/gameService";
import type { Game } from "../data/games";

function Library() {
  const [games, setGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadGames() {
      try {
        const response = await getGamesRequest();
        setGames(response);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "No se pudo cargar la biblioteca.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadGames();
  }, []);

  const completedGames = games.filter((game) => game.completed).length;

  if (isLoading) {
    return <div className="library-page">CARGANDO BIBLIOTECA...</div>;
  }

  if (error) {
    return <div className="library-page">ERROR: {error}</div>;
  }

  return (
    <div className="library-page">
      <div className="document-reference">
        <span>G.A. / ARCHIVO PERSONAL</span>
        <span>SECCIÓN 02 - CATÁLOGO DE EVIDENCIAS</span>
      </div>

      <section className="library-heading">
        <h2>LIBRARY</h2>
        <div>
          <p>Todo juego deja una huella.</p>
          <small>Colecciona historias. Conserva el registro.</small>
        </div>
      </section>

      <div className="library-summary">
        <span>{games.length} EXPEDIENTES</span>
        <span>{games.length - completedGames} EN CURSO</span>
        <span>{completedGames} COMPLETADOS</span>
      </div>

      <div className="library-filters">
        <input
          type="text"
          placeholder="BUSCAR TÍTULO O EXPEDIENTE..."
          disabled
        />
        <select disabled defaultValue="all">
          <option value="all">ESTADO: TODOS</option>
        </select>
        <select disabled defaultValue="all">
          <option value="all">PLATAFORMA: TODAS</option>
        </select>
      </div>

      <div className="games-grid">
        {games.map((game) => (
          <GameCard key={game._id} game={game} />
        ))}
      </div>

      <div className="document-footer">
        MOSTRANDO {games.length} EXPEDIENTES
      </div>
    </div>
  );
}

export default Library;
