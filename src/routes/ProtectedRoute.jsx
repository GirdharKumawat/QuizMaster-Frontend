import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/useAuth";
import { Loader } from "../components/UI/ui";

function ProtectedRoute({ children }) {
  const { checkAuth, authState } = useAuth();
  const { isAuthenticated } = authState;
  const navigate = useNavigate();
  const location = useLocation();
  const [isChecking, setIsChecking] = useState(true);
  const [isValid, setIsValid] = useState(false);
  const hasChecked = useRef(false);

  useEffect(() => {
    const validateAuth = async () => {
      if (hasChecked.current) return;
      hasChecked.current = true;

      // If already authenticated in Redux, skip API call
      if (isAuthenticated) {
        setIsValid(true);
        setIsChecking(false);
        return;
      }

      try {
        const authResult = await checkAuth();
        if (authResult) {
          setIsValid(true);
        } else {
          const redirectTo = location.pathname === "/" ? "/welcome" : "/login";
          navigate(redirectTo, { replace: true });
        }
      } catch (err) {
        console.error("Error during auth check", err);
        const redirectTo = location.pathname === "/" ? "/welcome" : "/login";
        navigate(redirectTo, { replace: true });
      }
      setIsChecking(false);
    };

    validateAuth();
  }, []);

  if (isChecking) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-[#F3F4F6]">
                <Loader variant="bouncing" size="sm" />
        </div>
    );
  }

  if (!isValid && !isAuthenticated) {
    return null;
  }

  return children;
}

export default ProtectedRoute;
 