import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useT } from "@/i18n/useT";

const NotFound = () => {
  const t = useT();
  const location = useLocation();

  useEffect(() => {
    if (import.meta.env.DEV) {
      console.warn("[404] Unknown route:", location.pathname);
    }
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">{t("notfound.title")}</p>
        <Link to="/" className="text-primary underline hover:text-primary/90">
          {t("notfound.home")}
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
