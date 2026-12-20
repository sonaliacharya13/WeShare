
import { useState, useEffect } from "react";
import {
  Upload,
  QrCode,
  ShieldCheck,
  X,
  File,
  Copy,
  Check,
  LoaderCircle,
  Download,
  ArrowLeft
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import axios from "axios";
import "./App.css";

const API = "http://10.173.11.170:8080/api/shares";
const FRONTEND_URL = "http://10.173.11.170:5173";

function formatSize(bytes) {
  return bytes < 1024 * 1024
    ? (bytes / 1024).toFixed(1) + " KB"
    : (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function App() {
  const [files, setFiles] = useState([]);
  const [shareToken, setShareToken] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Recipient page state
  const [sharedFiles, setSharedFiles] = useState([]);
  const [shareExpiry, setShareExpiry] = useState("");
  const [loadingShare, setLoadingShare] = useState(false);
  const [shareError, setShareError] = useState("");

  // Detect whether the visitor opened a recipient link
  const token = window.location.pathname.startsWith("/share/")
    ? window.location.pathname.split("/")[2]
    : null;

  useEffect(() => {
    if (!token) return;

    const fetchShareDetails = async () => {
      setLoadingShare(true);
      setShareError("");

      try {
        const response = await axios.get(`${API}/${token}`);

        setSharedFiles(response.data.files);
        setShareExpiry(response.data.expiresAt);
      } catch (err) {
        setShareError(
          err.response?.data?.error ||
          "Unable to load shared files. The link may have expired."
        );
      } finally {
        setLoadingShare(false);
      }
    };

    fetchShareDetails();
  }, [token]);

  // Sender page functions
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

  const totalSize = files.reduce(
    (total, file) => total + file.size,
    0
  );

  const generateQR = async () => {
    if (!files.length) return;

    if (files.length > 20 || totalSize > 100 * 1024 * 1024) {
      setError("Maximum 20 files and 100 MB total allowed.");
      return;
    }

    setLoading(true);
    setError("");
    setShareToken("");

    try {
      const formData = new FormData();

      files.forEach((file) => {
        formData.append("files", file);
      });

      const response = await axios.post(API, formData);

      setShareToken(response.data.shareToken);
      setExpiresAt(response.data.expiresAt);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        "Upload failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const shareUrl = shareToken
  ? `${FRONTEND_URL}/share/${shareToken}`
  : "";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy the link.");
    }
  };

  // Recipient page
  if (token) {
    return (
      <div className="app">
        <nav className="navbar">
          <h2>WeShare</h2>
          <span>Fast. Simple. Secure.</span>
        </nav>

        <main className="hero">
          <h1>Your Shared Files</h1>
          <p>Files shared with you are available below.</p>

          {loadingShare && (
            <p className="loading-message">
              <LoaderCircle className="spin" size={20} />
              Loading shared files...
            </p>
          )}

          {shareError && (
            <div className="recipient-error">
              <h3>Unable to access files</h3>
              <p>{shareError}</p>
            </div>
          )}

          {!loadingShare && !shareError && (
            <div className="recipient-box">
              <h3>Available Files ({sharedFiles.length})</h3>

              {sharedFiles.map((file) => (
                <div className="file-item" key={file.id}>
                  <File size={20} />

                  <div className="file-info">
                    <strong>{file.originalName}</strong>
                    <small>{formatSize(file.fileSize)}</small>
                  </div>

                  <a
                    className="download-btn"
                    href={`${API}/${token}/files/${file.id}`}
                  >
                    <Download size={17} />
                  </a>
                </div>
              ))}

              <p className="expiry-text">
                Expires: {new Date(shareExpiry).toLocaleString()}
              </p>

              <a
                className="share-btn download-all-btn"
                href={`${API}/${token}/download-all`}
              >
                Download All as ZIP
                <Download size={18} />
              </a>
            </div>
          )}

          <button
            className="back-btn"
            onClick={() => window.location.href = "/"}
          >
            <ArrowLeft size={17} /> Back to WeShare
          </button>
        </main>
      </div>
    );
  }

  // Sender home page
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

        <button
          className="share-btn"
          disabled={!files.length || loading}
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

        {error && <p className="error-message">{error}</p>}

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
              Expires: {new Date(expiresAt).toLocaleString()}
            </p>

            <div className="share-link">
              <input value={shareUrl} readOnly />

              <button onClick={copyLink}>
                {copied ? <Check size={18} /> : <Copy size={18} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        )}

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
