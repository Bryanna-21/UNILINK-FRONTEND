import { useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import { notify } from "../utils/notify";
import { getErrorMessage } from "../utils/errors";

export default function EditProfile() {
  const { user, updateUser } = useAuth();
  // Seeded from the cached user so the form opens with the current
  // name/bio instead of blank — previously this always started empty,
  // meaning a save without retyping the name would wipe it to "".
  const [form, setForm] = useState({
    name: user?.name || "",
    bio: user?.bio || "",
    phone: user?.phone || ""
  });

  const handleSubmit = async e => {
    e.preventDefault();

    try {
      // Was PUT /users/profile — that route never existed on the
      // backend. The real route is PUT /profile/me, which returns
      // the updated user; push that into AuthContext too, or the
      // cached user (and this page's next load) would stay stale.
      const res = await API.put(
        "/profile/me",
        form
      );

      updateUser({ ...user, ...res.data.data, id: user.id });
      notify.success("Profile updated.");
    } catch (err) {
      console.error(err);
      notify.error(getErrorMessage(err, "We couldn't save your profile."));
    }
  };

  const upload = async (kind, file) => {
    if (!file) return;
    const data = new FormData();
    data.append(kind, file);
    try {
      const res = await API.put(`/profile/me/${kind}`, data, { headers: { "Content-Type": "multipart/form-data" }, timeout: 60000 });
      updateUser({ ...user, [`${kind}Url`]: res.data.data.url });
      notify.success(kind === "avatar" ? "Profile picture updated." : "Cover photo updated.");
    } catch (err) {
      notify.error(getErrorMessage(err, "We couldn't upload that picture."));
    }
  };

  return (
    <>
      {user?.coverUrl && <img src={user.coverUrl} alt="Your cover" style={{ width: "100%", height: 140, objectFit: "cover" }} />}
      {user?.avatarUrl && <img src={user.avatarUrl} alt="Your profile" style={{ width: 88, height: 88, borderRadius: "50%", objectFit: "cover" }} />}
      <label style={{ display: "block", margin: "8px 0" }}>Profile picture <input type="file" accept="image/*" onChange={(e) => upload("avatar", e.target.files[0])} /></label>
      <label style={{ display: "block", margin: "8px 0" }}>Cover photo <input type="file" accept="image/*" onChange={(e) => upload("cover", e.target.files[0])} /></label>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="Name"
          value={form.name}
          onChange={e =>
            setForm({
              ...form,
              name: e.target.value
            })
          }
        />

        <textarea
          placeholder="Bio"
          value={form.bio}
          onChange={e =>
            setForm({
              ...form,
              bio: e.target.value
            })
          }
        />

        <input
          placeholder="Phone"
          value={form.phone}
          onChange={e =>
            setForm({
              ...form,
              phone: e.target.value
            })
          }
        />

        <button type="submit">
          Save Profile
        </button>
      </form>
    </>
  );
}
