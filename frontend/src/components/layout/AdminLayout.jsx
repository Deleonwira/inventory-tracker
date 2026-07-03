import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Breadcrumb from './Breadcrumb';
import { SidebarProvider } from '../../contexts/SidebarContext';

export default function AdminLayout() {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-[#f5f5f7]">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Topbar />
          <main className="flex-1 p-6 lg:p-10 max-w-[1600px] mx-auto w-full">
            <Breadcrumb />
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
