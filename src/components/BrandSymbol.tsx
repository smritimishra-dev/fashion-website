import { type LogoOption, useLogo } from '../hooks/useLogo';

const PATHS: Readonly<Record<LogoOption, string>> = {
  // An R from a line, a bodice and a flared skirt.
  '1': 'M6 4h6v40H6zM15 4h11.5a10.5 10.5 0 0 1 0 21H15zM20.5 28h7C29.5 35.5 35 41 43 44H15c3.5-4 5.5-10 5.5-16z',
  // H and R in one line: the bar of the H becomes the bowl of the R.
  '2': 'M4 4h3.5v18.5H15V4h13a10.25 10.25 0 0 1 2.3 20.25L43 44h-4.2L26.4 26H18.5v18H15V26H7.5v18H4zM18.5 7.5v15H28a7.5 7.5 0 0 0 0-15z',
  // The R as the door of a palace window.
  '3': 'M8 44V19C8 11.5 12.5 10.5 17 8.5 20.5 7 23 5 24 1c1 4 3.5 6 7 7.5 4.5 2 9 3 9 10.5v25H34.5L28.6 34A7.7 7.7 0 0 0 26 19H16v25h4.5V34.5h3.2L29.3 44zM20.5 23h5.3a3.7 3.7 0 0 1 0 7.5h-5.3z',
};

/** Decoration only: the name of the shop is always written next to it. */
export function BrandSymbol() {
  return (
    <svg viewBox="0 0 48 48" fill="currentColor" fillRule="evenodd" aria-hidden="true">
      <path d={PATHS[useLogo()]} />
    </svg>
  );
}
