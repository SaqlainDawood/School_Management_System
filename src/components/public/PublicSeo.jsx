import { useEffect } from 'react';

/**
 * Lightweight SEO & Open Graph manager for public pages.
 * Sets noindex on private/auth routes if passed noIndex=true.
 */
const PublicSeo = ({
  title,
  description,
  noIndex = false,
}) => {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | EduManage`
      : 'EduManage — Unified School Management System';
    document.title = fullTitle;

    const setMeta = (selector, attrName, attrValue, content) => {
      if (!content) return;
      let tag = document.querySelector(selector);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attrName, attrValue);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    if (description) {
      setMeta('meta[name="description"]', 'name', 'description', description);
      setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    }

    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow'
    );
  }, [title, description, noIndex]);

  return null;
};

export default PublicSeo;
