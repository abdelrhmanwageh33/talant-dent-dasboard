import type { Category } from '@/lib/categoriesType';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function getCategories(): Promise<Category[]> {
  const response = await fetch(`${API_BASE_URL}/categories`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch categories: ${response.statusText}`);
  }
  
  // Verify if the API returns an array or an object containing the array.
  // The user prompt indicated: "created in lib categoriesType.ts [ { ... } ]"
  // so we assume it returns the array directly.
  const data: Category[] = await response.json();
  return data;
}

export interface CreateCategoryPayload {
  name: string;
  image?: string;
  active: boolean;
}

export async function createCategory(data: CreateCategoryPayload): Promise<Category> {
  const response = await fetch(`${API_BASE_URL}/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(
      errorData?.message || `Failed to create category: ${response.statusText}`
    );
  }

  return response.json();
}

export interface UpdateCategoryPayload {
  name?: string;
  image?: string;
  active?: boolean;
}

export async function updateCategory(
  id: string,
  data: UpdateCategoryPayload
): Promise<Category> {
  const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(
      errorData?.message || `Failed to update category: ${response.statusText}`
    );
  }

  return response.json();
}

export async function deleteCategory(id: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(
      errorData?.message || `Failed to delete category: ${response.statusText}`
    );
  }
}
