import { useEffect, useState } from "react";
import GameCard from "../components/GameCard";
import GameForm from "../components/GameForm";
import {
  getGamesRequest,
  createGameRequest,
  updateGameRequest,
  deleteGameRequest,
} from "../services/gameService";
import type { GameData } from "../services/gameService";
import type { Game } from "../data/games";

function Library() {
  const [games, setGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  async function loadGames() {
    const response = await getGamesRequest();
    setGames(response);
  }

  useEffect(() => {
    async function loadData() {
      try {
        await loadGames();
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

    loadData();
  }, []);

  async function handleCreateGame(data: GameData) {
    await createGameRequest(data);
    await loadGames();
    setShowForm(false);
  }

  async function handleUpdateGame(data: GameData) {
    if (!selectedGame) return;

    await updateGameRequest(selectedGame._id, data);
    await loadGames();

    setSelectedGame(null);
  }

  async function handleDeleteGame(game: Game) {
    const confirmed = window.confirm(
      `¿Estás seguro de que quieres eliminar "${game.title}"? Esta acción no se puede deshacer.`,
    );

    if (!confirmed) return;

    try {
      await deleteGameRequest(game._id);
      await loadGames();

      if (selectedGame?._id === game._id) {
        setSelectedGame(null);
        setShowForm(false);
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el videojuego.",
      );
    }
  }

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
        <div className="library-heading-info">
          <h2>LIBRARY</h2>
          <p>Todo juego deja una huella.</p>
          <small>Colecciona historias. Conserva el registro.</small>
        </div>
        <button
          className="comment-create-button"
          onClick={() => {
            setSelectedGame(null);
            setShowForm(true);
          }}
        >
          + NUEVO VIDEOJUEGO
        </button>{" "}
      </section>
      <div className="library-summary">
        <span>{games.length} EXPEDIENTES</span>
        <span>{games.length - completedGames} EN CURSO</span>
        <span>{completedGames} COMPLETADOS</span>
      </div>
      {(showForm || selectedGame) && (
        <div className="game-form-container">
          <GameForm
            game={selectedGame ?? undefined}
            onSubmit={selectedGame ? handleUpdateGame : handleCreateGame}
            onCancel={() => {
              setShowForm(false);
              setSelectedGame(null);
            }}
          />
        </div>
      )}{" "}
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
        {games.length > 0 ? (
          games.map((game) => (
            <GameCard
              key={game._id}
              game={game}
              onEdit={(game) => {
                setShowForm(false);
                setSelectedGame(game);
              }}
              onDelete={handleDeleteGame}
            />
          ))
        ) : (
          <div className="comments-empty">
            <h3>NO HAY JUEGOS QUE MOSTRAR</h3>
            <p>AÚN NO HAY EXPEDIENTES EN TU BIBLIOTECA.</p>
          </div>
        )}
      </div>
      <div className="document-footer">
        MOSTRANDO {games.length} EXPEDIENTES
      </div>
    </div>
  );
}

export default Library;
