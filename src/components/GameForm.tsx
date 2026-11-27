import { useState } from "react";
import type { Game } from "../data/games";
import type { GameData } from "../services/gameService";

interface GameFormProps {
  onSubmit: (data: GameData) => Promise<void>;
  onCancel: () => void;
  game?: Game;
}

const initialForm: GameData = {
  title: "",
  platform: "",
  year: new Date().getFullYear(),
  completed: false,
  genre: "",
  developer: "",
  synopsis: "",
  imageUrl: "",
  purchaseDate: "",
  personalNotes: "",
};

function GameForm({ onSubmit, onCancel, game }: GameFormProps) {
  const [formData, setFormData] = useState<GameData>(() =>
    game
      ? {
          title: game.title,
          platform: game.platform,
          year: game.year,
          completed: game.completed,
          genre: game.genre,
          developer: game.developer,
          synopsis: game.synopsis,
          imageUrl: game.imageUrl ?? "",
          purchaseDate: game.purchaseDate ? game.purchaseDate.slice(0, 10) : "",
          personalNotes: game.personalNotes,
        }
      : initialForm,
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: name === "year" ? Number(value) : value,
    }));
  }

  async function handleSubmit(
    event: Parameters<NonNullable<React.ComponentProps<"form">["onSubmit"]>>[0],
  ) {
    event.preventDefault();
    setError(null);

    if (!formData.title.trim() || !formData.platform.trim()) {
      setError("EL TÍTULO Y LA PLATAFORMA SON OBLIGATORIOS.");
      return;
    }

    if (formData.year < 1950 || formData.year > 2100) {
      setError("EL AÑO DEBE ESTAR ENTRE 1950 Y 2100.");
      return;
    }

    try {
      setIsSubmitting(true);

      await onSubmit({
        ...formData,
        title: formData.title.trim(),
        platform: formData.platform.trim(),
        genre: formData.genre.trim(),
        developer: formData.developer.trim(),
        synopsis: formData.synopsis.trim(),
        imageUrl: formData.imageUrl.trim(),
        personalNotes: formData.personalNotes.trim(),
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "NO SE PUDO GUARDAR EL VIDEOJUEGO.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <h3>{game ? "EDITAR VIDEOJUEGO" : "NUEVO VIDEOJUEGO"}</h3>

      <label htmlFor="game-title">TÍTULO</label>
      <input
        id="game-title"
        name="title"
        value={formData.title}
        onChange={handleChange}
        placeholder="NOMBRE DEL VIDEOJUEGO..."
        maxLength={150}
        required
      />

      <label htmlFor="game-platform">PLATAFORMA</label>
      <input
        id="game-platform"
        name="platform"
        value={formData.platform}
        onChange={handleChange}
        placeholder="EJ. NINTENDO SWITCH..."
        maxLength={40}
        required
      />

      <label htmlFor="game-year">AÑO DE LANZAMIENTO</label>
      <input
        id="game-year"
        name="year"
        type="number"
        min={1950}
        max={2100}
        value={formData.year}
        onChange={handleChange}
        required
      />

      <label htmlFor="game-genre">GÉNERO</label>
      <input
        id="game-genre"
        name="genre"
        value={formData.genre}
        onChange={handleChange}
        placeholder="EJ. AVENTURA..."
        maxLength={80}
        required
      />

      <label htmlFor="game-developer">DESARROLLADORA</label>
      <input
        id="game-developer"
        name="developer"
        value={formData.developer}
        onChange={handleChange}
        placeholder="NOMBRE DE LA DESARROLLADORA..."
        maxLength={100}
        required
      />

      <label htmlFor="game-synopsis">SINOPSIS</label>
      <textarea
        id="game-synopsis"
        name="synopsis"
        value={formData.synopsis}
        onChange={handleChange}
        placeholder="DESCRIPCIÓN DEL VIDEOJUEGO..."
        rows={3}
        maxLength={2000}
      />

      <label htmlFor="game-image">URL DE LA PORTADA</label>
      <input
        id="game-image"
        name="imageUrl"
        type="url"
        value={formData.imageUrl}
        onChange={handleChange}
        placeholder="HTTPS://..."
        maxLength={2048}
      />

      {formData.imageUrl && (
        <div className="game-form-preview">
          <img
            src={formData.imageUrl}
            alt="Vista previa de la portada"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
            onLoad={(event) => {
              event.currentTarget.style.display = "block";
            }}
          />
        </div>
      )}

      <label htmlFor="game-purchase-date">FECHA DE ADQUISICIÓN</label>
      <input
        id="game-purchase-date"
        name="purchaseDate"
        type="date"
        value={formData.purchaseDate}
        onChange={handleChange}
      />

      <label htmlFor="game-notes">OBSERVACIONES PERSONALES</label>
      <textarea
        id="game-notes"
        name="personalNotes"
        value={formData.personalNotes}
        onChange={handleChange}
        placeholder="AÑADE TUS OBSERVACIONES..."
        rows={3}
        maxLength={2000}
      />

      <label htmlFor="game-completed">ESTADO</label>
      <select
        id="game-completed"
        value={formData.completed ? "true" : "false"}
        onChange={(event) =>
          setFormData((current) => ({
            ...current,
            completed: event.target.value === "true",
          }))
        }
      >
        <option value="false">EN CURSO</option>
        <option value="true">COMPLETADO</option>
      </select>

      {error && <p className="form-error">{error}</p>}

      <div className="comment-form-actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "GUARDANDO..."
            : game
              ? "GUARDAR CAMBIOS"
              : "CREAR VIDEOJUEGO"}
        </button>

        <button type="button" onClick={onCancel} disabled={isSubmitting}>
          CANCELAR
        </button>
      </div>
    </form>
  );
}

export default GameForm;
