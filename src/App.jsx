
import { Upload, QrCode, ShieldCheck } from "lucide-react";
import "./App.css";

function App() {
  return (
    <div className="app">
      <nav className="navbar">
        <h2>WeShare</h2>
        <span>Fast. Simple. Secure.</span>
      </nav>

      <main className="hero">
        <h1>Share Files Instantly</h1>
        <p>Transfer photos, videos and documents using a QR code.</p>

        <div className="upload-box">
          <Upload size={42} />
          <h3>Select your files</h3>
          <p>Choose files to share with another device.</p>

          <input type="file" multiple />
        </div>

        <button className="share-btn">
          Generate QR Code <QrCode size={18} />
        </button>

        <div className="features">
          <span><ShieldCheck /> No account required</span>
          <span><QrCode /> QR code sharing</span>
          <span><Upload /> Multiple files</span>
        </div>
      </main>
    </div>
  );
}

export default App;