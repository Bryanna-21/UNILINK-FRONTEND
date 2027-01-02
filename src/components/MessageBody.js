const LINK = /(https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]])/g;

const linkify = (text) =>
  String(text).split(LINK).map((part, i) => (i % 2 ? <a key={i} href={part} target="_blank" rel="noopener noreferrer">{part}</a> : part));

// Cloudinary sends pictures and videos as a download when asked; other files download as they are.
export const downloadUrl = (url) => url.replace(/\/(image|video)\/upload\//, "/$1/upload/fl_attachment/");

export default function MessageBody({ message }) {
  const { text, fileUrl, fileName, fileType } = message;
  const safe = /^https:\/\//i.test(fileUrl || "");
  return (
    <>
      {safe && (
        <div>
          {String(fileType).startsWith("image/") && <img src={fileUrl} alt={fileName || "Photo"} style={{ maxWidth: 240, display: "block" }} />}
          {String(fileType).startsWith("video/") && <video src={fileUrl} controls preload="metadata" style={{ maxWidth: 240, display: "block" }} />}
          <a href={downloadUrl(fileUrl)} download={fileName || true} target="_blank" rel="noreferrer">⬇ {fileName || "Download file"}</a>
        </div>
      )}
      {text ? <div>{linkify(text)}</div> : null}
    </>
  );
}
