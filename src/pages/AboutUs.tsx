
import React from 'react';

const AboutUs = () => {
  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="container max-w-4xl mx-auto px-4">
        <h1 className="text-5xl md:text-7xl font-caslon text-black leading-tight mb-8">
          Our Philosophy
        </h1>
        <p className="text-sm text-gray-600 mb-12">
          Updated: April 13, 2025
        </p>
        
        <div className="space-y-8 text-lg text-gray-800">
          <p>
            We believe in empowering you to better understand your health. We built the world's greatest AI Doctor to provide you with personalized and understandable health information on demand. Our goal is to streamline your interactions with a doctor or other healthcare providers, making communication in both directions smoother and more efficient.
          </p>
          
          <p>
            Our AI powered doctor can synthesize and analyze information in real-time. It can also summarize relevant health topics and provide immediate access to pertinent health information. It is designed to generate fluent and accurate responses to all your medical questions, but it does make mistakes and should always be used in consultation with a licensed doctor.
          </p>
          
          <p>
            We understand the challenges of communicating health concerns. That's why our platform not only provides real-time health discovery and useful plans of action, but also ensures you can pass this information to a doctor for discussion.
          </p>
          
          <p>
            Your privacy is our priority. We are dedicated to maintaining stringent privacy and security protocols. We don't even want to know who you are - our data is anonymous.
          </p>
          
          <p>
            Doctronic is not just a tool - it is a pioneering experience in AI and healthcare. We invite you to join us on this journey as we begin to unlock the future potential of personalized health. Taking charge of your health and well being should be easy and with Doctronic, it is.
          </p>
        </div>
        
        <div className="mt-16">
          <img 
            src="/lovable-uploads/f4765d18-0b71-413d-8fa0-1a926d9e99ed.png" 
            alt="Mountain landscape illustration" 
            className="w-full h-auto rounded-lg shadow-lg"
          />
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
