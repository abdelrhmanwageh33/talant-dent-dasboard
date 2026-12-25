import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { getCategories } from '@/services/categoryService';
import CategoriesHeader from '@/components/categories/CategoriesHeader';
import CategoriesTable from '@/components/categories/CategoriesTable';
import AddCategoryDialog from '@/components/categories/AddCategoryDialog';

export default function Categories() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const {
    data: categories = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  return (
    <div>
      <CategoriesHeader onAddClick={() => setIsAddModalOpen(true)} />

      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white py-20 shadow-sm">
          <Loader2 className="mb-4 h-8 w-8 animate-spin text-[#7a5af8]" />
          <p className="font-medium text-slate-500">Loading categories...</p>
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center text-red-600">
          <p className="mb-4 font-medium">
            {error instanceof Error ? error.message : 'Failed to load categories.'}
          </p>
          <button
            onClick={() => refetch()}
            className="rounded-lg bg-red-100 px-4 py-2 font-medium text-red-700 transition-colors hover:bg-red-200"
          >
            Retry
          </button>
        </div>
      ) : (
        <CategoriesTable
          categories={categories}
          onRefresh={() => refetch()}
        />
      )}

      <AddCategoryDialog
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => refetch()}
      />
    </div>
  );
}
