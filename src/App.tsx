import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ChatWidget } from './components/ChatWidget';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Departments } from './pages/Departments';
import { Faculty } from './pages/Faculty';
import { Students } from './pages/Students';
import { Placements } from './pages/Placements';
import { Facilities } from './pages/Facilities';
import { Events } from './pages/Events';
import { Gallery } from './pages/Gallery';
import { Contact } from './pages/Contact';
import { Admin } from './pages/Admin';
import { MyRegistrations } from './pages/MyRegistrations';

export default function App() {
  const [currentPage, setCurrentPage] = useState<string>('home');
  const [chatOpen, setChatOpen] = useState<boolean>(false);

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home setCurrentPage={setCurrentPage} onOpenChat={() => setChatOpen(true)} />;
      case 'about':
        return <About />;
      case 'departments':
        return <Departments />;
      case 'faculty':
        return <Faculty />;
      case 'students':
        return <Students />;
      case 'placements':
        return <Placements />;
      case 'facilities':
        return <Facilities />;
      case 'events':
        return <Events />;
      case 'my_registrations':
        return <MyRegistrations />;
      case 'gallery':
        return <Gallery />;
      case 'contact':
        return <Contact />;
      case 'admin':
        return <Admin />;
      default:
        return <Home setCurrentPage={setCurrentPage} onOpenChat={() => setChatOpen(true)} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-blue-900 selection:text-white">
      <Navbar 
        currentPage={currentPage} 
        setCurrentPage={(page) => {
          setCurrentPage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }} 
        onOpenChat={() => setChatOpen(true)} 
      />

      <main className="flex-1">
        {renderPage()}
      </main>

      <Footer 
        setCurrentPage={(page) => {
          setCurrentPage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }} 
      />

      <ChatWidget 
        isOpen={chatOpen} 
        onClose={() => setChatOpen(false)} 
        onOpen={() => setChatOpen(true)} 
      />
    </div>
  );
}
