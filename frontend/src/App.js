import React, { useState } from "react";
import axios from "axios";

function App() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage("");
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select a file first.");
      return;
    }

    try {
      setUploading(true);
      setMessage("");

      const formData = new FormData();
      formData.append("file", file);

      await axios.post("http://localhost:5000/upload", formData);

      setMessage("File uploaded successfully.");
    } catch (error) {
      setMessage("Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        margin: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background:
          "linear-gradient(135deg, #6d28d9 0%, #8b5cf6 35%, #facc15 100%)",
        fontFamily: "Arial, sans-serif",
        padding: "20px",
      }}
    >
      <div
        style={{
          width: "430px",
          background: "rgba(255,255,255,0.16)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: "1px solid rgba(255,255,255,0.25)",
          borderRadius: "28px",
          padding: "32px",
          boxShadow: "0 20px 50px rgba(0,0,0,0.20)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: "170px",
            height: "170px",
            background: "rgba(250, 204, 21, 0.35)",
            borderRadius: "50%",
            top: "-55px",
            right: "-45px",
            filter: "blur(10px)",
          }}
        />

        <div
          style={{
            position: "absolute",
            width: "140px",
            height: "140px",
            background: "rgba(255,255,255,0.18)",
            borderRadius: "50%",
            bottom: "-45px",
            left: "-35px",
            filter: "blur(8px)",
          }}
        />

        <div style={{ position: "relative", zIndex: 2 }}>
          <div
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "20px",
              margin: "0 auto 18px auto",
              background: "linear-gradient(135deg, #fde68a, #facc15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "30px",
              boxShadow: "0 10px 24px rgba(250, 204, 21, 0.35)",
            }}
          >
            📁
          </div>

          <h1
            style={{
              margin: "0 0 8px 0",
              textAlign: "center",
              color: "#ffffff",
              fontSize: "30px",
              fontWeight: "800",
              letterSpacing: "0.3px",
            }}
          >
            Upload Portal
          </h1>

          <p
            style={{
              textAlign: "center",
              color: "rgba(255,255,255,0.9)",
              fontSize: "14px",
              marginBottom: "26px",
              lineHeight: "1.5",
            }}
          >
            Pick a file, upload it to S3, and trigger your Task-5 event flow.
          </p>

          <div
            style={{
              background: "rgba(255,255,255,0.20)",
              border: "2px dashed rgba(255,255,255,0.55)",
              borderRadius: "22px",
              padding: "28px 20px",
              textAlign: "center",
              marginBottom: "22px",
            }}
          >
            <div
              style={{
                fontSize: "42px",
                marginBottom: "10px",
              }}
            >
              ✨
            </div>

            <label
              htmlFor="fileUpload"
              style={{
                display: "inline-block",
                background: "#ffffff",
                color: "#6d28d9",
                fontWeight: "700",
                padding: "12px 18px",
                borderRadius: "14px",
                cursor: "pointer",
                boxShadow: "0 8px 18px rgba(0,0,0,0.12)",
              }}
            >
              Choose File
            </label>

            <input
              id="fileUpload"
              type="file"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />

            <p
              style={{
                marginTop: "16px",
                marginBottom: 0,
                color: "#ffffff",
                fontSize: "14px",
                fontWeight: "600",
                wordBreak: "break-word",
              }}
            >
              {file ? `Selected: ${file.name}` : "No file selected yet"}
            </p>
          </div>

          <button
            onClick={handleUpload}
            disabled={uploading}
            style={{
              width: "100%",
              padding: "15px",
              border: "none",
              borderRadius: "16px",
              background: uploading
                ? "#c4b5fd"
                : "linear-gradient(135deg, #facc15, #f59e0b)",
              color: "#3b0764",
              fontSize: "16px",
              fontWeight: "800",
              cursor: uploading ? "not-allowed" : "pointer",
              boxShadow: "0 12px 24px rgba(245, 158, 11, 0.35)",
            }}
          >
            {uploading ? "Uploading..." : "Upload File"}
          </button>

          {message && (
            <div
              style={{
                marginTop: "18px",
                padding: "14px",
                borderRadius: "16px",
                background: "rgba(255,255,255,0.22)",
                color: "#ffffff",
                textAlign: "center",
                fontSize: "14px",
                fontWeight: "700",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            >
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
