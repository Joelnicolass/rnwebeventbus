import { useEffect, useRef, useState } from "react";
import { PWAEventBus } from "./eventbus";

import styles from "./App.module.css";
import "./App.css";

function App() {
  const eventBus = useRef(new PWAEventBus()).current;
  const [msg, setMsg] = useState("");
  const [debug, setDebug] = useState("");
  const debugRef = useRef(null);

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

      <button
        onClick={async () => {
          const response = await eventBus.emit("http_request", {
            url: "https://jsonplaceholder.typicode.com/todos/1",
            method: "GET",
            responseType: "json",
          });

          setDebug(
            (prev) => prev + "\n" + `HTTP Response: ${JSON.stringify(response)}`
          );
        }}
      >
        Enviar request HTTP
      </button>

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
