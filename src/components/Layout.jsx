import Sidebar from './Sidebar'

export default function Layout({ activeNav, onNavigate, children, showSidebar = true }) {
  return (
    <div className="app-shell flex min-h-screen">
      {showSidebar && <Sidebar activeNav={activeNav} onNavigate={onNavigate} />}
      <main className="min-w-0 flex flex-1 flex-col overflow-auto p-4 md:p-7 lg:p-8">
        <div className="page-enter flex flex-1 flex-col">{children}</div>
      </main>
    </div>
  )
}
