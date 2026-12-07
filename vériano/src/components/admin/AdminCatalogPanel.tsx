import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { Brand, Category, DivisionId, Product } from '../../types';
import { formatInr } from '../../utils/format';

const GALLERY_IMAGES = [
  { label: 'Luxury Bath Interior', url: '/src/assets/images/hero_luxury_bathroom_1796610459924.jpg' },
  { label: 'Kitchen Atelier Banner', url: '/src/assets/images/kitchen_atelier_banner_1796610459475.jpg' },
  { label: 'Vessel Basin & Tall Mixer', url: '/src/assets/images/sanitaryware_vessel_basin_1796610460010.jpg' },
  { label: 'Induction & Cookware', url: '/src/assets/images/kitchen_induction_cooktop_1796610459910.jpg' },
  { label: 'Brass Manifolds & Pipes', url: '/src/assets/images/building_brass_manifolds_1796610460308.jpg' },
  { label: 'Showroom Gallery', url: '/src/assets/images/brand_showroom_gallery_1796610459925.jpg' },
];

interface AdminCatalogPanelProps {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  onCreateProduct: (payload: Partial<Product>) => Promise<void>;
  onUpdateProduct: (id: string, patch: Partial<Product>) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onCreateCategory: (payload: Partial<Category>) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
}

