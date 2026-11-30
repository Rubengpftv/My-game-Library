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
import ConfirmModal from "../components/ConfirmModal";

function Library() {
  const [games, setGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [gameToDelete, setGameToDelete] = useState<Game | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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

  async function handleDeleteGame() {
    if (!gameToDelete || isDeleting) return;

    setIsDeleting(true);

    try {
      await deleteGameRequest(gameToDelete._id);
      await loadGames();

      if (selectedGame?._id === gameToDelete._id) {
        setSelectedGame(null);
        setShowForm(false);
      }

      setGameToDelete(null);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el videojuego.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  const completedGames = games.filter((game) => game.completed).length;
  const platforms = [...new Set(games.map((game) => game.platform))];

  const filteredGames = games.filter((game) => {
    const matchesSearch = game.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "completed" && game.completed) ||
      (statusFilter === "in-progress" && !game.completed);

    const matchesPlatform =
      platformFilter === "all" || game.platform === platformFilter;

    return matchesSearch && matchesStatus && matchesPlatform;
  });

  if (isLoading) {
    return <div className="library-page">CARGANDO BIBLIOTECA...</div>;
  }

  if (error) {
    return <div className="library-page">ERROR: {error}</div>;
  }

  return (
    <div className="library-page">
      <ConfirmModal
        isOpen={gameToDelete !== null}
        title="ELIMINAR VIDEOJUEGO"
        message={
          gameToDelete
            ? `¿Estás seguro de que quieres eliminar "${gameToDelete.title}"? Esta acción no se puede deshacer.`
            : ""
        }
        confirmText="ELIMINAR"
        cancelText="CANCELAR"
        isLoading={isDeleting}
        onConfirm={handleDeleteGame}
        onCancel={() => {
          if (!isDeleting) {
            setGameToDelete(null);
          }
        }}
      />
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
        </button>
      </section>
      <div className="library-summary">
        <span>{games.length} EXPEDIENTES</span>
        <span>{games.length - completedGames} EN CURSO</span>
        <span>{completedGames} COMPLETADOS</span>
      </div>
      {(showForm || selectedGame) && (
        <div className="game-form-container">
          <GameForm
            key={selectedGame?._id ?? "new"}
            game={selectedGame ?? undefined}
            onSubmit={selectedGame ? handleUpdateGame : handleCreateGame}
            onCancel={() => {
              setShowForm(false);
              setSelectedGame(null);
            }}
          />
        </div>
      )}
      <div className="library-filters">
        <input
          type="text"
          placeholder="BUSCAR TÍTULO O EXPEDIENTE..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">ESTADO: TODOS</option>
          <option value="in-progress">EN CURSO</option>
          <option value="completed">COMPLETADOS</option>
        </select>

        <select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
        >
          <option value="all">PLATAFORMA: TODAS</option>

          {platforms.map((platform) => (
            <option key={platform} value={platform}>
              {platform.toUpperCase()}
            </option>
          ))}
        </select>
      </div>
      <div className="games-grid">
        {filteredGames.length > 0 ? (
          filteredGames.map((game) => (
            <GameCard
              key={game._id}
              game={game}
              onEdit={(game) => {
                setShowForm(false);
                setSelectedGame(game);
              }}
              onDelete={(game) => setGameToDelete(game)}
            />
          ))
        ) : (
          <div className="comments-empty">
            <h3>
              {games.length === 0
                ? "NO HAY JUEGOS EN TU BIBLIOTECA"
                : "NO SE ENCONTRARON RESULTADOS"}
            </h3>

            <p>
              {games.length === 0
                ? "AÚN NO HAY EXPEDIENTES EN TU BIBLIOTECA."
                : "PRUEBA A CAMBIAR LOS FILTROS DE BÚSQUEDA."}
            </p>
          </div>
        )}
      </div>
      <div className="document-footer">
        MOSTRANDO {filteredGames.length} DE {games.length} EXPEDIENTES
      </div>
    </div>
  );
}

export default Library;
