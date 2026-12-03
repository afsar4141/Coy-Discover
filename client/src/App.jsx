import { useState } from "react";
import TabBar from "./components/TabBar.jsx";
import DiscoverTab from "./features/discover/DiscoverTab.jsx";
import HomePage from "./features/home/HomePage.jsx";
import AuthScreen from "./features/auth/AuthScreen.jsx";
import { useAuth } from "./features/auth/AuthContext.jsx";

export default function App() {
  const { user } = useAuth();
  const [tab, setTab] = useState("discover");

  if (user === undefined) {
    return <div className="app"><p className="muted center">Loading…</p></div>;
  }
  if (!user) return <div className="app"><AuthScreen /></div>;

  return (
    <div className="app">
      <main className="screen">{tab === "home" ? <HomePage /> : <DiscoverTab />}</main>
      <TabBar active={tab} onChange={setTab} />
    </div>
  );
}