export function AdminCatalogPanel({
  products,
  categories,
  brands,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
  onCreateCategory,
  onDeleteCategory,
}: AdminCatalogPanelProps) {
  const [subTab, setSubTab] = useState<'products' | 'categories'>('products');
  const [showAddProduct, setShowAddProduct] = useState(false);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [division, setDivision] = useState<DivisionId>('sanitaryware');
  const [category, setCategory] = useState('Sanitaryware');
  const [brandId, setBrandId] = useState(brands[0]?.id || 'brand-veriano');
  const [priceInr, setPriceInr] = useState('45000');
  const [stock, setStock] = useState('15');
  const [finish, setFinish] = useState('Brushed Champagne Gold');
  const [material, setMaterial] = useState('DZR Brass & Architectural Ceramic');
  const [imageUrl, setImageUrl] = useState(GALLERY_IMAGES[2].url);
  const [description, setDescription] = useState('');

  const [catName, setCatName] = useState('');
  const [catDivision, setCatDivision] = useState<DivisionId>('sanitaryware');
  const [catDesc, setCatDesc] = useState('');

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreateProduct({
      name,
      sku,
      division,
      category,
      brandId,
      priceInr: Number(priceInr),
      mrpInr: Math.round(Number(priceInr) * 1.15),
      stock: Number(stock),
      finish,
      material,
      imageUrl,
      description,
      featured: true,
    });
    setName('');
    setSku('');
    setDescription('');
    setShowAddProduct(false);
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    await onCreateCategory({ name: catName, division: catDivision, description: catDesc });
    setCatName('');
    setCatDesc('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold">Products & Categories</h2>
          <p className="text-xs text-[#6D685E] mt-1">
            All catalogue edits sync immediately with the live storefront
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex p-1 bg-[#EFEAE0] border border-[#E2DBCD]">
            <button
              type="button"
              onClick={() => setSubTab('products')}
              className={`px-4 py-2 text-xs font-medium cursor-pointer ${
                subTab === 'products' ? 'bg-[#141413] text-white' : 'text-[#5C574F]'
              }`}
            >
              Products ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('categories')}
              className={`px-4 py-2 text-xs font-medium cursor-pointer ${
                subTab === 'categories' ? 'bg-[#141413] text-white' : 'text-[#5C574F]'
              }`}
            >
              Categories ({categories.length})
            </button>
          </div>

          {subTab === 'products' && (
            <button
              type="button"
              onClick={() => setShowAddProduct((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#B89352] text-[#0C0C0B] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>
          )}
        </div>
      </div>

      {subTab === 'products' && (
        <>
          {showAddProduct && (
            <form
              onSubmit={handleAddProduct}
              className="bg-white border border-[#E6E0D4] p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <div>
                <label className="block text-xs font-medium mb-1">Product Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">SKU *</label>
                <input
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="VR-SAN-015"
                  className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Division</label>
                <select
                  value={division}
                  onChange={(e) => setDivision(e.target.value as DivisionId)}
                  className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
                >
                  <option value="sanitaryware">Sanitaryware</option>
                  <option value="kitchen_home">Kitchen & Home</option>
                  <option value="building_solutions">Building Solutions</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Partner Brand</label>
                <select
                  value={brandId}
                  onChange={(e) => setBrandId(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium mb-1">Price (INR) *</label>
                  <input
                    required
                    type="number"
                    value={priceInr}
                    onChange={(e) => setPriceInr(e.target.value)}
                    className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Stock *</label>
                  <input
                    required
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Finish</label>
                <input
                  value={finish}
                  onChange={(e) => setFinish(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Material</label>
                <input
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Studio Image Preset</label>
                <select
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
                >
                  {GALLERY_IMAGES.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-medium mb-1">Editorial Description</label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Architectural description..."
                  className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
                />
              </div>
              <div className="md:col-span-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddProduct(false)}
                  className="px-4 py-2 border border-[#D4CEC2] text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#141413] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Product
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-[#E6E0D4] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F4] border-b border-[#E6E0D4] text-[#5C574F]">
                <tr>
                  <th className="py-3 px-4 font-semibold">SKU & Product</th>
                  <th className="py-3 px-4 font-semibold">Category · Brand</th>
                  <th className="py-3 px-4 font-semibold">Price (INR)</th>
                  <th className="py-3 px-4 font-semibold">Stock</th>
                  <th className="py-3 px-4 font-semibold">Featured</th>
                  <th className="py-3 px-4 font-semibold text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E0D4]">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold">{p.name}</div>
                      <div className="font-mono text-[11px] text-[#7A746A]">{p.sku}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div>{p.category}</div>
                      <div className="text-[#6D685E]">{p.brandName}</div>
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="number"
                        defaultValue={p.priceInr}
                        onBlur={(e) => {
                          const next = Number(e.target.value);
                          if (next > 0 && next !== p.priceInr) {
                            onUpdateProduct(p.id, { priceInr: next });
                          }
                        }}
                        className="w-28 h-8 px-2 bg-[#FAF8F4] border border-[#D4CEC2] font-mono text-xs tabular-nums"
                      />
                      <div className="text-[10px] text-[#7A746A] mt-0.5 tabular-nums">
                        {formatInr(p.priceInr)}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <input
                        type="number"
                        defaultValue={p.stock}
                        onBlur={(e) => {
                          const next = Number(e.target.value);
                          if (next >= 0 && next !== p.stock) {
                            onUpdateProduct(p.id, { stock: next });
                          }
                        }}
                        className="w-20 h-8 px-2 bg-[#FAF8F4] border border-[#D4CEC2] font-mono text-xs tabular-nums"
                      />
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onUpdateProduct(p.id, { featured: !p.featured })}
                        className={`px-2.5 py-1 text-[11px] border cursor-pointer ${
                          p.featured
                            ? 'bg-[#141413] text-[#D4B475] border-[#141413]'
                            : 'bg-[#FAF8F4] text-[#6D685E] border-[#D4CEC2]'
                        }`}
                      >
                        {p.featured ? 'Featured' : 'Standard'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteProduct(p.id)}
                        className="p-2 border border-[#D4CEC2] hover:border-red-600 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {subTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddCategory}
            className="lg:col-span-4 bg-white border border-[#E6E0D4] p-6 space-y-4 h-fit"
          >
            <h3 className="font-display text-xl font-semibold">New Category</h3>
            <div>
              <label className="block text-xs font-medium mb-1">Category Name *</label>
              <input
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Division</label>
              <select
                value={catDivision}
                onChange={(e) => setCatDivision(e.target.value as DivisionId)}
                className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              >
                <option value="sanitaryware">Sanitaryware</option>
                <option value="kitchen_home">Kitchen & Home</option>
                <option value="building_solutions">Building Solutions</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Description</label>
              <textarea
                rows={3}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="w-full p-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full h-10 bg-[#141413] text-white text-xs font-semibold cursor-pointer"
            >
              Add Category
            </button>
          </form>

          <div className="lg:col-span-8 bg-white border border-[#E6E0D4] divide-y divide-[#E6E0D4]">
            {categories.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-sm">{c.name}</div>
                  <div className="text-xs text-[#6D685E]">
                    {c.division.replace('_', ' ')} · {c.description}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteCategory(c.id)}
                  className="p-2 border border-[#D4CEC2] hover:border-red-600 hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
