
import { useState } from "react";
import { Upload, QrCode, ShieldCheck, X, File } from "lucide-react";
import "./App.css";
import axios from "axios";
import { useEffect } from "react";


function App() {
  const [files, setFiles] = useState([]);

  const handleFileChange = (event) => {
  const selectedFiles = Array.from(event.target.files);

  useEffect(() => {
  axios.get("http://localhost:8080/api/test")
    .then((response) => {
      console.log(response.data);
    })
    .catch((error) => {
      console.error("Backend connection failed:", error);
    });
}, []);

  setFiles((previousFiles) => [
    ...previousFiles,
    ...selectedFiles
  ]);

  event.target.value = "";
};

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const formatSize = (bytes) => {
    return bytes < 1024 * 1024
      ? (bytes / 1024).toFixed(1) + " KB"
      : (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  const totalSize = files.reduce((total, file) => total + file.size, 0);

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

          <input
            type="file"
            multiple
            onChange={handleFileChange}
          />
        </div>

        {files.length > 0 && (
          <div className="file-list">
            <h3>Selected Files ({files.length})</h3>

            {files.map((file, index) => (
              <div className="file-item" key={index}>
                <File size={20} />

                <div className="file-info">
                  <strong>{file.name}</strong>
                  <small>{formatSize(file.size)}</small>
                </div>

                <button
                  className="remove-btn"
                  onClick={() => removeFile(index)}
                >
                  <X size={18} />
                </button>
              </div>
            ))}

            <p className="total-size">
              Total size: {formatSize(totalSize)}
            </p>
          </div>
        )}

        <button className="share-btn" disabled={files.length === 0}>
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
