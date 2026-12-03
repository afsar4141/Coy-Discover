import { useAuth } from "../auth/AuthContext.jsx";
import Avatar from "../../components/Avatar.jsx";

/** Home tab: shows who is logged in. Coy's real home experience would live here. */
export default function HomePage() {
  const { user, logout } = useAuth();
  return (
    <div className="home">
      <Avatar name={user.name} photo={user.photo} size={120} />
      <h2>Hi, {user.name}</h2>
      <p className="muted">{user.email}</p>
      <button className="btn outline" onClick={logout}>Log out</button>
    </div>
  );
}
