import React from 'react';
import { Link } from 'react-router-dom';
import { FiHome, FiArrowRight } from 'react-icons/fi';
import PublicSeo from '../../components/public/PublicSeo';
import { schoolConfig } from '../../config/schoolConfig';

const PublicNotFoundPage = () => (
  <>
    <PublicSeo title={`Page Not Found — ${schoolConfig.name}`} description="The requested page could not be found." noIndex />

    <section className="py-24 bg-[#FAF9F6]">
      <div className="max-w-xl mx-auto px-4 text-center space-y-6">
        <span className="inline-block px-3.5 py-1 rounded-sm text-xs font-bold uppercase tracking-widest bg-[#0B1739] text-[#C8A45D]">
          Error 404
        </span>
        <h1 className="text-4xl font-bold text-[#0B1739]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
          Page Not Found
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          The page you are looking for may have been moved or does not exist. Return to our school homepage or explore admissions.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-sm font-bold text-white bg-[#0B1739] hover:bg-[#162660] transition-colors">
            <FiHome className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link to="/admissions" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-sm font-bold text-white bg-[#C8A45D] hover:bg-[#b8923d] transition-colors">
            <span>Admissions</span>
            <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  </>
);

export default PublicNotFoundPage;
