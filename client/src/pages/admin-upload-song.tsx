import { useState } from "react";

export default function AdminUploadSong() {
  const [orderId, setOrderId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [triggerRender, setTriggerRender] = useState(true);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!orderId || !file) {
      setError("Please provide an orderId and select an MP3 file.");
      return;
    }

    const form = new FormData();
    form.append("orderId", orderId);
    form.append("file", file);
    form.append("triggerRender", String(triggerRender));

    try {
      const resp = await fetch("/api/admin/upload-song", {
        method: "POST",
        headers: {
          "x-admin-key": import.meta.env.VITE_ADMIN_KEY as string, // or leave off if you gate differently
        },
        body: form,
      });
      const json = await resp.json();
      if (!resp.ok || !json.ok) {
        setError(json.error || "Upload failed");
      } else {
        setResult(json);
      }
    } catch (err: any) {
      setError(err.message || "Network error");
    }
  };

  return (
    <div style={{ maxWidth: 520, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h2>Admin: Upload Suno MP3 → Attach to Order</h2>
      <form onSubmit={onSubmit}>
        <label>
          Order ID
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="e.g., 12345"
            style={{ display: "block", width: "100%", margin: "8px 0" }}
            data-testid="input-order-id"
          />
        </label>

        <label>
          MP3 File
          <input
            type="file"
            accept="audio/mpeg,audio/mp3"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            style={{ display: "block", width: "100%", margin: "8px 0" }}
            data-testid="input-mp3-file"
          />
        </label>

        <label style={{ display: "block", margin: "12px 0" }}>
          <input
            type="checkbox"
            checked={triggerRender}
            onChange={(e) => setTriggerRender(e.target.checked)}
            data-testid="checkbox-trigger-render"
          />
          &nbsp;Trigger Shotstack render immediately
        </label>

        <button type="submit" data-testid="button-upload">Upload & Process</button>
      </form>

      {error && <p style={{ color: "crimson" }} data-testid="text-error">Error: {error}</p>}
      {result && (
        <div style={{ marginTop: 16 }} data-testid="div-success-result">
          <p><strong>Success!</strong></p>
          <p data-testid="text-order-id">Order: {result.orderId}</p>
          <p data-testid="text-song-url">Song URL: <a href={result.songUrl} target="_blank">{result.songUrl}</a></p>
          <p data-testid="text-triggered-render">Triggered Render: {String(result.triggeredRender)}</p>
        </div>
      )}
    </div>
  );
}