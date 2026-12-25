import { getEmail } from "../../lib/email";
import { track } from "../../lib/track";

// The address never sits in the page as a mailto: link, so bots that scan pages can't harvest it.
// The real mailto: is opened only when someone clicks. Without JavaScript the link goes to /contact.
// Optional subject and body fill in the message.
export default function EmailLink({ className, children, subject, body, ...rest }) {
  const open = (e) => {
    e.preventDefault();
    track("email_click");
    const query = Object.entries({ subject, body }).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
    window.location.href = `mailto:${getEmail()}${query && `?${query}`}`;
  };
  return (
    <a href="/contact" className={className} onClick={open} data-track="email_click" {...rest}>
      {children}
    </a>
  );
}
