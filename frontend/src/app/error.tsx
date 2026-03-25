"use client";

export default function RootError({ error, reset }: { error: Error; reset: () => void }) {
  const handleClearAndLogin = () => {
    document.cookie.split(";").forEach((c) => {
      document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/");
    });
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = "/auth/login";
  };

  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      minHeight: "100vh", fontFamily: "Inter, sans-serif", padding: 24, textAlign: "center",
    }}>
      <div style={{ fontSize: 80, marginBottom: 16 }}>&#9888;&#65039;</div>
      <h1 style={{ fontSize: 28, fontWeight: 800, margin: "0 0 8px" }}>Oops! Something went wrong</h1>
      <p style={{ color: "#64748b", maxWidth: 400, margin: "0 0 16px" }}>
        The app encountered an error. This usually fixes itself with a refresh.
      </p>
      <code style={{ background: "#f1f5f9", padding: "8px 16px", borderRadius: 8, fontSize: 12, color: "#94a3b8", marginBottom: 24 }}>
        {error.message}
      </code>
      <div style={{ display: "flex", gap: 12 }}>
        <button onClick={reset} style={{
          padding: "10px 24px", borderRadius: 8, border: "2px solid #6366f1", background: "white",
          color: "#6366f1", fontWeight: 700, cursor: "pointer", fontSize: 15,
        }}>Try Again</button>
        <button onClick={handleClearAndLogin} style={{
          padding: "10px 24px", borderRadius: 8, border: "none", background: "#6366f1",
          color: "white", fontWeight: 700, cursor: "pointer", fontSize: 15,
        }}>Clear &amp; Sign In</button>
      </div>
    </div>
  );
}
