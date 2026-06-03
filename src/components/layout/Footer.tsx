import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

const Footer = () => (
  <footer className="border-t border-border bg-card mt-auto">
    <div className="container py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-primary mb-3">
            <BookOpen className="h-5 w-5" /> KnowledgeUI
          </Link>
          <p className="text-sm text-muted-foreground">Empowering learners and researchers with world-class educational content.</p>
        </div>
        <div>
          <h4 className="font-display font-semibold mb-3">Platform</h4>
          <div className="space-y-2 text-sm text-muted-foreground">
            <Link to="/courses" className="block hover:text-foreground transition-colors">Browse Courses</Link>
            <Link to="/publications" className="block hover:text-foreground transition-colors">Publications</Link>
            <Link to="/register" className="block hover:text-foreground transition-colors">Become a Teacher</Link>
          </div>
        </div>
        <div>
          <h4 className="font-display font-semibold mb-3">Support</h4>
          <div className="space-y-2 text-sm text-muted-foreground">
            <a href="#" className="block hover:text-foreground transition-colors">Help Center</a>
            <a href="#" className="block hover:text-foreground transition-colors">Contact Us</a>
            <a href="#" className="block hover:text-foreground transition-colors">FAQs</a>
          </div>
        </div>
        <div>
          <h4 className="font-display font-semibold mb-3">Legal</h4>
          <div className="space-y-2 text-sm text-muted-foreground">
            <a href="#" className="block hover:text-foreground transition-colors">Privacy Policy</a>
            <a href="#" className="block hover:text-foreground transition-colors">Terms of Service</a>
            <a href="#" className="block hover:text-foreground transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
      <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} KnowledgeUI. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
