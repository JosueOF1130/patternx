// src/pages/Account.tsx
import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { sendPasswordResetEmail } from "firebase/auth";
import { useAuth } from "../auth/AuthContext";
import { auth } from "../db/Firebase";
import { useProfile } from "../hooks/useProfile";
import { ROLE_LABEL } from "../data/team";
import { CameraIcon, KeyIcon, MoonIcon, SignOutIcon, SunIcon } from "@phosphor-icons/react";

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
  const { user, signOut } = useAuth();
  const { profile, save } = useProfile(user!);
  const [draft, setDraft] = useState<string | null>(null); // null = not edited
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? "light");
  const [message, setMessage] = useState("");

  if (!profile) return <p>Loading…</p>;

  const email = user!.email ?? "";
  const created = user!.metadata.creationTime;
  const joined = created
    ? new Date(created).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "";

  async function saveName(e: FormEvent) {
    e.preventDefault();
    const next = (draft ?? profile!.name).trim();
    if (!next) return setMessage("Enter a name.");
    try {
      await save({ name: next });
      setDraft(null);
      setMessage("Name saved.");
    } catch {
      setMessage("Couldn't save your name. Try again.");
    }
  }

  async function changePhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await save({ photo: await shrink(file) });
      setMessage("Photo updated.");
    } catch {
      setMessage("Couldn't use that image. Try another one.");
    }
  }

  async function resetPassword() {
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage(`Reset link sent to ${email}.`);
    } catch {
      setMessage("Couldn't send the reset email. Try again.");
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
          {profile.photo
            ? <img className="avatar avatar--lg" src={profile.photo} alt="Your profile" />
            : <span className="avatar avatar--lg">{profile.name[0]?.toUpperCase()}</span>}
          <div>
            <h2>{profile.name}</h2>
            <p>{ROLE_LABEL[profile.role as keyof typeof ROLE_LABEL]}</p>
          </div>
          <label className="button button--secondary file-button">
            <CameraIcon aria-hidden /> Change photo
            <input type="file" accept="image/*" onChange={changePhoto} />
          </label>
        </div>
        <p>{email}</p>
        <p>Member since {joined}</p>
        {message && <p role="status">{message}</p>}
      </section>

      <section className="panel settings">
        <form className="settings__group" onSubmit={saveName}>
          <h2>Your name</h2>
          <input className="input" aria-label="Name" value={draft ?? profile.name}
            onChange={(e) => setDraft(e.target.value)} required />
          <button className="button button--primary">Save name</button>
        </form>

        <div className="settings__group">
          <h2>Settings</h2>
          <button type="button" className="button button--secondary" onClick={toggleTheme}>
            {theme === "dark" ? <SunIcon aria-hidden /> : <MoonIcon aria-hidden />}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
          <button type="button" className="button button--secondary" onClick={resetPassword}>
            <KeyIcon aria-hidden /> Reset password
          </button>
          <button type="button" className="button"
            onClick={async () => { await signOut(); navigate("/login"); }}>
            <SignOutIcon aria-hidden /> Log out
          </button>
        </div>
      </section>
    </div>
  );
}