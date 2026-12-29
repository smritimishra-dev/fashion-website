import { type ShopCatalogue, readShopCatalogue } from './shopCatalogue';

const SALE_COLUMNS = 'name,percent,departments,starts_at,ends_at';
const PRODUCT_COLUMNS =
  'id,name,department,type,price,discount_percent,image,description,colour,fabric,occasion,new_in,signature';

/**
 * Reads what every visitor may see. The database leaves out hidden products and tells no stock numbers.
 * It shows a sale only while it runs.
 * Plain requests are enough for this, so visitors do not download the library of the admin pages.
 */
export async function loadShopCatalogue(url: string, publishableKey: string): Promise<ShopCatalogue> {
  async function read(path: string): Promise<unknown> {
    const response = await fetch(`${url}/rest/v1/${path}`, { headers: { apikey: publishableKey } });
    if (!response.ok) throw new Error(`The database answered ${response.status}`);
    return response.json();
  }

  const [products, sizes, sales] = await Promise.all([
    read(`products?select=${PRODUCT_COLUMNS}&order=position`),
    // The products can be shown without knowing what is sold out.
    read('rpc/get_availability').catch(() => []),
    // And with their normal prices.
    read(`sale?select=${SALE_COLUMNS}`).catch(() => []),
  ]);
  return readShopCatalogue(products, sizes, sales, `${url}/storage/v1/object/public/product-photos`);
}
