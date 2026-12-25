import { useState, useEffect, useRef } from 'react';
import { Loader2, UploadCloud, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Category } from '@/lib/categoriesType';
import {
  updateCategory,
  type UpdateCategoryPayload,
} from '@/services/categoryService';
import { uploadImageToCloudinary } from '@/services/cloudinaryService';

const editCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Category name is required')
    .min(2, 'Category name must be at least 2 characters'),
  active: z.boolean(),
});

type EditCategoryFormData = z.infer<typeof editCategorySchema>;

interface EditCategoryFormProps {
  category: Category;
  onSuccess?: () => void;
  onClose?: () => void;
}

export default function EditCategoryForm({
  category,
  onSuccess,
  onClose,
}: EditCategoryFormProps) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [currentImageUrl, setCurrentImageUrl] = useState<string>(category.image || '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [customError, setCustomError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditCategoryFormData>({
    resolver: zodResolver(editCategorySchema),
    defaultValues: {
      name: category.name || '',
      active: category.active ?? true,
    },
  });

  const {
    mutateAsync,
    isPending,
    isError,
    error,
  } = useMutation({
    mutationFn: (payload: UpdateCategoryPayload) =>
      updateCategory(category._id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['categories'],
      });
      onSuccess?.();
      onClose?.();
    },
  });

  const handleFileSelect = (file: File) => {
    setCustomError(null);

    if (!file.type.startsWith('image/')) {
      setCustomError('Please select a valid image file (PNG, JPG, WEBP, etc.)');
      return;
    }

    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setCustomError('Image size exceeds 5MB limit.');
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearSelectedFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setCurrentImageUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onFormSubmit = async (data: EditCategoryFormData) => {
    setCustomError(null);
    let finalImageUrl = currentImageUrl;

    try {
      if (selectedFile) {
        setIsUploadingImage(true);
        finalImageUrl = await uploadImageToCloudinary(selectedFile);
      }

      const payload: UpdateCategoryPayload = {
        name: data.name,
        image: finalImageUrl,
        active: data.active,
      };

      await mutateAsync(payload);
    } catch (err) {
      setCustomError(
        err instanceof Error ? err.message : 'An error occurred while updating category'
      );
    } finally {
      setIsUploadingImage(false);
    }
  };

  const isSubmitting = isPending || isUploadingImage;
  const displayedImage = previewUrl || currentImageUrl;

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      {(isError || customError) && (
        <div className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600">
          {customError || (error instanceof Error ? error.message : 'Failed to update category')}
        </div>
      )}

      <div className="space-y-1">
        <label className="text-sm font-medium text-slate-700">
          Category Name *
        </label>
        <input
          type="text"
          {...register('name')}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#7a5af8] focus:outline-none focus:ring-2 focus:ring-[#7a5af8]/50"
          placeholder="e.g. Composite, Endodontics"
        />
        {errors.name && (
          <p className="text-xs text-red-500">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium text-slate-700">
          Category Image
        </label>

        {displayedImage ? (
          <div className="relative flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              <img
                src={displayedImage}
                alt="Category preview"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-700">
                {selectedFile ? selectedFile.name : 'Current category image'}
              </p>
              {selectedFile && (
                <p className="text-xs text-slate-500">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </p>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSubmitting}
                className="mt-1 text-xs font-semibold text-[#7a5af8] hover:underline"
              >
                Change image
              </button>
            </div>
            <button
              type="button"
              onClick={clearSelectedFile}
              disabled={isSubmitting}
              className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700"
              title="Remove image"
            >
              <X size={18} />
            </button>
          </div>
        ) : (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFileSelect(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-all ${
              isDragging
                ? 'border-[#7a5af8] bg-[#7a5af8]/5'
                : 'border-slate-200 bg-slate-50/50 hover:border-[#7a5af8] hover:bg-slate-50'
            }`}
          >
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#7a5af8]/10 text-[#7a5af8]">
              <UploadCloud size={22} />
            </div>
            <p className="text-sm font-medium text-slate-700">
              Click to upload or drag & drop
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              PNG, JPG, WEBP (Max 5MB)
            </p>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileSelect(file);
          }}
        />
      </div>

      <div className="pt-1">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            {...register('active')}
            className="h-4 w-4 rounded border-slate-300 text-[#7a5af8] focus:ring-[#7a5af8]"
          />
          <span className="text-sm font-medium text-slate-700">Active</span>
        </label>
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#7a5af8] px-6 py-2 font-medium text-white transition-colors hover:bg-[#694ace] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isUploadingImage
            ? 'Uploading image...'
            : isPending
            ? 'Updating...'
            : 'Update Category'}
        </button>
      </div>
    </form>
  );
}
