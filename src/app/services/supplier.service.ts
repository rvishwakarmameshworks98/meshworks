import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import {
  SortField,
  Supplier,
  SupplierSearchParams,
  SupplierSearchResponse,
} from '../models/supplier';

const SUPPLIERS: Supplier[] = [
  {
    id: 's1',
    name: 'Northwind Textiles',
    location: 'Manchester, UK',
    category: 'Textiles',
    shortlisted: true,
    lat: 53.48,
    lng: -2.24,
    rating: 4.6,
  },
  {
    id: 's2',
    name: 'Pacific Components',
    location: 'Shenzhen, CN',
    category: 'Electronics',
    shortlisted: true,
    lat: 22.54,
    lng: 114.06,
    rating: 4.2,
  },
  {
    id: 's3',
    name: 'Alpine Packaging',
    location: 'Zurich, CH',
    category: 'Packaging',
    shortlisted: false,
    lat: 47.37,
    lng: 8.54,
    rating: 4.8,
  },
  {
    id: 's4',
    name: 'Harbor Logistics',
    location: 'Rotterdam, NL',
    category: 'Logistics',
    shortlisted: true,
    lat: 51.92,
    lng: 4.48,
    rating: 4.1,
  },
  {
    id: 's5',
    name: 'Cedar Woodworks',
    location: 'Portland, US',
    category: 'Materials',
    shortlisted: false,
    lat: 45.52,
    lng: -122.68,
    rating: 3.9,
  },
  {
    id: 's6',
    name: 'Silk Road Fabrics',
    location: 'Istanbul, TR',
    category: 'Textiles',
    shortlisted: false,
    lat: 41.01,
    lng: 28.97,
    rating: 4.4,
  },
  {
    id: 's7',
    name: 'Delta Circuit Co.',
    location: 'Austin, US',
    category: 'Electronics',
    shortlisted: false,
    lat: 30.27,
    lng: -97.74,
    rating: 4.0,
  },
  {
    id: 's8',
    name: 'Nordic Cartons',
    location: 'Gothenburg, SE',
    category: 'Packaging',
    shortlisted: false,
    lat: 57.71,
    lng: 11.97,
    rating: 4.5,
  },
];

/**
 * Supplier search returns list data and Shortlisted count together
 * so the UI can update both from one response (no duplicate calls).
 */
@Injectable({ providedIn: 'root' })
export class SupplierService {
  search(params: SupplierSearchParams): Observable<SupplierSearchResponse> {
    const query = (params.query ?? '').trim().toLowerCase();
    const category = params.category?.trim().toLowerCase();
    const sort: SortField = params.sort ?? 'name';

    let results = SUPPLIERS.filter((supplier) => {
      const matchesQuery =
        !query ||
        supplier.name.toLowerCase().includes(query) ||
        supplier.location.toLowerCase().includes(query) ||
        supplier.category.toLowerCase().includes(query);

      const matchesCategory =
        !category || supplier.category.toLowerCase() === category;

      return matchesQuery && matchesCategory;
    });

    results = [...results].sort((a, b) => {
      if (sort === 'rating') {
        return b.rating - a.rating;
      }
      if (sort === 'location') {
        return a.location.localeCompare(b.location);
      }
      return a.name.localeCompare(b.name);
    });

    const shortlistedCount = results.filter((s) => s.shortlisted).length;

    return of(null).pipe(
      delay(320),
      map(() => ({
        suppliers: results,
        shortlistedCount,
        totalCount: results.length,
      }))
    );
  }
}
