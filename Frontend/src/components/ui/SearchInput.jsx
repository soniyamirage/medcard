import { Search } from 'lucide-react';
import { forwardRef } from 'react';

const SearchInput = forwardRef(
  ({ onSearch, className = '', ...props }, ref) => {
    return (
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-secondary-400" />
        </div>
        <input
          ref={ref}
          type="search"
          className={`
            w-full pl-10 pr-4 py-2.5 rounded-lg border border-secondary-300
            focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
            placeholder:text-secondary-400 transition-colors
            ${className}
          `}
          {...props}
        />
      </div>
    );
  }
);

SearchInput.displayName = 'SearchInput';

export default SearchInput;
