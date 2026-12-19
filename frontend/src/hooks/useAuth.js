/** useAuth: read the logged-in user + login/signup/logout from AuthContext. */
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext.jsx";

export const useAuth = () => useContext(AuthContext);
