export interface PaginatedDTO<T>
{
  items: T[];
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
}
