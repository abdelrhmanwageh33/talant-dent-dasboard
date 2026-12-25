import { useState } from 'react';
import type { Category } from '@/lib/categoriesType';
import { Pencil, Trash2 } from 'lucide-react';
import EditCategoryDialog from './EditCategoryDialog';
import DeleteCategoryDialog from './DeleteCategoryDialog';

interface CategoryActionsProps {
  category: Category;
  onUpdated?: () => void;
}

export default function CategoryActions({
  category,
  onUpdated,
}: CategoryActionsProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <div className="flex items-center justify-end gap-2">
      <button
        type="button"
        onClick={() => setIsEditOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#7a5af8]/10 px-3 py-1.5 text-xs font-medium text-[#7a5af8] transition-colors hover:bg-[#7a5af8]/20"
        title="Edit Category"
      >
        <Pencil size={14} />
        Edit
      </button>

      <button
        type="button"
        onClick={() => setIsDeleteOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-100"
        title="Delete Category"
      >
        <Trash2 size={14} />
        Delete
      </button>

      <EditCategoryDialog
        category={category}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSuccess={onUpdated}
      />

      <DeleteCategoryDialog
        category={category}
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onSuccess={onUpdated}
      />
    </div>
  );
}
