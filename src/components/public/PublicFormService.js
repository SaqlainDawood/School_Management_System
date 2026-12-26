import axios from 'axios';

const RATE_LIMIT_MS = 60 * 1000; // 60 seconds cooldown per form type
const MIN_FILL_TIME_MS = 2000; // Basic anti-bot timing check

/**
 * Validates and submits public Contact / Demo Request forms.
 * Never fabricates a successful submission: only returns success when
 * an actual configured backend/form endpoint returns HTTP 2xx.
 */
export const submitPublicForm = async ({
  formType, // 'demo' | 'contact'
  payload,
  honeypot,
  loadedAt,
}) => {
  // 1. Honeypot spam check
  if (honeypot && honeypot.trim().length > 0) {
    return {
      success: false,
      error: 'Submission rejected by spam protection.',
    };
  }

  // 2. Bot speed check
  if (loadedAt && Date.now() - loadedAt < MIN_FILL_TIME_MS) {
    return {
      success: false,
      error: 'Please take a moment to review your details before submitting.',
    };
  }

  // 3. Client-side rate limiting
  const rateKey = `edumanage_public_${formType}_last_submit`;
  try {
    const lastSubmit = Number(localStorage.getItem(rateKey) || 0);
    const elapsed = Date.now() - lastSubmit;
    if (lastSubmit && elapsed < RATE_LIMIT_MS) {
      const remainingSec = Math.ceil((RATE_LIMIT_MS - elapsed) / 1000);
      return {
        success: false,
        error: `Rate limit active. Please wait ${remainingSec} seconds before submitting again.`,
      };
    }
  } catch {
    // Ignore storage access issues
  }

  // 4. Resolve endpoint from environment variables or backend public route
  const explicitEndpoint =
    formType === 'demo'
      ? import.meta.env.VITE_DEMO_REQUEST_ENDPOINT
      : import.meta.env.VITE_CONTACT_ENDPOINT;

  const baseApiUrl = import.meta.env.VITE_API_URL;
  const targetUrl = explicitEndpoint
    ? explicitEndpoint
    : baseApiUrl
    ? `${baseApiUrl.replace(/\/$/, '')}/api/public/${
        formType === 'demo' ? 'demo-request' : 'contact'
      }`
    : null;

  if (!targetUrl) {
    return {
      success: false,
      error:
        'Form submission endpoint is not configured yet. Please configure VITE_DEMO_REQUEST_ENDPOINT / VITE_CONTACT_ENDPOINT or enable the backend public intake route.',
    };
  }

  try {
    const response = await axios.post(
      targetUrl,
      {
        ...payload,
        source: 'edumanage-public-website',
        submittedAt: new Date().toISOString(),
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        timeout: 15000,
      }
    );

    if (response.status >= 200 && response.status < 300) {
      try {
        localStorage.setItem(rateKey, String(Date.now()));
      } catch {
        // Ignore storage write errors
      }
      return {
        success: true,
        message:
          response.data?.message ||
          (formType === 'demo'
            ? 'Your demo request has been received. Our team will reach out shortly.'
            : 'Your message has been received. Our team will respond shortly.'),
      };
    }

    return {
      success: false,
      error: 'The server did not confirm receipt of your submission. Please try again.',
    };
  } catch (err) {
    const status = err.response?.status;
    if (status === 429) {
      return {
        success: false,
        error: 'Too many requests. Please wait a few minutes and try again.',
      };
    }
    if (status === 404) {
      return {
        success: false,
        error:
          'The public form intake endpoint is not yet active on the server. Your request was not saved.',
      };
    }
    return {
      success: false,
      error:
        err.response?.data?.message ||
        'Unable to reach the submission server right now. Please try again later.',
    };
  }
};
