import { NavLink, useNavigate } from "react-router";
import { CiHome } from "react-icons/ci";
import { MdOutlinePostAdd } from "react-icons/md";
import { MdOutlineDrafts } from "react-icons/md";
import { FaUsers } from "react-icons/fa6";
import { AiTwotoneDashboard } from "react-icons/ai";
import { FaComments } from "react-icons/fa";
import { TbCategoryPlus } from "react-icons/tb";
import { IoMdLogOut } from "react-icons/io";

import { FaListAlt } from "react-icons/fa";

import { FaList } from "react-icons/fa6";
import { useAuth } from "../../../hooks/useAuth";
const UserDashBoardSidebar = () => {
  const navigate = useNavigate();
  const { logout, state: authState } = useAuth();
  const { user } = authState;

  const admin = user.role === "admin";
  const superAdmin = user.role === "super_admin";

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };
  const links = [
    {
      name: "Dashboard",
      icon: <AiTwotoneDashboard />,
      path: "/dashboard/user",
      end: true,
    },
    { name: "Home", icon: <CiHome />, path: "/", end: true },
    {
      name: "Write",
      icon: <MdOutlinePostAdd />,
      path: "/dashboard/user/create-post",
    },
    {
      name: "Drafts",
      icon: <MdOutlineDrafts />,
      path: "/dashboard/user/drafts",
    },
    { name: "My posts", icon: <FaList />, path: "/dashboard/user/all-posts" },
  ];

  if (admin) {
    links.push(
      {
        name: "All Comments",
        icon: <FaComments />,
        path: "/dashboard/user/comments",
      },

      {
        name: "All User Posts",
        icon: <FaListAlt />,
        path: "/dashboard/user/user-posts",
      },
    );
  }

  if (superAdmin) {
    links.push(
      {
        name: "All Comments",
        icon: <FaComments />,
        path: "/dashboard/user/comments",
      },
      {
        name: "Create Category",
        icon: <TbCategoryPlus />,
        path: "/dashboard/user/create-category",
      },
      {
        name: "All User Posts",
        icon: <FaListAlt />,
        path: "/dashboard/user/user-posts",
      },

      {
        name: "Manage Users",
        icon: <FaUsers />,
        path: "/dashboard/admin/users",
      },
    );
  }

  return (
    <aside className="w-full h-screen flex flex-col justify-between p-4 font-ui bg-primary">
      <div className="flex flex-col gap-5 w-full">
        <div className="text-lg px-2 py-2 font-bold tracking-tight text-body-text border-b border-border">
          My Dashboard
        </div>

        <NavLink
          to="/dashboard/user/create-post"
          className="btn-primary w-full text-center btn-md rounded-lg shadow-sm"
        >
          + Create Post
        </NavLink>

        <nav className="w-full flex flex-col gap-1">
          {links.map((link) => (
            <NavLink
              key={`${link.path}-${link.name}`}
              to={link.path}
              end={link.end}
              className={({ isActive }) =>
                `px-3 py-2.5 w-full rounded-lg transition-colors text-sm font-medium flex items-center gap-2.5 ${
                  isActive
                    ? "bg-brand/10 text-brand font-semibold"
                    : "text-muted-text hover:bg-secondary hover:text-body-text"
                }`
              }
            >
              <span className="text-base">{link.icon}</span>
              <span>{link.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="w-full pt-4 border-t border-border">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 btn-danger btn-sm rounded-lg"
        >
          <IoMdLogOut className="text-base" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default UserDashBoardSidebar;
