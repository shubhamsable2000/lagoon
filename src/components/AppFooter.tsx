
import React from "react";
import { Github, Twitter, Linkedin, Mail, Heart, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";

export const AppFooter = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="relative bg-[#1A1F2C] border-t border-gray-800 text-gray-400 pt-10 pb-6 z-10">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Company Info */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-4">Donna Legal</h3>
            <p className="mb-4 text-sm">
              Your trusted AI companion for navigating the complex U.S. immigration system with ease and confidence.
            </p>
            <div className="flex space-x-4">
              <a href="https://twitter.com" className="hover:text-purple-400 transition-colors">
                <Twitter size={18} />
              </a>
              <a href="https://github.com" className="hover:text-purple-400 transition-colors">
                <Github size={18} />
              </a>
              <a href="https://linkedin.com" className="hover:text-purple-400 transition-colors">
                <Linkedin size={18} />
              </a>
              <a href="mailto:hello@donnalegal.com" className="hover:text-purple-400 transition-colors">
                <Mail size={18} />
              </a>
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-4">Product</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-purple-400 transition-colors">Chat with Donna</Link>
              </li>
              <li>
                <Link to="/ai-document" className="hover:text-purple-400 transition-colors">Document Analysis</Link>
              </li>
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">Pricing</a>
              </li>
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">
                  <span className="flex items-center">
                    API <ExternalLink className="ml-1" size={14} />
                  </span>
                </a>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-4">Resources</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">Immigration Guides</a>
              </li>
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">Blog</a>
              </li>
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">Community</a>
              </li>
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">FAQ</a>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-4">Company</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">About Us</a>
              </li>
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">Careers</a>
              </li>
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">Privacy Policy</a>
              </li>
              <li>
                <a href="#" className="hover:text-purple-400 transition-colors">Terms of Service</a>
              </li>
            </ul>
          </div>
        </div>
        
        {/* Bottom section with copyright */}
        <div className="pt-6 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm mb-4 md:mb-0">
            © {currentYear} Donna Legal. All rights reserved.
          </p>
          <p className="text-sm flex items-center">
            Made with <Heart className="mx-1 text-red-500" size={14} /> in the USA
          </p>
        </div>
      </div>
    </footer>
  );
};
