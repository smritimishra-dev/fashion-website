import { PageIntro } from '../components/PageIntro';
import { ProductGrid } from '../components/ProductGrid';
import { Slideshow } from '../components/Slideshow';
import { getCollection, getProductPath } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';

const SIGNATURE_PRODUCTS = getCollection('signature');

const SLIDES = SIGNATURE_PRODUCTS.map((product) => ({
  title: product.name,
  text: product.description,
  image: product.image,
  linkLabel: 'View Design',
  linkTo: getProductPath(product),
}));

export function SignaturePage() {
  usePageTitle('Signature Designs');

  return (
    <>
      <Slideshow label="Signature designs" slides={SLIDES} />
      <section className="section">
        <PageIntro title="Signature Designs" text="Four pieces that define the house" />
        <ProductGrid products={SIGNATURE_PRODUCTS} />
      </section>
    </>
  );
}
