import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useSelector } from 'react-redux';
import useSocket from '../../hooks/useSocket';

const Layout = () => {
  const { token } = useSelector((state) => state.auth);
  useSocket(token);

  return (
    <div className="flex h-screen w-full bg-[#09090b] text-white overflow-hidden selection:bg-emerald-500/30">
      <Sidebar />
      <div className="flex flex-col flex-1 w-full">
        <Topbar />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-transparent px-6 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
