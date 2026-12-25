import type { Category } from '@/lib/categoriesType';
import { cn } from '@/lib/utils';
import { FolderTree } from 'lucide-react';
import CategoryActions from './CategoryActions';

interface CategoriesTableProps {
  categories: Category[];
  onRefresh?: () => void;
}

export default function CategoriesTable({
  categories,
  onRefresh,
}: CategoriesTableProps) {
  if (categories.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
        <p className="text-slate-500">No categories found.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50/50 font-medium text-slate-500">
            <tr>
              <th className="px-6 py-4 font-medium">Category</th>
              <th className="px-6 py-4 font-medium">Slug</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium">Created At</th>
              <th className="px-6 py-4 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {categories.map((category) => (
              <tr
                key={category._id}
                className="transition-colors hover:bg-slate-50/50"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                      {category.image ? (
                        <img
                          src={category.image}
                          alt={category.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <FolderTree size={18} className="text-slate-400" />
                      )}
                    </div>
                    <p className="font-medium text-slate-700">{category.name}</p>
                  </div>
                </td>
                <td className="px-6 py-4 font-mono text-xs text-slate-600">
                  {category.slug}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={cn(
                      'rounded-full px-3 py-1 text-xs font-semibold',
                      category.active
                        ? 'bg-emerald-100 text-emerald-600'
                        : 'bg-slate-100 text-slate-600'
                    )}
                  >
                    {category.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-600">
                  {category.createdAt
                    ? new Date(category.createdAt).toLocaleDateString()
                    : '-'}
                </td>
                <td className="px-6 py-4 text-right">
                  <CategoryActions category={category} onUpdated={onRefresh} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
