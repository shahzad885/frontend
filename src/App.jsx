import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

// Use environment variable or default to your VM IP
const API_URL = import.meta.env.VITE_API_URL || "http://104.238.179.181:5000/api/urls";

function App() {
  const [originalUrl, setOriginalUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [error, setError] = useState("");
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch stats when the app loads
  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_URL}`);
      setStats(res.data);
    } catch (err) {
      console.error("Failed to fetch stats", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setShortUrl("");
    setLoading(true);

    if (!originalUrl) {
        setLoading(false);
        return;
    }

    try {
      const res = await axios.post(`${API_URL}/shorten`, { originalUrl });
      setShortUrl(res.data.short_url);
      fetchStats(); // Refresh the top list immediately
      setOriginalUrl(""); // Clear the input
    } catch (err) {
      console.error(err);
      setError("Failed to shorten URL. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>🚀 DevOps URL Shortener by shahzad</h1>
        <p>Microservices-ready link shortener running on Kubernetes</p>
      </header>

      <div className="card main-card">
        <form onSubmit={handleSubmit} className="shortener-form">
          <input
            type="url"
            placeholder="Paste a long URL here (e.g. https://google.com)"
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
            required
            className="input-field"
          />
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? "Shortening..." : "Shorten URL"}
          </button>
        </form>

        {error && <p className="error-msg">{error}</p>}

        {shortUrl && (
          <div className="result-box">
            <p>🎉 Success! Here is your short link:</p>
            <a href={shortUrl} target="_blank" rel="noopener noreferrer" className="short-link">
              {shortUrl}
            </a>
          </div>
        )}
      </div>

      <div className="stats-section">
        <h2>📊 Top Clicked Links</h2>
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Short Code</th>
                <th>Original URL</th>
                <th>Clicks</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((url) => (
                <tr key={url.id}>
                  <td>
                    <span className="code-badge">{url.short_code}</span>
                  </td>
                  <td className="url-cell" title={url.original_url}>
                    {url.original_url}
                  </td>
                  <td className="clicks-cell">{url.clicks}</td>
                </tr>
              ))}
              {stats.length === 0 && (
                <tr>
                  <td colSpan="3" style={{ textAlign: "center", padding: "1rem" }}>
                    No links created yet. Be the first!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default App;