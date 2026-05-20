import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { BrowserRouter } from "react-router-dom";

const rootElement = document.getElementById("app");
if (!rootElement) throw new Error("Root element not found");

// Simple error overlay to surface runtime errors instead of a black page
function showFatalError(message: string) {
  try {
    const el = document.getElementById("app");
    if (!el) return;
    el.innerHTML = '';
    const container = document.createElement('div');
    container.style.cssText = 'padding:20px;color:#fff;background:#900;font-family:monospace;white-space:pre-wrap;';
    container.textContent = `Application error:\n\n${message}`;
    el.appendChild(container);
  } catch (e) {
    // swallow to avoid further exceptions
  }
}

// Global handlers to catch unhandled exceptions and promise rejections
window.addEventListener('error', (ev) => {
  try {
    console.error('Uncaught error', ev.error || ev.message, ev);
    showFatalError(String((ev && (ev.error?.message || ev.message)) || 'Unknown runtime error'));
  } catch (e) {
    // noop
  }
});
window.addEventListener('unhandledrejection', (ev) => {
  try {
    console.error('Unhandled rejection', ev.reason);
    showFatalError(String(ev.reason?.message ?? ev.reason ?? 'Unhandled promise rejection'));
  } catch (e) {
    // noop
  }
});

const root = ReactDOM.createRoot(rootElement);

try {
  root.render(
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
} catch (err: any) {
  console.error('Error while rendering App', err);
  showFatalError(String(err?.message ?? err ?? 'Error during rendering'));
}
