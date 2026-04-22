import { useEffect } from "react";
import { useAuthStore } from "../store/authStore";

const useAuthInit = () => {
  const hydrateCurrentUser = useAuthStore((state) => state.hydrateCurrentUser);
  const isBootstrapping = useAuthStore((state) => state.isBootstrapping);

  useEffect(() => {
    hydrateCurrentUser();
  }, [hydrateCurrentUser]);

  return { isBootstrapping };
};

export default useAuthInit;
