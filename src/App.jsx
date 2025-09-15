import { useEffect, useRef, useState } from "react";
import { PWAEventBus } from "./eventbus";

import styles from "./App.module.css";
import "./App.css";

function App() {
  const eventBus = useRef(new PWAEventBus()).current;
  const [msg, setMsg] = useState("");
  const [debug, setDebug] = useState("");
  const debugRef = useRef(null);

  const [configRequest, setConfigRequest] = useState({
    url: "https://jsonplaceholder.typicode.com/todos/1",
    method: "GET",
    responseType: "json",
  });

  useEffect(() => {
    if (!eventBus) return;

    const unsubTest = eventBus.subscribe("test", async (data) => {
      setMsg(data);
      setDebug((prev) => prev + "\n" + JSON.stringify(data));
    });

    return () => {
      unsubTest();
    };
  }, [eventBus]);

  useEffect(() => {
    if (debugRef.current) {
      debugRef.current.scrollTop = debugRef.current.scrollHeight;
    }
  }, [debug]);

  const clearDebug = () => {
    setDebug("");
  };

  return (
    <div>
      <h1>React Native Event Bus - Test</h1>
      <span>{msg}</span>
      <button
        onClick={() => {
          /* 
             url: string;
              headers?: Record<string, string>;
              timeout?: number;
              method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
              body?: any;
              responseType?: 'json' | 'text' | 'blob' | 'arraybuffer';
          */

          eventBus.emit("web", {
            data: "Hello from web",
          });

          setDebug((prev) => prev + "\n" + "Emitted event to native");
        }}
      >
        Emit event to native
      </button>

      <div>
        <h3>Configuración HTTP Request</h3>
        <div style={{ marginBottom: "10px" }}>
          <input
            type="text"
            placeholder="URL"
            value={configRequest.url}
            onChange={(e) =>
              setConfigRequest((prev) => ({ ...prev, url: e.target.value }))
            }
            style={{ marginRight: "10px", padding: "5px", width: "300px" }}
          />
        </div>
        <div style={{ marginBottom: "10px" }}>
          <select
            value={configRequest.method}
            onChange={(e) =>
              setConfigRequest((prev) => ({ ...prev, method: e.target.value }))
            }
            style={{ marginRight: "10px", padding: "5px" }}
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
            <option value="PATCH">PATCH</option>
          </select>
          <select
            value={configRequest.responseType}
            onChange={(e) =>
              setConfigRequest((prev) => ({
                ...prev,
                responseType: e.target.value,
              }))
            }
            style={{ padding: "5px" }}
          >
            <option value="json">JSON</option>
            <option value="text">Text</option>
            <option value="blob">Blob</option>
            <option value="arraybuffer">ArrayBuffer</option>
          </select>
        </div>
        <button
          onClick={async () => {
            const response = await eventBus.emit("http_request", {
              url: configRequest.url,
              method: configRequest.method,
              responseType: configRequest.responseType,
            });

            setDebug(
              (prev) =>
                prev + "\n" + `HTTP Response: ${JSON.stringify(response)}`
            );
          }}
        >
          Enviar request HTTP
        </button>
      </div>

      <div className={styles.debugWindow}>
        <div className={styles.debugHeader}>
          <span className={styles.debugTitle}>Debug Console</span>
          <button onClick={clearDebug} className={styles.debugClearBtn}>
            Clear
          </button>
        </div>
        <div ref={debugRef} className={styles.debugContent}>
          {debug || "No debug messages yet..."}
        </div>
      </div>
    </div>
  );
}

export default App;
