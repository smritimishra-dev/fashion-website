import { Link } from 'react-router';
import { HomeVideo } from '../components/HomeVideo';
import { ProductGrid } from '../components/ProductGrid';
import { type Slide, Slideshow } from '../components/Slideshow';
import { getCollection } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';

const FEATURED_PRODUCTS = getCollection('explore').slice(0, 4);

const SLIDES: readonly Slide[] = [
  {
    title: 'Elegant Couture',
    text: 'Discover our exclusive collection of handcrafted luxury fashion',
    image: '/assets/sig-21.jpg',
    linkLabel: 'Shop the Collection',
    linkTo: '/explore',
  },
  {
    title: 'Signature Designs',
    text: 'Experience the artistry of our most iconic creations',
    image: '/assets/sig-22.jpg',
    linkLabel: 'Explore',
    linkTo: '/signature',
  },
  {
    title: 'New Collection',
    text: 'Be the first to discover our latest arrivals',
    image: '/assets/sig-24.jpg',
    linkLabel: 'View New In',
    linkTo: '/new-in',
  },
];

export function HomePage() {
  usePageTitle();

  return (
    <>
      <h1 className="visually-hidden">House of Rekha</h1>
      <HomeVideo />
      <section className="section" aria-label="Featured designs">
        <ProductGrid products={FEATURED_PRODUCTS} />
        <div className="section-end">
          <p>Elegant tailoring &amp; modern fashion design, stitched with love.</p>
          <Link to="/explore" className="button">
            Explore Designs
          </Link>
        </div>
      </section>
      <Slideshow label="Our collections" slides={SLIDES} />
    </>
  );
}
