
import { Navigate } from "react-router-dom";
import { jeton } from "../auth";

interface RouteProtegeeProps {
  children: React.ReactNode;
}

export default function RouteProtegee({
  children,
}: RouteProtegeeProps) {
  return jeton() ? (
    <>{children}</>
  ) : (
    <Navigate to="/connexion" replace />
  );
}
