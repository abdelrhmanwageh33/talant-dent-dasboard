interface CategoriesHeaderProps {
  onAddClick: () => void;
}

export default function CategoriesHeader({ onAddClick }: CategoriesHeaderProps) {
  return (
    <div className="mb-8 flex items-center justify-between">
      <div>
        <h1 className="mb-2 text-2xl font-bold text-slate-800 md:text-3xl">
          Categories
        </h1>
        <p className="text-slate-500">Manage your product categories</p>
      </div>
      <button
        onClick={onAddClick}
        className="rounded-lg bg-[#7a5af8] px-4 py-2 font-medium text-white transition-colors hover:bg-[#694ace]"
      >
        Add Category
      </button>
    </div>
  );
}
