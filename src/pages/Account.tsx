import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { CameraIcon, KeyIcon, MoonIcon, SignOutIcon, SunIcon } from "@phosphor-icons/react";

// Dummy data: swap for the real user once the database is connected
const DUMMY_USER = {
  name: "Alex Demo",
  email: "alex@example.com",
  role: "Sales rep",
  joined: "December 2026",
};

async function shrink(file: File) {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  canvas.getContext("2d")!.drawImage(
    img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 192, 192
  );
  return canvas.toDataURL("image/jpeg", 0.8);
}

export default function Account() {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [name, setName] = useState(() => localStorage.getItem("name") ?? DUMMY_USER.name);
  const [draft, setDraft] = useState(name);
  const [photo, setPhoto] = useState(() => localStorage.getItem("photo") ?? "");
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? "light");
  const [message, setMessage] = useState("");

  function saveName(e: FormEvent) {
    e.preventDefault();
    const next = draft.trim();
    if (!next) return setMessage("Enter a name.");
    localStorage.setItem("name", next);
    setName(next);
    setMessage("Name saved.");
  }

  async function changePhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await shrink(file);
      localStorage.setItem("photo", data);
      setPhoto(data);
      setMessage("Photo updated.");
    } catch {
      setMessage("Couldn't use that image. Try another one.");
    }
  }

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    setTheme(next);
  }

  return (
    <div className="page">
      <section className="panel">
        <div className="profile">
          {photo
            ? <img className="avatar avatar--lg" src={photo} alt="Your profile" />
            : <span className="avatar avatar--lg">{name[0].toUpperCase()}</span>}
          <div>
            <h2>{name}</h2>
            <p>{DUMMY_USER.role}</p>
          </div>
          <label className="button button--secondary file-button">
            <CameraIcon aria-hidden /> Change photo
            <input type="file" accept="image/*" onChange={changePhoto} />
          </label>
        </div>
        <p>{DUMMY_USER.email}</p>
        <p>Member since {DUMMY_USER.joined}</p>
        {message && <p role="status">{message}</p>}
      </section>
      <section className="panel settings">
  <form className="settings__group" onSubmit={saveName}>
    <h2>Your name</h2>
    <input className="input" aria-label="Name" value={draft}
      onChange={(e) => setDraft(e.target.value)} required />
    <button className="button button--primary">Save name</button>
  </form>

  <div className="settings__group">
    <h2>Settings</h2>
    <button type="button" className="button button--secondary" onClick={toggleTheme}>
      {theme === "dark" ? <SunIcon aria-hidden /> : <MoonIcon aria-hidden />}
      {theme === "dark" ? "Light mode" : "Dark mode"}
    </button>
    <button type="button" className="button button--secondary"
      onClick={() => setMessage("Password reset will work once the database is connected.")}>
      <KeyIcon aria-hidden /> Reset password
    </button>
    <button type="button" className="button" onClick={async () => { await signOut(); navigate("/login"); }}>
      <SignOutIcon aria-hidden /> Log out
    </button>
  </div>
</section>
    </div>
  );
}