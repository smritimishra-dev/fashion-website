import { NavLink } from 'react-router';
import type { PageLink } from '../data/navigation';

interface SiteLinkProps {
  link: PageLink;
  onClick?: () => void;
}

/** A menu link. NavLink also marks the current page with aria-current. */
export function SiteLink({ link, onClick }: SiteLinkProps) {
  if (link.isHtmlPage) {
    return (
      <a href={link.path} onClick={onClick}>
        {link.label}
      </a>
    );
  }
  return (
    <NavLink to={link.path} end onClick={onClick}>
      {link.label}
    </NavLink>
  );
}
