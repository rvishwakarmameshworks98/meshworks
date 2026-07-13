export interface Supplier {
  id: string;
  name: string;
  location: string;
  category: string;
  shortlisted: boolean;
  lat: number;
  lng: number;
  rating: number;
}

export type ViewMode = 'map' | 'list';

export type SortField = 'name' | 'rating' | 'location';

export interface SupplierSearchParams {
  query: string;
  category?: string;
  sort?: SortField;
  viewMode?: ViewMode;
}

export interface SupplierSearchResponse {
  suppliers: Supplier[];
  shortlistedCount: number;
  totalCount: number;
}
