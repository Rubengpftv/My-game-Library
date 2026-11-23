import { useState } from "react";
import { apiFetch } from "../services/api";

interface ApiStatus {
  status: string;
  msg: string;
}

function ApiConnectionTest() {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function testConnection() {
    setLoading(true);
    setResult("");

    try {
      const data = await apiFetch<ApiStatus>("/status");
      setResult(`Conexión correcta: ${data.msg}`);
    } catch (error) {
      setResult(
        error instanceof Error
          ? `Error: ${error.message}`
          : "Error desconocido",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: "30px" }}>
      <h2>PRUEBA DE CONEXIÓN API</h2>

      <button onClick={testConnection} disabled={loading}>
        {loading ? "Conectando..." : "Comprobar conexión"}
      </button>

      <p>{result}</p>
    </div>
  );
}

export default ApiConnectionTest;
