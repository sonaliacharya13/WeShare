
import { useState } from "react";
import {
  Upload,
  QrCode,
  ShieldCheck,
  X,
  File,
  Copy,
  Check,
  LoaderCircle
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import axios from "axios";
import "./App.css";

function App() {
  const [files, setFiles] = useState([]);
  const [shareToken, setShareToken] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files);

    setFiles((previousFiles) => [
      ...previousFiles,
      ...selectedFiles
    ]);

    setShareToken("");
    setExpiresAt("");
    setError("");
    event.target.value = "";
  };

  const removeFile = (index) => {
    setFiles((previousFiles) =>
      previousFiles.filter((_, i) => i !== index)
    );

    setShareToken("");
    setExpiresAt("");
  };

  const formatSize = (bytes) => {
    return bytes < 1024 * 1024
      ? (bytes / 1024).toFixed(1) + " KB"
      : (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  const totalSize = files.reduce(
    (total, file) => total + file.size,
    0
  );

  const generateQR = async () => {
    if (files.length === 0) return;

    if (files.length > 20) {
      setError("Maximum 20 files allowed.");
      return;
    }

    if (totalSize > 100 * 1024 * 1024) {
      setError("Total file size cannot exceed 100 MB.");
      return;
    }

    setLoading(true);
    setError("");
    setShareToken("");
    setCopied(false);

    try {
      const formData = new FormData();

      files.forEach((file) => {
        formData.append("files", file);
      });

      const response = await axios.post(
        "http://localhost:8080/api/shares",
        formData
      );

      setShareToken(response.data.shareToken);
      setExpiresAt(response.data.expiresAt);

    } catch (err) {
      setError(
        err.response?.data?.error ||
        "Upload failed. Please try again."
      );

      console.error("Upload error:", err);

    } finally {
      setLoading(false);
    }
  };

  const shareUrl = shareToken
    ? `${window.location.origin}/share/${shareToken}`
    : "";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy link. Please copy it manually.");
    }
  };

  const formatExpiry = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString();
  };

  return (
    <div className="app">

      <nav className="navbar">
        <h2>WeShare</h2>
        <span>Fast. Simple. Secure.</span>
      </nav>

      <main className="hero">

        <h1>Share Files Instantly</h1>

        <p>
          Transfer photos, videos and documents using a QR code.
        </p>

        <div className="upload-box">
          <Upload size={42} />

          <h3>Select your files</h3>

          <p>
            Choose files to share with another device.
          </p>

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
                  aria-label="Remove file"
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

        <button
          className="share-btn"
          disabled={files.length === 0 || loading}
          onClick={generateQR}
        >
          {loading ? (
            <>
              Uploading...
              <LoaderCircle className="spin" size={18} />
            </>
          ) : (
            <>
              Generate QR Code
              <QrCode size={18} />
            </>
          )}
        </button>

        {error && (
          <p className="error-message">{error}</p>
        )}

        {shareToken && (
          <div className="qr-result">

            <h2>Your QR Code is Ready!</h2>

            <p>Scan this code to access your shared files.</p>

            <div className="qr-image">
              <QRCodeSVG
                value={shareUrl}
                size={220}
                level="H"
                includeMargin
              />
            </div>

            <p className="expiry-text">
              Expires: {formatExpiry(expiresAt)}
            </p>

            <div className="share-link">
              <input
                type="text"
                value={shareUrl}
                readOnly
              />

              <button onClick={copyLink}>
                {copied ? <Check size={18} /> : <Copy size={18} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

          </div>
        )}

        <div className="features">

          <span>
            <ShieldCheck /> No account required
          </span>

          <span>
            <QrCode /> QR code sharing
          </span>

          <span>
            <Upload /> Multiple files
          </span>

        </div>

      </main>
    </div>
  );
}

export default App;
