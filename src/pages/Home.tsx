import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/logo.png";

function Home() {
  const { isAuthenticated, isLoading, login, register } = useAuth();
  const navigate = useNavigate();

  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      if (isRegistering) {
        await register(username, email, password, birthDate);

        setSuccess("Cuenta creada correctamente. Ya puedes iniciar sesión.");

        // Volvemos al formulario de inicio de sesión.
        setIsRegistering(false);

        // Limpiamos los campos del registro.
        setUsername("");
        setPassword("");
        setBirthDate("");
      } else {
        await login(email, password);

        navigate("/library");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ha ocurrido un error. Inténtalo de nuevo.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className={`home-cover-content ${
        isAuthenticated ? "home-cover-authenticated" : ""
      }`}
    >
      <div className="home-cover-form">
        {!isLoading && !isAuthenticated && (
          <div className="home-form-container">
            <h1>{isRegistering ? "REGISTER" : "LOGIN"}</h1>

            <form onSubmit={handleSubmit}>
              {isRegistering && (
                <>
                  <label>
                    USERNAME
                    <input
                      type="text"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      required
                    />
                  </label>

                  <label>
                    BIRTH DATE
                    <input
                      type="date"
                      value={birthDate}
                      onChange={(event) => setBirthDate(event.target.value)}
                      max={new Date().toISOString().split("T")[0]}
                      required
                    />
                  </label>
                </>
              )}

              <label>
                EMAIL
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </label>

              <label>
                PASSWORD
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </label>

              {error && <p className="home-error">{error}</p>}

              {success && <p className="home-success">{success}</p>}

              <button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? "PLEASE WAIT..."
                  : isRegistering
                    ? "CREATE ACCOUNT"
                    : "SIGN IN"}
              </button>
            </form>

            <p className="home-switch-form">
              {isRegistering
                ? "¿Ya tienes una cuenta?"
                : "¿Todavía no tienes una cuenta?"}

              <button
                type="button"
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setError("");
                  setSuccess("");
                }}
              >
                {isRegistering ? "LOGIN" : "REGISTER"}
              </button>
            </p>
          </div>
        )}
      </div>

      <div className="home-cover-divider" />

      <div className="home-cover-logo">
        <img src={logo} alt="LIBGA P.D. - Game Archive" />
      </div>
    </div>
  );
}

export default Home;
