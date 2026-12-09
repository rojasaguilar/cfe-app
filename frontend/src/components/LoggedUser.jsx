import { useAuth } from "../context/AuthContext";

export const LoggedUser = () => {
  const { user } = useAuth();
    


  return (
    <>
      <h1>hello world</h1>
    </>
  );
};
