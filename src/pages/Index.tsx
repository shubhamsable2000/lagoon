import React from 'react';

const Index = () => {
  return (
    
    <div className="flex flex-col items-center text-center mb-16 bg-blue-500 text-white">
      {/* Hero Section */}
      <section className="py-12">
        <h1 className="text-4xl font-bold mb-4">Welcome to Our Amazing Site</h1>
        <p className="text-lg">Discover the best content and features we have to offer.</p>
      </section>

      {/* Features Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 py-8">
        <div className="p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-2">Feature 1</h2>
          <p>Description of Feature 1. Explain its benefits and how it helps users.</p>
        </div>
        <div className="p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-2">Feature 2</h2>
          <p>Description of Feature 2. Explain its benefits and how it helps users.</p>
        </div>
        <div className="p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-2">Feature 3</h2>
          <p>Description of Feature 3. Explain its benefits and how it helps users.</p>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-12">
        <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
        <p className="text-lg mb-6">Sign up today and unlock all the amazing features.</p>
        <button className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded">
          Sign Up Now
        </button>
      </section>
    </div>
    
  );
};

export default Index;
