import { useRef, useState, type FormEvent } from "react";
import { UserPlusIcon } from "@phosphor-icons/react";
import { initializeApp } from "firebase/app";
import { createUserWithEmailAndPassword, deleteUser, inMemoryPersistence, initializeAuth, sendPasswordResetEmail, signOut } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, config, db } from "../db/Firebase";

// A second app instance, so creating a worker doesn't sign the admin out
const creator = initializeAuth(initializeApp(config, "creator"), { persistence: inMemoryPersistence });

export default function AddMemberButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const { name, email } = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    setMessage("");
    try {
      const { user } = await createUserWithEmailAndPassword(creator, email, `${crypto.randomUUID()}Aa1!`); // nobody ever sees this
      try {
        await setDoc(doc(db, "users", user.uid), {
          name: name.trim(), email: user.email, role: "rep",
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        await deleteUser(user); // don't leave a login with no profile
        throw err;
      }
      await sendPasswordResetEmail(auth, email);
      form.reset();
      setMessage(`Invite sent to ${email}.`);
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === "auth/email-already-in-use") {
        // doubles as "resend invite"
        await sendPasswordResetEmail(auth, email)
          .then(() => setMessage("That account exists. A new password link was sent."))
          .catch(() => setMessage("Couldn't send the link. Try again."));
      } else {
        setMessage("Something went wrong. Submit again to retry.");
      }
    } finally {
      await signOut(creator);
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="button" onClick={() => { setMessage(""); dialog.current?.showModal(); }}>
        <UserPlusIcon size={18} weight="duotone" aria-hidden="true" />Add member
      </button>
      <dialog ref={dialog} className="script" aria-labelledby="add-member-title">
        <form className="script__card" onSubmit={onSubmit}>
          <h2 id="add-member-title">Add team member</h2>
          <label className="form-field">
            <span className="form-field__label">Name</span>
            <input className="input" name="name" required />
          </label>
          <label className="form-field">
            <span className="form-field__label">Email</span>
            <input className="input" name="email" type="email" autoComplete="off" required />
          </label>
          {message && <p role="status">{message}</p>}
          <button className="button button--primary" disabled={busy}>{busy ? "Sending…" : "Send invite"}</button>
          <button type="button" className="button button--secondary" onClick={() => dialog.current?.close()}>Close</button>
        </form>
      </dialog>
    </>
  );
}