import { useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../components/common/Avatar";
import { COLLEGES } from "../data/colleges";
import { getStorageData, setStorageData } from "../utils/localStorage";
import { api, apiEnabled } from "../services/api";

function resizeImage(file, size = 160) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const side = Math.min(img.width, img.height);
      canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = reject;
    img.src = url;
  });
}

function Profile() {
  const saved = getStorageData("currentUser", null);
  const [name, setName] = useState(saved?.name || "");
  const [avatar, setAvatar] = useState(saved?.avatar || "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const college = COLLEGES.find((c) => c.id === saved?.college);
  const home = saved?.role === "teacher" ? "/teacher" : saved?.role === "admin" ? "/admin" : "/student";

  const pickPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Please choose an image file.");
    try {
      setAvatar(await resizeImage(file));
      setError("");
    } catch {
      setError("That image could not be read. Try another one.");
    }
  };

  const save = async (event) => {
    event.preventDefault();
    if (name.trim().length < 2) return setError("Please enter at least 2 characters for your name.");
    if (apiEnabled) {
      try {
        await api("/api/me", { method: "PATCH", body: { name: name.trim(), avatar } });
      } catch (err) {
        return setError(err.message);
      }
    }
    const updated = { ...saved, name: name.trim(), avatar };
    setStorageData("currentUser", updated);
    setStorageData("users", getStorageData("users", []).map((u) => (u.id === saved.id ? { ...u, name: updated.name, avatar } : u)));
    setError("");
    setMessage("Profile saved.");
  };

  return (
    <main className="simple-page">
      <section className="profile-section">
        <Link to={home} className="text-link">← Back to dashboard</Link>
        <p className="page-eyebrow">MY PROFILE</p>
        <h1>Edit profile</h1>

        <form onSubmit={save} className="profile-form">
          <div className="profile-photo">
            <Avatar user={{ name, avatar }} size={96} />
            <div>
              <label className="btn btn-outline" htmlFor="photo">Upload photo</label>
              <input id="photo" type="file" accept="image/*" onChange={pickPhoto} className="sr-only" />
              {avatar && <button type="button" className="link-button" onClick={() => setAvatar("")}>Remove photo</button>}
            </div>
          </div>

          <label htmlFor="pname">Full name</label>
          <input id="pname" value={name} onChange={(e) => { setName(e.target.value); setMessage(""); }} />

          <div className="profile-details">
            <p><span>Email:</span> {saved?.email}</p>
            <p><span>Role:</span> {saved?.role === "teacher" ? "Teacher" : saved?.role === "admin" ? "College admin" : "Student"}</p>
            <p><span>College:</span> {college?.name || "Not set"}</p>
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}
          {message && <p className="form-success" role="status">{message}</p>}
          <button type="submit" className="btn btn-primary">Save profile</button>
        </form>
      </section>
    </main>
  );
}

export default Profile;
