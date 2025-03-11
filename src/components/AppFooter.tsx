
export const AppFooter = () => {
  // Check if we're on the landing page - if so, don't render the footer
  if (window.location.pathname === '/landing' || window.location.pathname === '/') {
    return null;
  }
  
  return (
    <footer className="fixed bottom-0 left-0 right-0 bg-chat-background/80 backdrop-blur-sm border-t border-gray-800 py-4 text-center text-sm text-gray-400 z-10">
      <div className="container mx-auto px-4">
        <p>© {new Date().getFullYear()} Donna Legal. All rights reserved.</p>
      </div>
    </footer>
  );
};
