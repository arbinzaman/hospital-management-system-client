import { useAuth } from "../../context/AuthContext";

const useUserData = () => {
  const { user, role, loading, refreshUser } = useAuth();
  return { user, role, loading, refreshUser };
};

export default useUserData;
