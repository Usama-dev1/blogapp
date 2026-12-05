import Footer from "../components/common/Footer";
import Navbar from "../components/common/Navbar";
import { Outlet } from "react-router";

const MainLayout = () => {
  return (
    <div className="w-full min-h-screen flex flex-col bg-secondary/40 font-ui text-body-text">
      <Navbar />
      <main className="flex-1 w-full">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
