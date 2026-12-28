import { type ShopCatalogue, readShopCatalogue } from './shopCatalogue';

const PRODUCT_COLUMNS =
  'id,name,department,type,price,image,description,colour,fabric,occasion,new_in,signature';

/**
 * Reads what every visitor may see. The database leaves out hidden products and tells no stock numbers.
 * Plain requests are enough for this, so visitors do not download the library of the admin pages.
 */
export async function loadShopCatalogue(url: string, publishableKey: string): Promise<ShopCatalogue> {
  async function read(path: string): Promise<unknown> {
    const response = await fetch(`${url}/rest/v1/${path}`, { headers: { apikey: publishableKey } });
    if (!response.ok) throw new Error(`The database answered ${response.status}`);
    return response.json();
  }

  const [products, sizes] = await Promise.all([
    read(`products?select=${PRODUCT_COLUMNS}&order=position`),
    // The products can be shown without knowing what is sold out.
    read('rpc/get_availability').catch(() => []),
  ]);
  return readShopCatalogue(products, sizes, `${url}/storage/v1/object/public/product-photos`);
}
