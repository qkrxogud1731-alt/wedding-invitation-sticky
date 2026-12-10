import React, { useEffect, useState } from "react";
import { InvitationPage } from "./pages/InvitationPage";
import { QrStudioPage } from "./pages/QrStudioPage";

function normalizePathname(pathname: string): string {
  const cleaned = pathname.replace(/\/+$/, "");
  return cleaned === "" ? "/" : cleaned;
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<string>(() =>
    typeof window !== "undefined"
      ? normalizePathname(window.location.pathname)
      : "/"
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizePathname(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  if (route === "/qr") {
    return <QrStudioPage />;
  }

  return <InvitationPage />;
};

export default App;
