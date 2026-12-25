import { useDesign } from '../hooks/useDesign';
import { usePageTitle } from '../hooks/usePageTitle';
import { HomePageA } from './HomePageA';
import { HomePageB } from './HomePageB';
import { HomePageNow } from './HomePageNow';

const HOME_PAGES = { now: HomePageNow, a: HomePageA, b: HomePageB };

export function HomePage() {
  usePageTitle();
  const Page = HOME_PAGES[useDesign()];
  return <Page />;
}
