import {Navigate, Outlet} from "react-router-dom";
import {useAuth} from "../../context/auth-conntext";
import PageLoader from "../loader/page-loader";

const Protected = () => {
  // auth context'ten kullanıcı verilerini al
  const {loading, user} = useAuth();

  // yüklenme devam ediyorsa ekrana loader bas
  if (loading) return <PageLoader />;

  // kullanıcı yoksa anasayfaya yönlendir
  if (!user) return <Navigate to="/" />;

  // alt route'un içeriğini ekrana bas
  return <Outlet />;
};

export default Protected;
