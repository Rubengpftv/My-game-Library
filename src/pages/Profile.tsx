import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import type { AuthUser } from "../services/authService";
import {
  getProfileRequest,
  updateProfileRequest,
} from "../services/authService";
import type { Game } from "../data/games";
import type { Comment } from "../data/comments";
import { getGamesRequest } from "../services/gameService";
import { getCommentsRequest } from "../services/commentService";
import formatDate from "../utils/formatDate";

function ProfilePage() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<AuthUser | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [games, setGames] = useState<Game[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);

  const [formUsername, setFormUsername] = useState("");
  const [formAvatar, setFormAvatar] = useState("");
  const [formBiography, setFormBiography] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const [profileData, gamesData, commentsData] = await Promise.all([
          getProfileRequest(),
          getGamesRequest(),
          getCommentsRequest(),
        ]);

        setProfile(profileData.user);
        setGames(gamesData);
        setComments(commentsData);
      } catch (error) {
        console.error("Error al cargar el perfil:", error);
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "No se ha podido cargar el perfil.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, []);

  const completedGames = games.filter((game) => game.completed).length;

  const inProgressGames = games.filter((game) => !game.completed).length;

  const publishedComments = comments.filter(
    (comment) => comment.status === "PUBLICADO",
  ).length;

  function handleEdit() {
    if (!profile) return;

    setFormUsername(profile.name);
    setFormAvatar(profile.avatar ?? "");
    setFormBiography(profile.biography ?? "");
    setErrorMessage("");
    setIsEditing(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!profile || isSaving) return;

    if (!formUsername.trim()) {
      setErrorMessage("El nombre de usuario es obligatorio.");
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage("");

      const response = await updateProfileRequest({
        name: formUsername.trim(),
        avatar: formAvatar.trim(),
        biography: formBiography.trim(),
      });

      setProfile(response.user);
      setIsEditing(false);
    } catch (error) {
      console.error("Error al actualizar el perfil:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "No se ha podido actualizar el perfil.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="profile-page">
        <p>CARGANDO PERFIL...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-page">
        <p>{errorMessage || "NO SE HA PODIDO CARGAR EL PERFIL."}</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="document-reference">
        <span>G.A. / ARCHIVO PERSONAL</span>
        <span>SECCIÓN 04 - IDENTIFICACIÓN DEL USUARIO</span>
      </div>

      <section className="profile-heading">
        <h2>PROFILE</h2>
        <p>Identificación del propietario del archivo.</p>
      </section>

      {errorMessage && (
        <p role="alert" className="profile-error">
          {errorMessage}
        </p>
      )}

      <div className="profile-content">
        <section className="profile-card">
          <div className="profile-avatar">
            {profile.avatar ? (
              <img src={profile.avatar} alt="Avatar del usuario" />
            ) : (
              <span>{profile.name.charAt(0).toUpperCase()}</span>
            )}
          </div>

          <h3>{profile.name}</h3>
          <p>{profile.email}</p>

          <div className="profile-registration">
            <span>FECHA DE REGISTRO</span>
            <strong>{formatDate(profile.createdAt)}</strong>
          </div>

          <div className="profile-biography">
            <h4>BIOGRAFÍA</h4>
            <p>{profile.biography || "SIN BIOGRAFÍA REGISTRADA"}</p>
          </div>

          <button className="profile-edit-button" onClick={handleEdit}>
            EDITAR PERFIL
          </button>
        </section>

        <section className="profile-statistics">
          <h3>RESUMEN DE ACTIVIDAD</h3>

          <div className="profile-statistics-grid">
            <article className="profile-stat-container">
              <h4>REGISTRO DE COLECCIÓN</h4>

              <div className="profile-stat-row">
                <span>Total de juegos</span>
                <strong>{games.length}</strong>
              </div>

              <div className="profile-stat-row">
                <span>Euros gastados</span>
                <strong>NO DISPONIBLE</strong>
              </div>
            </article>

            <article className="profile-stat-container">
              <h4>ESTADO DE LA COLECCIÓN</h4>

              <div className="profile-stat-row">
                <span>En curso</span>
                <strong>{inProgressGames}</strong>
              </div>

              <ul className="profile-game-list profile-game-list-scroll">
                {games
                  .filter((game) => !game.completed)
                  .map((game) => (
                    <li key={game._id}>{game.title}</li>
                  ))}
              </ul>
            </article>

            <article className="profile-stat-container">
              <h4>JUEGOS COMPLETADOS</h4>

              <div className="profile-stat-row">
                <span>Total completados</span>
                <strong>{completedGames}</strong>
              </div>

              <details className="profile-completed-details">
                <summary>CONSULTAR COLECCIÓN</summary>

                <ul className="profile-game-list profile-game-list-scroll">
                  {games
                    .filter((game) => game.completed)
                    .map((game) => (
                      <li key={game._id}>{game.title}</li>
                    ))}
                </ul>
              </details>
            </article>

            <article className="profile-stat-container">
              <h4>ACTIVIDAD</h4>

              <div className="profile-stat-row">
                <span>Comentarios publicados</span>
                <strong>{publishedComments}</strong>
              </div>

              <button
                className="profile-comments-button"
                onClick={() => navigate("/comments")}
              >
                IR A COMMENTS →
              </button>
            </article>
          </div>
        </section>
      </div>

      {isEditing && (
        <form className="profile-form" onSubmit={handleSubmit}>
          <h3>MODIFICAR IDENTIFICACIÓN</h3>

          <label htmlFor="profile-username">NOMBRE DE USUARIO</label>
          <input
            id="profile-username"
            value={formUsername}
            onChange={(event) => setFormUsername(event.target.value)}
            minLength={2}
            maxLength={50}
            required
          />

          <label htmlFor="profile-email">CORREO ELECTRÓNICO</label>
          <input
            id="profile-email"
            type="email"
            value={profile.email}
            disabled
          />

          <label htmlFor="profile-avatar">URL DEL AVATAR</label>
          <input
            id="profile-avatar"
            type="url"
            value={formAvatar}
            onChange={(event) => setFormAvatar(event.target.value)}
            placeholder="https://..."
          />

          <label htmlFor="profile-biography">BIOGRAFÍA</label>
          <textarea
            id="profile-biography"
            value={formBiography}
            onChange={(event) => setFormBiography(event.target.value)}
            maxLength={1000}
            rows={3}
          />

          <div className="profile-form-actions">
            <button type="submit" disabled={isSaving}>
              {isSaving ? "GUARDANDO..." : "GUARDAR CAMBIOS"}
            </button>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => {
                setIsEditing(false);
                setErrorMessage("");
              }}
            >
              CANCELAR
            </button>
          </div>
        </form>
      )}

      <div className="document-footer">LIBGA P.D. / FICHA DE PROPIETARIO</div>
    </div>
  );
}

export default ProfilePage;
