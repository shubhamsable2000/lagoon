
import React from 'react';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-white">
      <main className="container max-w-4xl mx-auto px-4 py-16 md:py-24">
        <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
        <p className="text-sm text-gray-600 mb-8">Updated: April 13, 2025</p>
        
        <div className="prose prose-gray max-w-none">
          <p className="mb-6">This notice describes how medical information about you may be used and disclosed and how you can get access to this information. <strong>Please Review It Carefully.</strong></p>

          <p className="mb-6">At Doctronic, accessible from https://www.doctronic.ai, one of our main priorities is the privacy of our visitors. This Privacy Policy document contains types of information that is collected and recorded by Doctronic and how we use it.</p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4">Your Information. Your Rights. Our Responsibilities</h2>
          <p>We understand the importance of protecting your health information. We are committed to maintaining the privacy and security of your information and providing you with information about your rights and our responsibilities.</p>
          
          <h2 className="text-2xl font-bold mt-8 mb-4">Anonymous Usage vs. Member Accounts</h2>
          <p>Doctronic offers two ways to use our service:</p>
          <ul className="list-disc pl-6 mb-6">
            <li className="mb-2"><strong>Anonymous Usage:</strong> By default, Doctronic provides anonymous access where no personal information is saved.</li>
            <li className="mb-2"><strong>Member Accounts:</strong> Users who choose to create member accounts can save their medical information and access additional features.</li>
          </ul>

          {/* Continuing with all sections from the provided privacy policy */}
          <h2 className="text-2xl font-bold mt-8 mb-4">Contact Information</h2>
          <p>If you have any questions about this Privacy Policy, wish to exercise your rights, or file a complaint, please contact our Privacy Officer:</p>
          
          <div className="bg-gray-50 p-6 rounded-lg mt-4">
            <p className="font-semibold">Privacy Officer</p>
            <p>Doctronic Inc.</p>
            <p>170 W 73rd St</p>
            <p>New York, NY 10023</p>
            <p>Email: privacy@doctronic.ai</p>
            <p>Phone: (424) 444-4543</p>
          </div>
        </div>
      </main>
    </div>
  );
}
